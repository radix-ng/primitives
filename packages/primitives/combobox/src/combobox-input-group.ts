import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { RdxFloatingInsideElement } from '@radix-ng/primitives/dismissable-layer';
import { injectComboboxRootContext } from './combobox-root';

const attr = (value: boolean) => (value ? '' : undefined);

/**
 * Optional wrapper around the input and its adornments (icon, clear, trigger). Mirrors the combobox
 * state via `data-*`. An external InputGroup is the default popup anchor and its whole surface
 * counts as inside for dismissal.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxComboboxInputGroup]',
    exportAs: 'rdxComboboxInputGroup',
    hostDirectives: [RdxFloatingInsideElement],
    host: {
        '[attr.data-popup-open]': 'dataAttr(rootContext.open())',
        '[attr.data-disabled]': 'dataAttr(rootContext.disabledState())',
        '[attr.data-required]': 'dataAttr(rootContext.requiredState())',
        '[attr.data-filled]': 'dataAttr(rootContext.filled())'
    }
})
export class RdxComboboxInputGroup {
    protected readonly rootContext = injectComboboxRootContext();

    constructor() {
        const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
        inject(DestroyRef).onDestroy(this.rootContext.registerInputGroup(element));
    }

    protected readonly dataAttr = attr;
}
