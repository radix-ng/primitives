import { Directive } from '@angular/core';
import { RdxComboboxPopup } from '@radix-ng/primitives/combobox';

/**
 * The autocomplete popup surface. Shares positioning, dismissal and focus policy with Combobox Popup.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompletePopup]',
    exportAs: 'rdxAutocompletePopup',
    hostDirectives: [{ directive: RdxComboboxPopup, inputs: ['initialFocus', 'finalFocus'] }]
})
export class RdxAutocompletePopup {}
