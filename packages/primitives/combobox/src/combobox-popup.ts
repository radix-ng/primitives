import { computed, DestroyRef, Directive, ElementRef, inject, Injector, input } from '@angular/core';
import {
    RDX_FLOATING_REGISTRATION,
    RDX_FLOATING_ROOT_CONTEXT,
    RdxFloatingNodeRegistration,
    useAnchoredScrollLock
} from '@radix-ng/primitives/core';
import { RdxDismiss } from '@radix-ng/primitives/dismissable-layer';
import {
    provideFloatingFocusManagerConfig,
    RdxFloatingFocusManager,
    RdxInitialFocus,
    RdxInteractionType,
    RdxReturnFocus
} from '@radix-ng/primitives/floating-focus-manager';
import { RdxPopperContent, RdxPopperContentWrapper } from '@radix-ng/primitives/popper';
import { injectComboboxRootContext } from './combobox-root';

/**
 * The popup surface. Search inside the popup receives focus on open and returns it on close.
 * With an external search input, focus stays on the input by default.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxComboboxPopup]',
    exportAs: 'rdxComboboxPopup',
    hostDirectives: [RdxPopperContent, RdxFloatingNodeRegistration, RdxFloatingFocusManager],
    providers: [
        provideFloatingFocusManagerConfig(() => {
            const root = injectComboboxRootContext();
            const positioner = inject(RdxPopperContentWrapper, { optional: true });
            const injector = inject(Injector);
            const popup = () => injector.get(RdxComboboxPopup);
            const inputInside = () => root.inputLayout() === 'inside';
            const reference = () => (inputInside() ? root.triggerElement() : root.inputElement());
            return {
                enabled: () => root.open() || root.transitionStatus() === 'ending',
                initialFocusReady: () => positioner?.isPositioned() ?? true,
                modal: () => inputInside() && root.modal(),
                inert: root.modal,
                initialFocus: () => popup().initialFocus() ?? popup().defaultInitialFocus,
                returnFocus: () => popup().finalFocus() ?? inputInside(),
                previousFocusableElement: reference,
                getInsideElements: () => {
                    const input = root.inputElement();
                    return [root.inputGroupElement(), input, root.triggerElement(), ...(input?.labels ?? [])];
                },
                closeOnFocusOut: inputInside,
                openInteractionType: root.openInteractionType,
                closeInteractionType: root.closeInteractionType
            };
        })
    ],
    host: {
        tabindex: '-1',
        '[attr.role]': 'rootContext.inputLayout() === "inside" ? "dialog" : "presentation"',
        '[attr.aria-modal]':
            'rootContext.inputLayout() === "inside" && rootContext.open() && rootContext.modal() ? "true" : undefined',
        '[attr.data-open]': 'rootContext.open() ? "" : undefined',
        '[attr.data-closed]': 'rootContext.open() ? undefined : ""',
        '[attr.data-empty]': 'rootContext.visibleCount() === 0 ? "" : undefined',
        '[attr.data-starting-style]': 'rootContext.transitionStatus() === "starting" ? "" : undefined',
        '[attr.data-ending-style]': 'rootContext.transitionStatus() === "ending" ? "" : undefined',
        '(focusin)': 'onFocusIn($event)'
    }
})
export class RdxComboboxPopup {
    protected readonly rootContext = injectComboboxRootContext();
    private readonly floatingContext = inject(RDX_FLOATING_ROOT_CONTEXT);
    private readonly registration = inject(RDX_FLOATING_REGISTRATION, { optional: true });
    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly manager = inject(RdxFloatingFocusManager);

    /** Where to focus on open. Accepts a target, a boolean, or an interaction-aware callback. */
    readonly initialFocus = input<RdxInitialFocus>();

    /** Where to return focus on close. Accepts a target, a boolean, or an interaction-aware callback. */
    readonly finalFocus = input<RdxReturnFocus>();

    private readonly defaultInitialFocus = (interaction: RdxInteractionType) => {
        if (this.rootContext.inputLayout() !== 'inside') return false;
        return interaction === 'touch' ? this.element : this.rootContext.inputElement();
    };

    constructor() {
        useAnchoredScrollLock(
            computed(() => this.rootContext.open() && this.rootContext.modal()),
            { touchOpen: this.rootContext.openedByTouch, element: () => this.element }
        );

        const unregister = this.rootContext.registerTransitionElement(this.element);
        this.rootContext.setPopupMounted(true);
        this.floatingContext.setFloatingElement(this.element);
        inject(DestroyRef).onDestroy(() => {
            unregister();
            this.rootContext.setPopupMounted(false);
            if (this.floatingContext.floatingElement === this.element) this.floatingContext.setFloatingElement(null);
        });

        new RdxDismiss(this.floatingContext, () => this.registration?.node() ?? null, {
            // The input handles Escape itself, including IME and closed-input behavior.
            escapeKey: (event) => event.target !== this.rootContext.inputElement(),
            outsidePress: () => true,
            focusOutside: () => this.rootContext.inputLayout() !== 'inside',
            onDismiss: (reason, event) =>
                this.rootContext.closePopup(
                    true,
                    reason === 'escape-key' ? reason : reason === 'focus-outside' ? 'focus-out' : 'outside-press',
                    event
                )
        });

        this.manager.focusOut.subscribe((event) => this.rootContext.closePopup(true, 'focus-out', event));
    }

    /** Keep virtual list navigation on the search input when the list is focused programmatically. */
    onFocusIn(event: FocusEvent): void {
        if (!this.rootContext.open() || this.rootContext.openedByTouch() || this.initialFocus() != null) return;
        const target = event.target as HTMLElement | null;
        if (target === this.element || target?.id === this.rootContext.listId) this.rootContext.focusInput();
    }
}
