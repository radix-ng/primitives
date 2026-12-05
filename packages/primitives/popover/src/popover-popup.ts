import { computed, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';
import { outputFromObservable, outputToObservable } from '@angular/core/rxjs-interop';
import {
    getActiveElement,
    RDX_FLOATING_REGISTRATION,
    RDX_FLOATING_ROOT_CONTEXT,
    RdxFloatingNodeRegistration,
    useAnchoredScrollLock
} from '@radix-ng/primitives/core';
import { RdxDismiss, RdxOutsidePressDomEvent } from '@radix-ng/primitives/dismissable-layer';
import {
    provideFloatingFocusManagerConfig,
    RdxFloatingFocusManager
} from '@radix-ng/primitives/floating-focus-manager';
import { composedContains, RdxFocusScope } from '@radix-ng/primitives/focus-scope';
import { RdxPopperContent, RdxPopperContentWrapper } from '@radix-ng/primitives/popper';
import { injectRdxPopoverRootContext } from './popover-root';

/**
 * A container for the popover contents.
 *
 * **ADR 0015/0017 Phase-4 migration** onto the new floating dismissal + focus engine (same pattern as
 * Dialog; browser-verified via `popover.behavior` Playwright). Popover-specific:
 * - **Hover-open disables the manager** (`enabled = isOpen && !isHoverActive`) — Base UI parity
 *   (`disabled={!mounted || openReason === triggerHover}`); a hover-opened popover does not trap / mark.
 *   (The legacy only suppressed auto-focus while still trapping — that Radix divergence is dropped.)
 * - Trap = `'trap-focus' || (modal === true && hasPopupClose())`; scroll lock + real outside `inert`
 *   isolation key off the full modal (`modal === true`).
 * - No `disablePointerDismissal` — outside-press + focus-out always close.
 *
 * Initial focus waits for the shared positioner before activating its focus scope. Otherwise a
 * hidden measurement surface can consume autofocus before the target becomes focusable.
 */
@Directive({
    selector: '[rdxPopoverPopup]',
    hostDirectives: [
        RdxPopperContent,
        RdxFloatingNodeRegistration,
        { directive: RdxFloatingFocusManager, inputs: ['initialFocus', 'returnFocus: finalFocus'] }
    ],
    providers: [
        provideFloatingFocusManagerConfig(() => {
            const rootContext = injectRdxPopoverRootContext();
            const positioner = inject(RdxPopperContentWrapper, { optional: true });
            return {
                initialFocusReady: () => positioner?.isPositioned() ?? true,
                modal: () =>
                    rootContext.modal() === 'trap-focus' ||
                    (rootContext.modal() === true && rootContext.hasPopupClose()),
                // Full modal blocks outside pointer interaction; `trap-focus` only traps focus.
                inert: () => rootContext.modal() === true && rootContext.hasPopupClose(),
                restoreFocus: () => 'popup',
                previousFocusableElement: () => rootContext.trigger() ?? null,
                // A first Popover Root owns its focus boundary independently of an enclosing Menu
                // or Dialog. Nested Popovers retain their family's related-ancestor behavior.
                closeOnAncestorFocus: () => !rootContext.nested,
                beforeContentFocusGuardRef: () => (element) => rootContext.setBeforeContentFocusGuard(element),
                // Keep return-focus ownership throughout a pending exit, including an external hold.
                // A retained view deactivates after completion. Trapping/isolation follow logical
                // open inside the manager; hover opening still suppresses autofocus.
                enabled: () =>
                    (rootContext.isOpen() || rootContext.transitionStatus() === 'ending') &&
                    !rootContext.isHoverActive(),
                openInteractionType: () => rootContext.openInteractionType(),
                closeInteractionType: () => rootContext.closeInteractionType()
            };
        })
    ],
    host: {
        role: 'dialog',
        '[attr.aria-describedby]': 'rootContext.descriptionId()',
        '[attr.aria-labelledby]': 'rootContext.titleId()',
        '[attr.data-closed]': 'rootContext.isOpen() ? undefined : ""',
        '[attr.data-ending-style]': 'rootContext.transitionStatus() === "ending" ? "" : undefined',
        '[attr.data-instant]': 'rootContext.instantType()',
        '[attr.data-open]': 'rootContext.isOpen() ? "" : undefined',
        '[attr.data-starting-style]': 'rootContext.transitionStatus() === "starting" ? "" : undefined',
        '[attr.data-align]': 'align()',
        '[attr.data-side]': 'side()',
        '[id]': 'rootContext.contentId',
        '(pointerenter)': 'rootContext.cancelHoverClose()'
    }
})
export class RdxPopoverPopup {
    protected readonly rootContext = injectRdxPopoverRootContext();
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly floatingContext = inject(RDX_FLOATING_ROOT_CONTEXT);
    private readonly registration = inject(RDX_FLOATING_REGISTRATION, { optional: true });
    private readonly focusManager = inject(RdxFloatingFocusManager);
    private readonly focusScope = inject(RdxFocusScope);
    private readonly wrapper = inject(RdxPopperContentWrapper, { optional: true });
    protected readonly align = computed(() => this.wrapper?.placedAlign());
    protected readonly side = computed(() => this.wrapper?.placedSide());

    /** Event handler called when the escape key is down. Can be prevented. */
    readonly escapeKeyDown = output<KeyboardEvent>();

    /** Event handler called when a pointerdown event happens outside of the popup. Can be prevented. */
    readonly pointerDownOutside = output<RdxOutsidePressDomEvent>();

    /** Event handler called when focus moves outside of the popup. Can be prevented. */
    readonly focusOutside = output<FocusEvent>();

    /** Event handler called when an interaction (pointer / focus) happens outside of the popup. */
    readonly interactOutside = output<RdxOutsidePressDomEvent | FocusEvent>();

    /** Event handler called before focus moves into the popup. Can be prevented. */
    readonly openAutoFocus = outputFromObservable(outputToObservable(this.focusScope.mountAutoFocus));

    /** Event handler called before focus returns after the popup is removed. Can be prevented. */
    readonly closeAutoFocus = outputFromObservable(outputToObservable(this.focusScope.unmountAutoFocus));

    constructor() {
        this.floatingContext.setFloatingElement(this.host);

        // Background pointer/AT isolation for a full modal is the focus manager's `inert` pass (finding
        // #4), not a global body lock; only the page scroll lock stays here. Activation policy (ADR 0016
        // §2): lock only while a `modal === true` popover is OPEN and was **not** hover-opened, gated on
        // `open` (not mounted) so it releases at close-start. For a **touch** open the anchored helper only
        // locks when the popup is effectively viewport-width (a small popover stays swipe-to-dismissable on
        // mobile, §3).
        useAnchoredScrollLock(
            computed(
                () =>
                    this.rootContext.isOpen() && this.rootContext.modal() === true && !this.rootContext.isHoverActive()
            ),
            {
                touchOpen: () => this.rootContext.openedByTouch(),
                element: () => this.host
            }
        );

        const unregisterTransitionElement = this.rootContext.registerTransitionElement(this.host);
        inject(DestroyRef).onDestroy(unregisterTransitionElement);

        // A hover-opened popover must not steal focus — suppress the composed focus scope's auto-focus.
        this.focusScope.mountAutoFocus.subscribe((event) => {
            if (this.rootContext.isHoverActive()) {
                event.preventDefault();
            }
        });

        // Dismissal: Escape + outside-press always close (no pointer-dismissal opt-out). Focus-out is
        // owned by the focus manager (below), so the capability's own focus-out is disabled.
        const dismiss = new RdxDismiss(this.floatingContext, () => this.registration?.node() ?? null, {
            escapeKey: () => !this.focusReturnedToAncestor(),
            escapeKeyBubbles: () => this.focusReturnedToAncestor(),
            outsidePress: () => true,
            // Base UI uses a completed mouse click, except while trapping focus without isolation.
            outsidePressEvent: () => ({
                mouse: this.rootContext.modal() === 'trap-focus' ? 'sloppy' : 'intentional',
                touch: 'sloppy'
            }),
            focusOutside: () => false,
            onEscapeKeyDown: (event) => this.escapeKeyDown.emit(event),
            onPointerDownOutside: (event) => {
                this.pointerDownOutside.emit(event);
                this.interactOutside.emit(event);
            },
            onDismiss: (reason, event) =>
                this.rootContext.close(reason === 'escape-key' ? 'escape-key' : 'outside-press', event)
        });

        // Focus-out close (ADR 0017 §3) — re-expose as `focusOutside` (preventable) and close unless vetoed.
        this.focusManager.focusOut.subscribe((event) => {
            this.focusOutside.emit(event);
            this.interactOutside.emit(event);
            if (!event.defaultPrevented && this.rootContext.close('focus-out', event)) {
                dismiss.ignoreOutsideClickForCurrentPress();
            }
        });
    }

    private focusReturnedToAncestor(): boolean {
        if (this.rootContext.nested || this.focusScope.isTrapped()) return false;
        const active = getActiveElement(this.host.ownerDocument);
        if (!active || composedContains(this.host, active) || this.floatingContext.triggers.contains(active))
            return false;
        const node = this.registration?.node();
        return (
            node?.tree
                .ancestors(node)
                .some(
                    (ancestor) =>
                        ancestor.context?.floatingElement && composedContains(ancestor.context.floatingElement, active)
                ) ?? false
        );
    }
}
