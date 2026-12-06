import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { RdxAutocompleteRoot } from '@radix-ng/primitives/autocomplete';
import { RdxComboboxRoot } from '@radix-ng/primitives/combobox';

interface Country {
    code: string;
    name: string;
}

@Component({
    imports: [RdxComboboxRoot, RdxAutocompleteRoot, FormField],
    template: `
        <!-- @expect-error combobox-label -->
        <div [items]="countries" [itemToStringLabel]="numberLabel" rdxComboboxRoot></div>
        <!-- @expect-error combobox-group-serializer -->
        <div [items]="groups" [itemToStringValue]="numberLabel" rdxComboboxRoot></div>
        <!-- @expect-error combobox-comparator -->
        <div [items]="countries" [isItemEqualToValue]="numberComparator" rdxComboboxRoot></div>
        <!-- @expect-error combobox-filter -->
        <div [items]="countries" [filter]="numberFilter" rdxComboboxRoot></div>
        <!-- @expect-error combobox-filtered-items -->
        <div [items]="countries" [filteredItems]="[42]" rdxComboboxRoot></div>
        <!-- @expect-error combobox-filtered-groups -->
        <div [items]="groups" [filteredItems]="numberGroups" rdxComboboxRoot></div>
        <!-- @expect-error combobox-selected-item -->
        <div [items]="countries" [defaultValue]="42" rdxComboboxRoot></div>
        <!-- @expect-error combobox-single-array -->
        <div [items]="countries" [value]="countries" [multiple]="false" rdxComboboxRoot></div>
        <!-- @expect-error combobox-default-mode-array -->
        <div [items]="countries" [value]="countries" rdxComboboxRoot></div>
        <!-- @expect-error combobox-multiple-scalar -->
        <div [items]="countries" [value]="countries[0]" multiple rdxComboboxRoot></div>
        <!-- @expect-error combobox-explicit-mode -->
        <div [items]="countries" [value]="countries[0]" selectionMode="multiple" rdxComboboxRoot></div>
        <!-- @expect-error combobox-event -->
        <div [items]="countries" (onValueChange)="consumeNumber($event.value)" rdxComboboxRoot></div>
        <!-- @expect-error combobox-highlight -->
        <div [items]="groups" (onItemHighlighted)="consumeNumber($event.value)" rdxComboboxRoot></div>
        <!-- @expect-error combobox-only-filtered-highlight -->
        <div [filteredItems]="countries" (onItemHighlighted)="consumeNumber($event.value)" rdxComboboxRoot></div>
        <!-- @expect-error combobox-signal-forms -->
        <div [items]="countries" [formField]="fields.age" rdxComboboxRoot></div>
        <!-- @expect-error autocomplete-filter -->
        <div [items]="countries" [filter]="numberFilter" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-comparator -->
        <div [items]="countries" [isItemEqualToValue]="numberComparator" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-serializer -->
        <div [items]="groups" [itemToStringValue]="numberLabel" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-filtered-groups -->
        <div [items]="groups" [filteredItems]="numberGroups" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-string-value -->
        <div [items]="countries" [value]="countries[0]" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-text-event -->
        <div [items]="countries" (onValueChange)="consumeCountry($event.value)" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-highlight -->
        <div [items]="groups" (onItemHighlighted)="consumeNumber($event.value)" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-only-filtered-highlight -->
        <div [filteredItems]="groups" (onItemHighlighted)="consumeNumber($event.value)" rdxAutocompleteRoot></div>
        <!-- @expect-error autocomplete-signal-forms -->
        <div [items]="countries" [formField]="fields.country" rdxAutocompleteRoot></div>
    `
})
export class NegativeComboboxAutocompleteTypes {
    readonly countries: Country[] = [{ code: 'fr', name: 'France' }];
    readonly groups = [{ label: 'Europe', items: this.countries }];
    readonly numberGroups = [{ label: 'Numbers', items: [42] }];
    readonly numberLabel = (value: number) => value.toFixed();
    readonly numberComparator = (left: number, right: number) => left === right;
    readonly numberFilter = (value: number, query: string) => value.toFixed().includes(query);
    readonly fields = form(signal({ age: 18, country: this.countries[0] }));

    consumeCountry(value: Country): void {
        void value;
    }

    consumeNumber(value: number | null): void {
        void value;
    }
}
