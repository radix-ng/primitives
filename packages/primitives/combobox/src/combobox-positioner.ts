import { afterNextRender, computed, Directive, effect, ElementRef, inject, Injector } from '@angular/core';
import { setupInternalBackdrop } from '@radix-ng/primitives/core';
import {
    DROPDOWN_COLLISION_AVOIDANCE,
    provideRdxPopperContentConfig,
    provideRdxPopperContentWrapper,
    RdxPopperContentWrapper
} from '@radix-ng/primitives/popper';
import { injectComboboxRootContext, type RdxComboboxRootContext } from './combobox-context';

/**
 * Positions the combobox popup relative to the input anchor using the popper engine.
 *
 * A "thin" positioner (ADR 0012): it inherits the full popper positioning surface — the inputs
 * (`side`, `sideOffset`, `align`, …), the `placed` output, and the host bindings — from
 * {@link RdxPopperContentWrapper}, and only declares combobox's Base UI-aligned defaults through the
 * config provider. `provideRdxPopperContentWrapper` re-wires the `useExisting` alias + context that
 * the popup and arrow resolve (Angular does not inherit a base directive's `providers`).
 *
 * @group Components
 */
@Directive({
    selector: '[rdxComboboxPositioner]',
    exportAs: 'rdxComboboxPositioner',
    providers: [
        ...provideRdxPopperContentWrapper(RdxComboboxPositioner),
        provideRdxPopperContentConfig({
            sideOffset: 4,
            align: 'start',
            collisionAvoidance: DROPDOWN_COLLISION_AVOIDANCE
        })
    ],
    host: {
        '[hidden]': '!positioningActive()'
    }
})
export class RdxComboboxPositioner extends RdxPopperContentWrapper {
    protected readonly rootContext = injectComboboxRootContext();
    protected override positioningActive = computed(
        () => this.rootContext.open() || this.rootContext.transitionStatus() === 'ending'
    );

    /** @internal Inputs inside a nested Root are outside this owner's popup. */
    isOwnedBy(context: RdxComboboxRootContext): boolean {
        return this.rootContext === context;
    }

    constructor() {
        super();
        effect(() => this.nonInteractive.set(!this.rootContext.open()));
        const injector = inject(Injector);
        const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        // A modal combobox isolates the background with an internal backdrop (Base UI); the input stays
        // clickable through a cutout. (Combobox is non-modal by default — usually no backdrop.)
        afterNextRender(() =>
            setupInternalBackdrop(host, injector, {
                isOpen: () => this.rootContext.open(),
                shouldRender: () => this.rootContext.modal(),
                cutout: () =>
                    this.rootContext.inputGroupElement() ??
                    this.rootContext.inputElement() ??
                    this.rootContext.triggerElement()
            })
        );
    }
}
