import { Directive } from '@angular/core';
import { RdxComboboxInputGroup } from '@radix-ng/primitives/combobox';

/**
 * Optional wrapper around the input and its adornments. Shares the group anchor, dismissal boundary
 * and state attributes with Combobox InputGroup.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompleteInputGroup]',
    exportAs: 'rdxAutocompleteInputGroup',
    hostDirectives: [RdxComboboxInputGroup]
})
export class RdxAutocompleteInputGroup {}
