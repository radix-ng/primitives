import { Directive } from '@angular/core';
import { RdxPopperAnchor } from '@radix-ng/primitives/popper';

/**
 * Optional positioning anchor for the popup. This part takes precedence over the default group,
 * input or trigger anchor. A Positioner `[anchor]` input can also supply an explicit reference.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxComboboxAnchor]',
    exportAs: 'rdxComboboxAnchor',
    hostDirectives: [RdxPopperAnchor]
})
export class RdxComboboxAnchor {}
