import {
    afterRenderEffect,
    computed,
    DestroyRef,
    Directive,
    effect,
    ElementRef,
    HostAttributeToken,
    inject,
    input,
    Renderer2,
    signal,
    untracked
} from '@angular/core';
import { rdxDevError } from '@radix-ng/primitives/core';
import { injectCollapsiblePanelOwnerContext } from './collapsible-panel-owner-context';
import { injectCollapsibleRootContext } from './collapsible-root.directive';

/**
 * A panel with the collapsible contents.
 */
@Directive({
    selector: '[rdxCollapsiblePanel]',
    host: {
        '[attr.id]': 'rootContext.panelId()',
        '[attr.data-open]': 'rootContext.open() ? "" : undefined',
        '[attr.data-closed]': 'rootContext.open() ? undefined : ""',
        '[attr.data-starting-style]':
            '!suppressOpenAnimation() && !forceIdle() && (rootContext.transitionStatus() === "starting" || (effectiveHiddenUntilFound() && hidden() !== undefined && measuredMotion() !== "animation")) ? "" : undefined',
        '[attr.data-ending-style]': '!forceIdle() && rootContext.transitionStatus() === "ending" ? "" : undefined',
        '[attr.hidden]': 'hidden()',
        '[style.--collapsible-panel-width]': 'width() === null ? "auto" : width() + "px"',
        '[style.--collapsible-panel-height]': 'height() === null ? "auto" : height() + "px"',
        '[style.animation-name]': 'suppressOpenAnimation() ? "none" : undefined'
    }
})
export class RdxCollapsiblePanelDirective {
    private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private readonly destroyRef = inject(DestroyRef);
    private revealDecision?: ReturnType<typeof setTimeout>;
    private revealFrame?: number;
    private skipNextOpen = false;
    private restoreRevealStyle?: () => void;
    protected readonly forceIdle = signal(false);
    protected readonly measuredMotion = signal<'transition' | 'animation' | 'none'>('none');

    protected readonly rootContext = injectCollapsibleRootContext();
    private readonly owner = (() => {
        const owner = injectCollapsiblePanelOwnerContext(true);
        return owner?.root === this.rootContext ? owner : null;
    })();

    /**
     * Optional explicit panel id. When set, the trigger's `aria-controls` points to this id.
     *
     * @group Props
     */
    readonly id = input<string | undefined>(undefined, { alias: 'id' });

    protected readonly effectiveHiddenUntilFound = computed(() => this.owner?.hiddenUntilFound() ?? false);

    readonly height = signal<number | null>(null);
    readonly width = signal<number | null>(null);

    /**
     * The `hidden` attribute value. The panel is shown while open or while its exit transition runs.
     * A kept-mounted panel remains in the DOM but is still hidden while closed.
     */
    readonly hidden = computed<'' | 'until-found' | undefined>(() => {
        const visible = this.rootContext.open() || this.rootContext.mounted();

        if (visible) {
            return undefined;
        }

        return this.effectiveHiddenUntilFound() ? 'until-found' : '';
    });

    protected readonly suppressOpenAnimation = computed(
        () => this.rootContext.open() && this.owner?.preventInitialOpenAnimation()
    );
    private previousMeasuredOpen: boolean | undefined;

    constructor() {
        // Composing parts such as Accordion provide their own markup diagnostic.
        if (!this.owner && inject(new HostAttributeToken('rdxCollapsiblePanel'), { optional: true }) !== null) {
            rdxDevError(
                'collapsible/panel-owner',
                'Apply *rdxCollapsiblePanelPresence to the rdxCollapsiblePanel host so Angular owns its complete view.',
                'components/collapsible'
            );
        }
        const completion = this.rootContext.onOpenChangeComplete.subscribe((open) => {
            if (open !== this.rootContext.open()) return;
            this.height.set(null);
            this.width.set(null);
        });
        this.destroyRef.onDestroy(() => completion.unsubscribe());
        const unregister = this.rootContext.registerTransitionElement(this.elementRef.nativeElement);
        this.destroyRef.onDestroy(unregister);

        const unlistenBeforeMatch = this.renderer.listen(
            this.elementRef.nativeElement,
            'beforematch',
            (event: Event) => {
                if (!this.effectiveHiddenUntilFound() || this.rootContext.open()) return;
                const node = this.elementRef.nativeElement;
                const hadStartingStyle = node.hasAttribute('data-starting-style');
                if (this.rootContext.setOpen(true, 'none', event)) {
                    this.skipNextOpen = true;
                    this.forceIdle.set(true);
                    // The browser measures its match in this same task, before Angular commits.
                    this.renderer.removeAttribute(node, 'data-starting-style');
                    this.restoreRevealStyle?.();
                    // Keyframes can begin as soon as the browser removes hidden, before the
                    // render hook can suppress them. Neutralize both motion types now, including
                    // animations selected by :not([hidden]), and retain authored inline priority.
                    const restore = ['transition-duration', 'animation-duration'].map((property) => {
                        const value = node.style.getPropertyValue(property);
                        const priority = node.style.getPropertyPriority(property);
                        node.style.setProperty(property, '0s');
                        return () =>
                            value
                                ? node.style.setProperty(property, value, priority)
                                : node.style.removeProperty(property);
                    });
                    this.restoreRevealStyle = () => restore.forEach((restoreStyle) => restoreStyle());
                }
                clearTimeout(this.revealDecision);
                if (this.revealFrame !== undefined) cancelAnimationFrame(this.revealFrame);
                this.revealDecision = setTimeout(() => {
                    if (this.rootContext.open()) return;
                    this.revealFrame = requestAnimationFrame(() => {
                        this.revealFrame = undefined;
                        if (this.rootContext.open()) return;
                        this.skipNextOpen = false;
                        this.restoreRevealStyle?.();
                        this.restoreRevealStyle = undefined;
                        this.forceIdle.set(false);
                        if (!this.effectiveHiddenUntilFound()) return;
                        if (hadStartingStyle) this.renderer.setAttribute(node, 'data-starting-style', '');
                        this.renderer.setAttribute(node, 'hidden', 'until-found');
                    });
                }, 0);
            }
        );

        this.destroyRef.onDestroy(() => {
            unlistenBeforeMatch();
            clearTimeout(this.revealDecision);
            if (this.revealFrame !== undefined) cancelAnimationFrame(this.revealFrame);
            this.restoreRevealStyle?.();
        });

        effect(() => {
            this.rootContext.setPanelIdState(this.id());
        });

        this.destroyRef.onDestroy(() => {
            this.rootContext.setPanelIdState(null);
        });

        afterRenderEffect(() => {
            const open = this.rootContext.open();
            const status = this.rootContext.transitionStatus();
            const mounted = this.rootContext.mounted();
            const suppressed = this.suppressOpenAnimation();
            untracked(() => {
                const changed = this.previousMeasuredOpen !== open;
                this.previousMeasuredOpen = open;
                if (!open && !this.skipNextOpen) {
                    this.restoreRevealStyle?.();
                    this.restoreRevealStyle = undefined;
                    this.forceIdle.set(false);
                } else if (status !== 'starting' && !this.skipNextOpen) {
                    this.forceIdle.set(false);
                }
                if (!mounted && !open) return;
                const previousMotion = this.measuredMotion();
                const motion = this.motionType();
                // Open-only keyframes disappear during the capture frame. Keep their motion
                // ownership until ending styles have had a chance to install the exit animation.
                if (open || motion !== 'none') this.measuredMotion.set(motion);
                if (
                    open &&
                    status === 'starting' &&
                    motion === 'none' &&
                    !this.elementRef.nativeElement.getAnimations?.().length &&
                    !this.skipNextOpen
                ) {
                    this.forceIdle.set(true);
                    this.height.set(null);
                    this.width.set(null);
                    return;
                }
                if (open && this.skipNextOpen) {
                    this.skipNextOpen = false;
                    this.updateDimensions();
                    return;
                }
                if (
                    !open &&
                    status !== 'ending' &&
                    motion === 'none' &&
                    previousMotion === 'none' &&
                    !this.elementRef.nativeElement.getAnimations?.().length
                ) {
                    this.rootContext.finishClose();
                    return;
                }
                if ((open && status === 'starting' && !suppressed) || (!open && changed)) {
                    this.updateDimensions();
                }
            });
        });
    }

    private motionType(): 'transition' | 'animation' | 'none' {
        const styles = getComputedStyle(this.elementRef.nativeElement);
        const hasDuration = (value = '') => value.split(',').some((part) => Number.parseFloat(part) > 0);
        if (hasDuration(styles.transitionDuration)) return 'transition';
        if (
            hasDuration(styles.animationDuration) &&
            (this.suppressOpenAnimation() ||
                (styles.animationName ?? '').split(',').some((name) => name.trim() && name.trim() !== 'none'))
        )
            return 'animation';
        return 'none';
    }

    private updateDimensions(): void {
        const node = this.elementRef.nativeElement;
        // Transforms and borders are excluded by the pin's scroll-size protocol. Scrolling
        // dimensions still expose expanded children while the starting style collapses the host.
        const alignment = ['justify-content', 'align-items', 'align-content', 'justify-items'];
        const restore =
            this.motionType() === 'transition'
                ? alignment.map((property) => {
                      const value = node.style.getPropertyValue(property);
                      const priority = node.style.getPropertyPriority(property);
                      node.style.setProperty(property, 'initial', 'important');
                      return () =>
                          value
                              ? node.style.setProperty(property, value, priority)
                              : node.style.removeProperty(property);
                  })
                : [];
        try {
            this.height.set(node.scrollHeight);
            this.width.set(node.scrollWidth);
        } finally {
            restore.forEach((restoreStyle) => restoreStyle());
        }
    }
}
