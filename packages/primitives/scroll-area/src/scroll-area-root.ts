import {
    booleanAttribute,
    computed,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    input,
    signal,
    Signal
} from '@angular/core';
import { BooleanInput, createContext, Direction, injectId } from '@radix-ng/primitives/core';
import { injectDirection } from '@radix-ng/primitives/direction-provider';
import { SCROLL_TIMEOUT } from './constants';
import { getOffset } from './utils';

export type Size = { width: number; height: number };
export type Coords = { x: number; y: number };
export type OverflowEdges = { xStart: boolean; xEnd: boolean; yStart: boolean; yEnd: boolean };
export type HiddenState = { x: boolean; y: boolean; corner: boolean };

/** A minimal, React-`ref`-like mutable holder shared through context. */
export type MutableRef<T> = { current: T | null };

export type OverflowEdgeThreshold = number | Partial<{ xStart: number; xEnd: number; yStart: number; yEnd: number }>;

interface ScrollbarDrag {
    pointerId: number;
    vertical: boolean;
    track: HTMLElement;
    thumb: HTMLElement;
    viewport: HTMLElement;
    startPointer: number;
    startScroll: number;
    snapType: string;
    snapPriority: string;
}

const DEFAULT_SIZE: Size = { width: 0, height: 0 };
const DEFAULT_OVERFLOW_EDGES: OverflowEdges = { xStart: false, xEnd: false, yStart: false, yEnd: false };
const DEFAULT_HIDDEN_STATE: HiddenState = { x: true, y: true, corner: true };

export interface ScrollAreaRootContext {
    readonly rootId: string;
    readonly direction: Signal<Direction>;
    readonly overflowEdgeThreshold: Signal<{ xStart: number; xEnd: number; yStart: number; yEnd: number }>;
    readonly disableStyleElements: Signal<boolean>;

    // Reactive state
    readonly hovering: Signal<boolean>;
    readonly scrollingX: Signal<boolean>;
    readonly scrollingY: Signal<boolean>;
    readonly touchModality: Signal<boolean>;
    readonly hasMeasuredScrollbar: Signal<boolean>;
    readonly cornerSize: Signal<Size>;
    readonly thumbSize: Signal<Size>;
    readonly hiddenState: Signal<HiddenState>;
    readonly overflowEdges: Signal<OverflowEdges>;

    // Element references (filled in by the child parts as they mount)
    readonly rootRef: MutableRef<HTMLElement>;
    readonly viewportRef: MutableRef<HTMLElement>;
    readonly scrollbarYRef: MutableRef<HTMLElement>;
    readonly scrollbarXRef: MutableRef<HTMLElement>;
    readonly thumbYRef: MutableRef<HTMLElement>;
    readonly thumbXRef: MutableRef<HTMLElement>;
    readonly cornerRef: MutableRef<HTMLElement>;

    // State setters used by the viewport's measurement pass
    setHovering(value: boolean): void;
    setHasMeasuredScrollbar(value: boolean): void;
    setScrollingX(value: boolean): void;
    setScrollingY(value: boolean): void;
    setThumbSize(value: Size): void;
    setCornerSize(value: Size): void;
    setHiddenState(value: HiddenState): void;
    setOverflowEdges(value: OverflowEdges): void;

    // Pointer/scroll handlers shared with the scrollbar and thumb
    handleScroll(position: Coords): void;
    handlePointerDown(event: PointerEvent, jumpToPointer?: boolean): void;
    handlePointerMove(event: PointerEvent): void;
    handlePointerUp(event: PointerEvent): void;
    cancelDrag(element: HTMLElement): void;
}

export const [injectScrollAreaRootContext, provideScrollAreaRootContext] = createContext<ScrollAreaRootContext>(
    'ScrollAreaRootContext',
    'components/scroll-area'
);

const rootContext = (): ScrollAreaRootContext => {
    const root = inject(RdxScrollAreaRoot);
    return {
        rootId: root.rootId,
        direction: root.direction,
        overflowEdgeThreshold: root.normalizedThreshold,
        disableStyleElements: root.disableStyleElements,
        hovering: root.hovering,
        scrollingX: root.scrollingX,
        scrollingY: root.scrollingY,
        touchModality: root.touchModality,
        hasMeasuredScrollbar: root.hasMeasuredScrollbar,
        cornerSize: root.cornerSize,
        thumbSize: root.thumbSize,
        hiddenState: root.hiddenState,
        overflowEdges: root.overflowEdges,
        rootRef: root.rootRef,
        viewportRef: root.viewportRef,
        scrollbarYRef: root.scrollbarYRef,
        scrollbarXRef: root.scrollbarXRef,
        thumbYRef: root.thumbYRef,
        thumbXRef: root.thumbXRef,
        cornerRef: root.cornerRef,
        setHovering: (v) => root.hovering.set(v),
        setHasMeasuredScrollbar: (v) => root.hasMeasuredScrollbar.set(v),
        setScrollingX: (v) => root.setScrollingX(v),
        setScrollingY: (v) => root.setScrollingY(v),
        setThumbSize: (v) => root.setThumbSize(v),
        setCornerSize: (v) => root.setCornerSize(v),
        setHiddenState: (v) => root.setHiddenState(v),
        setOverflowEdges: (v) => root.setOverflowEdges(v),
        handleScroll: (p) => root.handleScroll(p),
        handlePointerDown: (event, jumpToPointer) => root.handlePointerDown(event, jumpToPointer),
        handlePointerMove: (e) => root.handlePointerMove(e),
        handlePointerUp: (e) => root.handlePointerUp(e),
        cancelDrag: (element) => root.cancelDrag(element)
    };
};

/**
 * Groups all parts of the scroll area.
 * Renders a `<div>` element.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxScrollAreaRoot]',
    exportAs: 'rdxScrollAreaRoot',
    providers: [provideScrollAreaRootContext(rootContext)],
    host: {
        role: 'presentation',
        '[style.position]': '"relative"',
        '[style.--scroll-area-corner-height]': 'cornerSize().height + "px"',
        '[style.--scroll-area-corner-width]': 'cornerSize().width + "px"',
        '[attr.data-scrolling]': '(scrollingX() || scrollingY()) ? "" : undefined',
        '[attr.data-has-overflow-x]': '!hiddenState().x ? "" : undefined',
        '[attr.data-has-overflow-y]': '!hiddenState().y ? "" : undefined',
        '[attr.data-overflow-x-start]': 'overflowEdges().xStart ? "" : undefined',
        '[attr.data-overflow-x-end]': 'overflowEdges().xEnd ? "" : undefined',
        '[attr.data-overflow-y-start]': 'overflowEdges().yStart ? "" : undefined',
        '[attr.data-overflow-y-end]': 'overflowEdges().yEnd ? "" : undefined',
        '(pointerenter)': 'onPointerEnterOrMove($event)',
        '(pointermove)': 'onPointerEnterOrMove($event)',
        '(pointerdown)': 'onTouchModalityChange($event)',
        '(pointerleave)': 'hovering.set(false)'
    }
})
export class RdxScrollAreaRoot {
    private readonly destroyRef = inject(DestroyRef);

    readonly rootId = injectId('rdx-scroll-area-');

    /** Text direction of the scroll area. Affects horizontal (RTL) scroll math. */
    readonly dirInput = input<Direction | undefined>(undefined, { alias: 'dir' });
    readonly direction: Signal<Direction> = injectDirection(this.dirInput);

    /**
     * The threshold in pixels that must be passed before the overflow edge attributes are applied.
     * Accepts a single number for all edges or an object to configure them individually.
     */
    readonly overflowEdgeThreshold = input<OverflowEdgeThreshold>(0);
    readonly disableStyleElements = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    readonly normalizedThreshold = computed(() => normalizeOverflowEdgeThreshold(this.overflowEdgeThreshold()));

    readonly hovering = signal(false);
    readonly scrollingX = signal(false);
    readonly scrollingY = signal(false);
    readonly touchModality = signal(false);
    readonly hasMeasuredScrollbar = signal(false);
    readonly cornerSize = signal<Size>(DEFAULT_SIZE);
    readonly thumbSize = signal<Size>(DEFAULT_SIZE);
    readonly hiddenState = signal<HiddenState>(DEFAULT_HIDDEN_STATE);
    readonly overflowEdges = signal<OverflowEdges>(DEFAULT_OVERFLOW_EDGES);

    readonly rootRef: MutableRef<HTMLElement> = { current: inject(ElementRef).nativeElement };
    readonly viewportRef: MutableRef<HTMLElement> = { current: null };
    readonly scrollbarYRef: MutableRef<HTMLElement> = { current: null };
    readonly scrollbarXRef: MutableRef<HTMLElement> = { current: null };
    readonly thumbYRef: MutableRef<HTMLElement> = { current: null };
    readonly thumbXRef: MutableRef<HTMLElement> = { current: null };
    readonly cornerRef: MutableRef<HTMLElement> = { current: null };

    private drag: ScrollbarDrag | undefined;
    private scrollPosition: Coords = { x: 0, y: 0 };

    private scrollYTimer: ReturnType<typeof setTimeout> | undefined;
    private scrollXTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.endDrag();
            clearTimeout(this.scrollYTimer);
            clearTimeout(this.scrollXTimer);
        });
    }

    setScrollingX(value: boolean): void {
        this.scrollingX.set(value);
    }

    setScrollingY(value: boolean): void {
        this.scrollingY.set(value);
    }

    setThumbSize(value: Size): void {
        const prev = this.thumbSize();
        if (prev.width !== value.width || prev.height !== value.height) {
            this.thumbSize.set(value);
        }
    }

    setCornerSize(value: Size): void {
        const prev = this.cornerSize();
        if (prev.width !== value.width || prev.height !== value.height) {
            this.cornerSize.set(value);
        }
    }

    setHiddenState(value: HiddenState): void {
        const prev = this.hiddenState();
        if (prev.x !== value.x || prev.y !== value.y || prev.corner !== value.corner) {
            this.hiddenState.set(value);
        }
    }

    setOverflowEdges(value: OverflowEdges): void {
        const prev = this.overflowEdges();
        if (
            prev.xStart !== value.xStart ||
            prev.xEnd !== value.xEnd ||
            prev.yStart !== value.yStart ||
            prev.yEnd !== value.yEnd
        ) {
            this.overflowEdges.set(value);
        }
    }

    handleScroll(scrollPosition: Coords): void {
        const offsetX = scrollPosition.x - this.scrollPosition.x;
        const offsetY = scrollPosition.y - this.scrollPosition.y;
        this.scrollPosition = scrollPosition;

        if (offsetY !== 0) {
            this.startScrolling(true);
        }
        if (offsetX !== 0) {
            this.startScrolling(false);
        }
    }

    handlePointerDown(event: PointerEvent, jumpToPointer = false): void {
        if (event.button !== 0 || this.drag?.thumb.hasPointerCapture(this.drag.pointerId)) {
            return;
        }

        // An earlier pointer may have lost capture without delivering a release.
        this.endDrag();

        const vertical = (event.currentTarget as Element).getAttribute('data-orientation') !== 'horizontal';
        const thumb = vertical ? this.thumbYRef.current : this.thumbXRef.current;
        const track = vertical ? this.scrollbarYRef.current : this.scrollbarXRef.current;
        const viewport = this.viewportRef.current;
        if (!thumb || !track || !viewport) {
            return;
        }

        const geometry = jumpToPointer ? getTrackGeometry(track, thumb, vertical) : undefined;
        if (geometry && geometry.travel <= 0) {
            return;
        }

        const startPointer = vertical ? event.clientY : event.clientX;
        const snapType = viewport.style.getPropertyValue('scroll-snap-type');
        const snapPriority = viewport.style.getPropertyPriority('scroll-snap-type');
        thumb.setPointerCapture(event.pointerId);
        viewport.style.setProperty('scroll-snap-type', 'none', 'important');

        if (geometry) {
            const rect = track.getBoundingClientRect();
            const start = vertical ? rect.top : rect.left;
            const clickOffset = startPointer - start - geometry.thumbSize / 2 - geometry.padding + geometry.margin / 2;
            const ratio = clickOffset / geometry.travel;
            if (vertical) {
                viewport.scrollTop = ratio * (viewport.scrollHeight - viewport.clientHeight);
            } else {
                const scrollRange = viewport.scrollWidth - viewport.clientWidth;
                viewport.scrollLeft = (this.direction() === 'rtl' ? ratio - 1 : ratio) * scrollRange;
            }
            this.handleScroll({ x: viewport.scrollLeft, y: viewport.scrollTop });
        }

        this.drag = {
            pointerId: event.pointerId,
            vertical,
            thumb,
            track,
            viewport,
            startPointer,
            startScroll: vertical ? viewport.scrollTop : viewport.scrollLeft,
            snapType,
            snapPriority
        };
    }

    handlePointerMove(event: PointerEvent): void {
        const drag = this.drag;
        if (!drag || drag.pointerId !== event.pointerId) {
            return;
        }

        // A lost release must not turn the next move into a drag.
        if ((event.buttons & 1) === 0) {
            this.endDrag();
            return;
        }

        const { vertical, track, thumb, viewport } = drag;
        const { travel } = getTrackGeometry(track, thumb, vertical);
        if (travel > 0) {
            const pointer = vertical ? event.clientY : event.clientX;
            const ratio = (pointer - drag.startPointer) / travel;
            if (vertical) {
                viewport.scrollTop = drag.startScroll + ratio * (viewport.scrollHeight - viewport.clientHeight);
            } else {
                viewport.scrollLeft = drag.startScroll + ratio * (viewport.scrollWidth - viewport.clientWidth);
            }
        }

        event.preventDefault();
        this.startScrolling(vertical);
    }

    handlePointerUp(event: PointerEvent): void {
        if (this.drag?.pointerId === event.pointerId) {
            this.endDrag();
        }
    }

    cancelDrag(element: HTMLElement): void {
        const drag = this.drag;
        if (drag && (element === drag.thumb || element === drag.track || element === drag.viewport)) {
            this.endDrag();
        }
    }

    private startScrolling(vertical: boolean): void {
        if (vertical) {
            this.scrollingY.set(true);
            clearTimeout(this.scrollYTimer);
            this.scrollYTimer = setTimeout(() => this.scrollingY.set(false), SCROLL_TIMEOUT);
        } else {
            this.scrollingX.set(true);
            clearTimeout(this.scrollXTimer);
            this.scrollXTimer = setTimeout(() => this.scrollingX.set(false), SCROLL_TIMEOUT);
        }
    }

    private endDrag(): void {
        const drag = this.drag;
        if (!drag) {
            return;
        }

        this.drag = undefined;
        drag.viewport.style.setProperty('scroll-snap-type', drag.snapType, drag.snapPriority);

        if (drag.vertical) {
            clearTimeout(this.scrollYTimer);
            this.scrollingY.set(false);
        } else {
            clearTimeout(this.scrollXTimer);
            this.scrollingX.set(false);
        }

        if (drag.thumb.hasPointerCapture(drag.pointerId)) {
            drag.thumb.releasePointerCapture(drag.pointerId);
        }
    }

    onTouchModalityChange(event: PointerEvent): void {
        this.touchModality.set(event.pointerType === 'touch');
    }

    onPointerEnterOrMove(event: PointerEvent): void {
        this.onTouchModalityChange(event);

        if (event.pointerType !== 'touch') {
            const root = this.rootRef.current;
            const target = event.target as Node | null;
            this.hovering.set(!!root && !!target && root.contains(target));
        }
    }
}

function getTrackGeometry(track: HTMLElement, thumb: HTMLElement, vertical: boolean) {
    const axis = vertical ? 'y' : 'x';
    const padding = getOffset(track, 'padding', axis);
    const margin = getOffset(thumb, 'margin', axis);
    const thumbSize = vertical ? thumb.offsetHeight : thumb.offsetWidth;
    const trackSize = vertical ? track.offsetHeight : track.offsetWidth;
    return { padding, margin, thumbSize, travel: trackSize - thumbSize - padding - margin };
}

function normalizeOverflowEdgeThreshold(threshold: OverflowEdgeThreshold | undefined): {
    xStart: number;
    xEnd: number;
    yStart: number;
    yEnd: number;
} {
    if (typeof threshold === 'number') {
        const value = Math.max(0, threshold);
        return { xStart: value, xEnd: value, yStart: value, yEnd: value };
    }

    return {
        xStart: Math.max(0, threshold?.xStart || 0),
        xEnd: Math.max(0, threshold?.xEnd || 0),
        yStart: Math.max(0, threshold?.yStart || 0),
        yEnd: Math.max(0, threshold?.yEnd || 0)
    };
}
