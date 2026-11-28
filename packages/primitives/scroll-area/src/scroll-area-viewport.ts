import { isPlatformBrowser } from '@angular/common';
import {
    afterNextRender,
    afterRenderEffect,
    CSP_NONCE,
    DestroyRef,
    Directive,
    effect,
    ElementRef,
    inject,
    PLATFORM_ID,
    untracked
} from '@angular/core';
import { clamp, createContext } from '@radix-ng/primitives/core';
import { MIN_THUMB_SIZE, SCROLL_END_TIMEOUT } from './constants';
import { HiddenState, injectScrollAreaRootContext } from './scroll-area-root';
import { getOffset, injectScrollbarHideStyles, normalizeScrollOffset } from './utils';

export interface ScrollAreaViewportContext {
    /** Re-measures the viewport and repositions the thumbs. Called by the content's ResizeObserver. */
    computeThumbPosition(): void;
}

export const [injectScrollAreaViewportContext, provideScrollAreaViewportContext] =
    createContext<ScrollAreaViewportContext>('ScrollAreaViewportContext', 'components/scroll-area');

const viewportContext = (): ScrollAreaViewportContext => {
    const viewport = inject(RdxScrollAreaViewport);
    return {
        computeThumbPosition: () => viewport.computeThumbPosition()
    };
};

/**
 * The actual scrollable container of the scroll area.
 * Renders a `<div>` element.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxScrollAreaViewport]',
    exportAs: 'rdxScrollAreaViewport',
    providers: [provideScrollAreaViewportContext(viewportContext)],
    host: {
        '[style.overflow]': '"scroll"',
        '[attr.tabindex]': '(rootContext.hiddenState().x && rootContext.hiddenState().y) ? -1 : 0',
        '[attr.data-id]': 'rootContext.rootId + "-viewport"',
        '[attr.data-scrolling]': '(rootContext.scrollingX() || rootContext.scrollingY()) ? "" : undefined',
        '[attr.data-has-overflow-x]': '!rootContext.hiddenState().x ? "" : undefined',
        '[attr.data-has-overflow-y]': '!rootContext.hiddenState().y ? "" : undefined',
        '[attr.data-overflow-x-start]': 'rootContext.overflowEdges().xStart ? "" : undefined',
        '[attr.data-overflow-x-end]': 'rootContext.overflowEdges().xEnd ? "" : undefined',
        '[attr.data-overflow-y-start]': 'rootContext.overflowEdges().yStart ? "" : undefined',
        '[attr.data-overflow-y-end]': 'rootContext.overflowEdges().yEnd ? "" : undefined',
        '(scroll)': 'onScroll()',
        '(wheel)': 'onUserInteraction()',
        '(pointermove)': 'onUserInteraction()',
        '(pointerenter)': 'onUserInteraction()',
        '(keydown)': 'onUserInteraction()'
    }
})
export class RdxScrollAreaViewport {
    protected readonly rootContext = injectScrollAreaRootContext();

    private readonly element: HTMLElement = inject(ElementRef).nativeElement;
    private readonly destroyRef = inject(DestroyRef);
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly cspNonce = inject(CSP_NONCE, { optional: true });

    private programmaticScroll = true;
    private lastMeasuredMetrics: [number, number, number, number] = [NaN, NaN, NaN, NaN];
    private scrollEndTimer: ReturnType<typeof setTimeout> | undefined;
    private animationsTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        this.rootContext.viewportRef.current = this.element;

        if (this.isBrowser) {
            effect(() => {
                if (!this.rootContext.disableStyleElements()) {
                    injectScrollbarHideStyles(this.element.ownerDocument, this.cspNonce);
                }
            });
        }

        // Track dimensions reflect the new visibility and corner size after Angular applies host styles.
        afterRenderEffect(() => {
            this.rootContext.hiddenState();
            this.rootContext.cornerSize();
            this.rootContext.direction();
            this.rootContext.overflowEdgeThreshold();
            untracked(() => this.computeThumbPosition());
        });

        afterNextRender(() => {
            this.computeThumbPosition();
            this.observeViewport();

            if (this.element.matches(':hover')) {
                this.rootContext.setHovering(true);
            }
        });

        this.destroyRef.onDestroy(() => {
            this.rootContext.cancelDrag(this.element);
            if (this.rootContext.viewportRef.current === this.element) {
                this.rootContext.viewportRef.current = null;
            }
            clearTimeout(this.scrollEndTimer);
            clearTimeout(this.animationsTimer);
        });
    }

    computeThumbPosition(): void {
        const viewportEl = this.rootContext.viewportRef.current;
        const scrollbarYEl = this.rootContext.scrollbarYRef.current;
        const scrollbarXEl = this.rootContext.scrollbarXRef.current;
        const thumbYEl = this.rootContext.thumbYRef.current;
        const thumbXEl = this.rootContext.thumbXRef.current;
        const cornerEl = this.rootContext.cornerRef.current;

        if (!viewportEl) {
            return;
        }

        const direction = this.rootContext.direction();
        const threshold = this.rootContext.overflowEdgeThreshold();
        const cornerSize = this.rootContext.cornerSize();

        const scrollableContentHeight = viewportEl.scrollHeight;
        const scrollableContentWidth = viewportEl.scrollWidth;
        const viewportHeight = viewportEl.clientHeight;
        const viewportWidth = viewportEl.clientWidth;
        const scrollTop = viewportEl.scrollTop;
        const scrollLeft = viewportEl.scrollLeft;

        const isFirstMeasurement = Number.isNaN(this.lastMeasuredMetrics[0]);
        this.lastMeasuredMetrics = [viewportHeight, scrollableContentHeight, viewportWidth, scrollableContentWidth];

        if (isFirstMeasurement) {
            this.rootContext.setHasMeasuredScrollbar(true);
        }

        if (scrollableContentHeight === 0 || scrollableContentWidth === 0) {
            return;
        }

        const nextHiddenState = getHiddenState(viewportEl);
        const scrollbarYHidden = nextHiddenState.y;
        const scrollbarXHidden = nextHiddenState.x;
        const ratioX = viewportWidth / scrollableContentWidth;
        const ratioY = viewportHeight / scrollableContentHeight;
        const maxScrollLeft = Math.max(0, scrollableContentWidth - viewportWidth);
        const maxScrollTop = Math.max(0, scrollableContentHeight - viewportHeight);

        let scrollLeftFromStart = 0;
        let scrollLeftFromEnd = 0;
        if (!scrollbarXHidden) {
            const rawScrollLeftFromStart =
                direction === 'rtl' ? clamp(-scrollLeft, 0, maxScrollLeft) : clamp(scrollLeft, 0, maxScrollLeft);
            scrollLeftFromStart = normalizeScrollOffset(rawScrollLeftFromStart, maxScrollLeft);
            scrollLeftFromEnd = maxScrollLeft - scrollLeftFromStart;
        }

        const rawScrollTopFromStart = !scrollbarYHidden ? clamp(scrollTop, 0, maxScrollTop) : 0;
        const scrollTopFromStart = !scrollbarYHidden ? normalizeScrollOffset(rawScrollTopFromStart, maxScrollTop) : 0;
        const scrollTopFromEnd = !scrollbarYHidden ? maxScrollTop - scrollTopFromStart : 0;
        const nextWidth = scrollbarXHidden ? 0 : viewportWidth;
        const nextHeight = scrollbarYHidden ? 0 : viewportHeight;

        let nextCornerWidth = 0;
        let nextCornerHeight = 0;
        if (!scrollbarXHidden && !scrollbarYHidden) {
            nextCornerWidth = scrollbarYEl?.offsetWidth || 0;
            nextCornerHeight = scrollbarXEl?.offsetHeight || 0;
        }

        // Only subtract corner size from scrollbar dimensions if the corner hasn't been sized yet.
        const cornerNotYetSized = cornerSize.width === 0 && cornerSize.height === 0;
        const cornerWidthOffset = cornerNotYetSized ? nextCornerWidth : 0;
        const cornerHeightOffset = cornerNotYetSized ? nextCornerHeight : 0;

        const scrollbarXOffset = getOffset(scrollbarXEl, 'padding', 'x');
        const scrollbarYOffset = getOffset(scrollbarYEl, 'padding', 'y');
        const thumbXOffset = getOffset(thumbXEl, 'margin', 'x');
        const thumbYOffset = getOffset(thumbYEl, 'margin', 'y');

        const idealNextWidth = nextWidth - scrollbarXOffset - thumbXOffset;
        const idealNextHeight = nextHeight - scrollbarYOffset - thumbYOffset;

        const maxNextWidth = scrollbarXEl
            ? Math.min(scrollbarXEl.offsetWidth - cornerWidthOffset, idealNextWidth)
            : idealNextWidth;
        const maxNextHeight = scrollbarYEl
            ? Math.min(scrollbarYEl.offsetHeight - cornerHeightOffset, idealNextHeight)
            : idealNextHeight;

        const clampedNextWidth = Math.max(MIN_THUMB_SIZE, maxNextWidth * ratioX);
        const clampedNextHeight = Math.max(MIN_THUMB_SIZE, maxNextHeight * ratioY);

        this.rootContext.setThumbSize({ width: clampedNextWidth, height: clampedNextHeight });

        if (scrollbarYEl && thumbYEl) {
            const travel = scrollbarYEl.offsetHeight - clampedNextHeight - scrollbarYOffset - thumbYOffset;
            const offset = applyOverscrollThumb(
                thumbYEl,
                '--scroll-area-thumb-height',
                scrollTop,
                maxScrollTop,
                scrollableContentHeight,
                clampedNextHeight,
                travel
            );
            thumbYEl.style.transform = `translate3d(0,${offset}px,0)`;
        }

        if (scrollbarXEl && thumbXEl) {
            const travel = scrollbarXEl.offsetWidth - clampedNextWidth - scrollbarXOffset - thumbXOffset;
            const sign = direction === 'rtl' ? -1 : 1;
            const offset = applyOverscrollThumb(
                thumbXEl,
                '--scroll-area-thumb-width',
                sign * scrollLeft,
                maxScrollLeft,
                scrollableContentWidth,
                clampedNextWidth,
                travel
            );
            thumbXEl.style.transform = `translate3d(${sign * offset}px,0,0)`;
        }

        viewportEl.style.setProperty('--scroll-area-overflow-x-start', `${scrollLeftFromStart}px`);
        viewportEl.style.setProperty('--scroll-area-overflow-x-end', `${scrollLeftFromEnd}px`);
        viewportEl.style.setProperty('--scroll-area-overflow-y-start', `${scrollTopFromStart}px`);
        viewportEl.style.setProperty('--scroll-area-overflow-y-end', `${scrollTopFromEnd}px`);

        if (cornerEl) {
            if (scrollbarXHidden || scrollbarYHidden) {
                this.rootContext.setCornerSize({ width: 0, height: 0 });
            } else {
                this.rootContext.setCornerSize({ width: nextCornerWidth, height: nextCornerHeight });
            }
        }

        this.rootContext.setHiddenState(nextHiddenState);

        this.rootContext.setOverflowEdges({
            xStart: !scrollbarXHidden && scrollLeftFromStart > threshold.xStart,
            xEnd: !scrollbarXHidden && scrollLeftFromEnd > threshold.xEnd,
            yStart: !scrollbarYHidden && scrollTopFromStart > threshold.yStart,
            yEnd: !scrollbarYHidden && scrollTopFromEnd > threshold.yEnd
        });
    }

    onScroll(): void {
        const viewportEl = this.rootContext.viewportRef.current;
        if (!viewportEl) {
            return;
        }

        this.computeThumbPosition();

        // WebKit consumes a touch that catches an in-flight momentum scroll or rubber-band bounce
        // without dispatching any DOM events for the whole gesture (not even `touchstart`), so such a
        // scroll can't be attributed to the user through events. Treat every scroll in touch modality
        // as user-driven instead, otherwise the scrollbar never shows on iOS (Base UI parity).
        if (this.rootContext.touchModality() || !this.programmaticScroll) {
            this.rootContext.handleScroll({ x: viewportEl.scrollLeft, y: viewportEl.scrollTop });
        }

        // Debounce restoring the programmatic flag so momentum scrolling (no further
        // user-interaction events) is still treated as user-driven.
        clearTimeout(this.scrollEndTimer);
        this.scrollEndTimer = setTimeout(() => {
            this.programmaticScroll = true;
        }, SCROLL_END_TIMEOUT);
    }

    onUserInteraction(): void {
        this.programmaticScroll = false;
    }

    private observeViewport(): void {
        const viewport = this.element;
        if (typeof ResizeObserver === 'undefined') {
            return;
        }

        let hasInitialized = false;
        const resizeObserver = new ResizeObserver(() => {
            if (!hasInitialized) {
                hasInitialized = true;
                const m = this.lastMeasuredMetrics;
                if (
                    m[0] === viewport.clientHeight &&
                    m[1] === viewport.scrollHeight &&
                    m[2] === viewport.clientWidth &&
                    m[3] === viewport.scrollWidth
                ) {
                    return;
                }
            }
            this.computeThumbPosition();
        });
        resizeObserver.observe(viewport);

        // Wait for subtree animations to finish, then recompute geometry that may have
        // been affected by transform-based animations.
        this.animationsTimer = setTimeout(() => {
            const animations = viewport.getAnimations({ subtree: true });
            if (animations.length === 0) {
                return;
            }
            Promise.allSettled(animations.map((animation) => animation.finished))
                .then(() => this.computeThumbPosition())
                .catch(() => {});
        }, 0);

        this.destroyRef.onDestroy(() => resizeObserver.disconnect());
    }
}

function applyOverscrollThumb(
    thumb: HTMLElement,
    sizeProperty: string,
    scrollFromStart: number,
    maxScroll: number,
    contentSize: number,
    thumbSize: number,
    travel: number
): number {
    const clamped = clamp(scrollFromStart, 0, maxScroll);
    const overscroll = maxScroll > 0 ? scrollFromStart - clamped : 0;
    const size = Math.max(MIN_THUMB_SIZE, (thumbSize * contentSize) / (contentSize + Math.abs(overscroll)));
    thumb.style.setProperty(sizeProperty, overscroll ? `${size}px` : '');

    const offset = maxScroll > 0 ? (clamped / maxScroll) * Math.max(0, travel) : 0;
    return offset + (overscroll > 0 ? thumbSize - size : 0);
}

function getHiddenState(viewport: HTMLElement): HiddenState {
    const y = viewport.clientHeight >= viewport.scrollHeight;
    const x = viewport.clientWidth >= viewport.scrollWidth;
    return { y, x, corner: y || x };
}
