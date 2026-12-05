import { Directive } from '@angular/core';
import { RdxComboboxAnchor } from '@radix-ng/primitives/combobox';

/**
 * Optional positioning anchor for the popup. This part takes precedence over the default group,
 * input or trigger anchor. A Positioner `[anchor]` input can also supply an explicit reference.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompleteAnchor]',
    exportAs: 'rdxAutocompleteAnchor',
    hostDirectives: [RdxComboboxAnchor]
})
export class RdxAutocompleteAnchor {}
