import { booleanAttribute, computed, Directive, effect, ElementRef, inject, input } from '@angular/core';
import { BooleanInput, createContext } from '@radix-ng/primitives/core';
import { injectScrollAreaRootContext } from './scroll-area-root';

export type ScrollbarOrientation = 'vertical' | 'horizontal';

export interface ScrollAreaScrollbarContext {
    orientation: () => ScrollbarOrientation;
}

export const [injectScrollAreaScrollbarContext, provideScrollAreaScrollbarContext] =
    createContext<ScrollAreaScrollbarContext>('ScrollAreaScrollbarContext', 'components/scroll-area');

const scrollbarContext = (): ScrollAreaScrollbarContext => {
    const scrollbar = inject(RdxScrollAreaScrollbar);
    return { orientation: () => scrollbar.orientation() };
};

/**
 * A vertical or horizontal scrollbar for the scroll area.
 * Renders a `<div>` element.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxScrollAreaScrollbar]',
    exportAs: 'rdxScrollAreaScrollbar',
    providers: [provideScrollAreaScrollbarContext(scrollbarContext)],
    host: {
        'aria-hidden': 'true',
        '[attr.data-id]': 'rootContext.rootId + "-scrollbar"',
        '[attr.data-orientation]': 'orientation()',
        '[attr.data-hovering]': 'rootContext.hovering() ? "" : undefined',
        '[attr.data-scrolling]': 'scrolling() ? "" : undefined',
        '[attr.data-has-overflow-x]': '!rootContext.hiddenState().x ? "" : undefined',
        '[attr.data-has-overflow-y]': '!rootContext.hiddenState().y ? "" : undefined',
        '[attr.data-overflow-x-start]': 'rootContext.overflowEdges().xStart ? "" : undefined',
        '[attr.data-overflow-x-end]': 'rootContext.overflowEdges().xEnd ? "" : undefined',
        '[attr.data-overflow-y-start]': 'rootContext.overflowEdges().yStart ? "" : undefined',
        '[attr.data-overflow-y-end]': 'rootContext.overflowEdges().yEnd ? "" : undefined',
        '[style.position]': '"absolute"',
        '[style.touch-action]': '"none"',
        '[style.user-select]': '"none"',
        '[style.display]': 'shouldRender() ? null : "none"',
        '[style.visibility]': 'hideTrackUntilMeasured() ? "hidden" : null',
        '[style.top]': 'orientation() === "vertical" ? "0" : null',
        '[style.bottom]': 'orientation() === "vertical" ? "var(--scroll-area-corner-height)" : "0"',
        '[style.inset-inline-start]': 'orientation() === "horizontal" ? "0" : null',
        '[style.inset-inline-end]': 'orientation() === "vertical" ? "0" : "var(--scroll-area-corner-width)"',
        '[style.--scroll-area-thumb-height]':
            'orientation() === "vertical" ? rootContext.thumbSize().height + "px" : null',
        '[style.--scroll-area-thumb-width]':
            'orientation() === "horizontal" ? rootContext.thumbSize().width + "px" : null',
        '(mousedown)': '$event.preventDefault()',
        '(pointerdown)': 'onPointerDown($event)',
        '(pointerup)': 'rootContext.handlePointerUp($event)',
        '(pointercancel)': 'rootContext.handlePointerUp($event)',
        '(wheel)': 'onWheel($event)'
    }
})
export class RdxScrollAreaScrollbar {
    protected readonly rootContext = injectScrollAreaRootContext();
    private readonly element: HTMLElement = inject(ElementRef).nativeElement;

    /** Whether the scrollbar controls vertical or horizontal scroll. */
    readonly orientation = input<ScrollbarOrientation>('vertical');

    /** Whether to keep the element rendered when the viewport isn't scrollable. */
    readonly keepMounted = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    protected readonly scrolling = computed(() =>
        this.orientation() === 'horizontal' ? this.rootContext.scrollingX() : this.rootContext.scrollingY()
    );

    private readonly isHidden = computed(() =>
        this.orientation() === 'vertical' ? this.rootContext.hiddenState().y : this.rootContext.hiddenState().x
    );

    protected readonly shouldRender = computed(() => this.keepMounted() || !this.isHidden());

    protected readonly hideTrackUntilMeasured = computed(
        () => !this.rootContext.hasMeasuredScrollbar() && !this.keepMounted()
    );

    constructor() {
        // Register this element as the vertical or horizontal scrollbar ref.
        // Runs as an effect so the bound `orientation` input is available.
        effect((onCleanup) => {
            const ref =
                this.orientation() === 'vertical' ? this.rootContext.scrollbarYRef : this.rootContext.scrollbarXRef;
            ref.current = this.element;
            onCleanup(() => {
                this.rootContext.cancelDrag(this.element);
                if (ref.current === this.element) {
                    ref.current = null;
                }
            });
        });
    }

    onWheel(event: WheelEvent): void {
        const viewportEl = this.rootContext.viewportRef.current;
        if (!viewportEl || event.ctrlKey) {
            return;
        }

        const horizontal = this.orientation() === 'horizontal';
        const delta = horizontal ? event.deltaX : event.deltaY;
        if (delta === 0) {
            return;
        }

        const direction = this.rootContext.direction();
        const maxScroll = horizontal
            ? viewportEl.scrollWidth - viewportEl.clientWidth
            : viewportEl.scrollHeight - viewportEl.clientHeight;
        // RTL horizontal scrolling uses a negative `scrollLeft` range, from 0 to `-maxScroll`.
        const minScroll = horizontal && direction === 'rtl' ? -maxScroll : 0;
        const maxScrollValue = horizontal && direction === 'rtl' ? 0 : maxScroll;
        const scrollValue = horizontal ? viewportEl.scrollLeft : viewportEl.scrollTop;

        // At an edge (or with no overflow), let the wheel chain to the parent/page.
        if ((scrollValue <= minScroll && delta < 0) || (scrollValue >= maxScrollValue && delta > 0)) {
            return;
        }

        event.preventDefault();

        const next = Math.min(maxScrollValue, Math.max(minScroll, scrollValue + delta));
        if (horizontal) {
            viewportEl.scrollLeft = next;
        } else {
            viewportEl.scrollTop = next;
        }

        this.rootContext.handleScroll({ x: viewportEl.scrollLeft, y: viewportEl.scrollTop });
    }

    onPointerDown(event: PointerEvent): void {
        const thumb =
            this.orientation() === 'vertical' ? this.rootContext.thumbYRef.current : this.rootContext.thumbXRef.current;
        if (thumb && !eventTargetsElement(event, thumb)) {
            this.rootContext.handlePointerDown(event, true);
        }
    }
}

function eventTargetsElement(event: Event, element: Element): boolean {
    if (event.composedPath().includes(element)) {
        return true;
    }

    const target = event.target;
    return isNode(target) && element.contains(target);
}

function isNode(value: EventTarget | null): value is Node {
    return !!value && 'nodeType' in value;
}
