import { Directive } from '@angular/core';
import { RdxComboboxPositioner } from '@radix-ng/primitives/combobox';
import {
    DROPDOWN_COLLISION_AVOIDANCE,
    provideRdxPopperContentConfig,
    provideRdxPopperContentWrapper
} from '@radix-ng/primitives/popper';

/**
 * Positions the autocomplete popup relative to its anchor, sharing the Combobox positioning runtime.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompletePositioner]',
    exportAs: 'rdxAutocompletePositioner',
    providers: [
        ...provideRdxPopperContentWrapper(RdxAutocompletePositioner),
        provideRdxPopperContentConfig({
            sideOffset: 4,
            align: 'start',
            collisionAvoidance: DROPDOWN_COLLISION_AVOIDANCE
        })
    ]
})
export class RdxAutocompletePositioner extends RdxComboboxPositioner {}
