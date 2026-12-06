import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RdxComboboxChips, RdxComboboxRoot } from '@radix-ng/primitives/combobox';
import { RdxAutocompleteInput, RdxAutocompleteRoot } from '../index';

@Component({
    imports: [RdxAutocompleteInput, RdxAutocompleteRoot, RdxComboboxRoot],
    template: `
        <div rdxAutocompleteRoot>
            <div rdxComboboxRoot>
                <input rdxAutocompleteInput />
            </div>
        </div>
    `
})
class AutocompleteInputUnderCombobox {}

@Component({
    imports: [RdxAutocompleteRoot, RdxComboboxChips, RdxComboboxRoot],
    template: `
        <div rdxComboboxRoot>
            <div rdxAutocompleteRoot>
                <div rdxComboboxChips></div>
            </div>
        </div>
    `
})
class ComboboxChipsUnderAutocomplete {}

it('does not resolve an outer Autocomplete owner through a nested Combobox Root', () => {
    expect(() => TestBed.createComponent(AutocompleteInputUnderCombobox).detectChanges()).toThrow(
        'This Autocomplete part requires the nearest Root to be rdxAutocompleteRoot.'
    );
});

it('does not resolve outer Chips operations through a nested Autocomplete Root', () => {
    expect(() => TestBed.createComponent(ComboboxChipsUnderAutocomplete).detectChanges()).toThrow(
        'This Combobox part requires the nearest Root to be rdxComboboxRoot.'
    );
});
