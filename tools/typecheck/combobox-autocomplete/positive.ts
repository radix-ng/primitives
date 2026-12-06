import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import {
    AutocompleteFilter,
    AutocompleteItemHighlightedDetails,
    AutocompleteValueChangeDetails,
    RdxAutocompleteGroupData,
    RdxAutocompleteRoot
} from '@radix-ng/primitives/autocomplete';
import {
    ComboboxFilter,
    ComboboxItemHighlightedDetails,
    ComboboxValue,
    RdxComboboxGroupData,
    RdxComboboxRoot,
    RdxComboboxValueChange
} from '@radix-ng/primitives/combobox';

interface Country {
    code: string;
    name: string;
}

@Component({
    imports: [RdxComboboxRoot, RdxAutocompleteRoot, ReactiveFormsModule, FormField],
    template: `
        <div
            #combobox="rdxComboboxRoot"
            [(value)]="country"
            [items]="countries"
            [filteredItems]="filtered"
            [itemToStringLabel]="label"
            [itemToStringValue]="serialize"
            [isItemEqualToValue]="compare"
            [filter]="filter"
            (onValueChange)="single($event)"
            (onItemHighlighted)="highlighted($event)"
            rdxComboboxRoot
        >
            {{ combobox.filteredItems()[0].name }}
        </div>
        <div
            [(value)]="selected"
            [items]="groups"
            [filteredItems]="filteredGroups"
            [itemToStringLabel]="label"
            (onValueChange)="multiple($event)"
            multiple
            rdxComboboxRoot
        ></div>
        <div
            [(value)]="selected"
            [items]="countries"
            (onValueChange)="selectionMode($event)"
            selectionMode="multiple"
            rdxComboboxRoot
        ></div>
        <div [items]="countries" (onValueChange)="command($event)" selectionMode="none" rdxComboboxRoot></div>
        <div [(value)]="dynamicSelection" [items]="countries" [multiple]="dynamic" rdxComboboxRoot></div>
        <div [items]="countries" [formControl]="countryControl" rdxComboboxRoot></div>
        <div [items]="countries" [formField]="fields.country" rdxComboboxRoot></div>
        <div [items]="countries" [formField]="fields.countries" [multiple]="true" rdxComboboxRoot></div>
        <div [filteredItems]="filtered" (onItemHighlighted)="highlighted($event)" rdxComboboxRoot></div>
        <div [filteredItems]="filteredGroups" (onItemHighlighted)="highlighted($event)" rdxComboboxRoot></div>
        <div
            #autocomplete="rdxAutocompleteRoot"
            [(value)]="query"
            [items]="suggestions"
            [filteredItems]="filteredGroups"
            [itemToStringValue]="label"
            [isItemEqualToValue]="compare"
            [filter]="autocompleteFilter"
            (onValueChange)="typed($event)"
            (onItemHighlighted)="suggested($event)"
            rdxAutocompleteRoot
        >
            {{ autocomplete.filteredItems()[0].code }}
        </div>
        <div [items]="countries" [formControl]="queryControl" rdxAutocompleteRoot></div>
        <div [items]="countries" [formField]="fields.query" rdxAutocompleteRoot></div>
        <div [filteredItems]="filteredGroups" (onItemHighlighted)="suggested($event)" rdxAutocompleteRoot></div>
    `
})
export class PositiveComboboxAutocompleteTypes {
    readonly countries: readonly Country[] = [
        { code: 'fr', name: 'France' },
        { code: 'de', name: 'Germany' }
    ];
    readonly groups: readonly RdxComboboxGroupData<Country>[] = [{ label: 'Europe', items: this.countries }];
    readonly suggestions: readonly RdxAutocompleteGroupData<Country>[] = this.groups;
    readonly filtered = this.countries.slice(0, 1);
    readonly filteredGroups = [{ label: 'Matches', items: this.filtered }];
    readonly country = signal<Country | null>(null);
    readonly selected = signal<Country[] | null>([]);
    readonly query = signal('');
    readonly dynamic = true as boolean;
    readonly dynamicSelection = signal<ComboboxValue<Country, boolean>>(null);
    readonly countryControl = new FormControl<Country | null>(null);
    readonly queryControl = new FormControl('', { nonNullable: true });
    readonly fields = form(signal({ country: null as Country | null, countries: [] as Country[] | null, query: '' }));
    readonly label = (item: Country) => item.name;
    readonly serialize = (item: Country) => item.code;
    readonly compare = (left: Country, right: Country) => left.code === right.code;
    readonly filter: ComboboxFilter<Country> = (item, query, label) => (label?.(item) ?? item.name).includes(query);
    readonly autocompleteFilter: AutocompleteFilter<Country> = this.filter;

    single(event: RdxComboboxValueChange<Country, false>): void {
        this.country.set(event.value);
    }

    multiple(event: RdxComboboxValueChange<Country, true>): void {
        this.selected.set(event.value);
    }

    selectionMode(event: RdxComboboxValueChange<Country, false, 'multiple'>): void {
        this.selected.set(event.value);
    }

    command(event: RdxComboboxValueChange<Country, false, 'none'>): void {
        this.query.set(event.value?.name ?? '');
    }

    highlighted(event: ComboboxItemHighlightedDetails<Country>): void {
        this.query.set(event.value?.code ?? '');
    }

    suggested(event: AutocompleteItemHighlightedDetails<Country>): void {
        this.query.set(event.value?.name ?? '');
    }

    typed(event: AutocompleteValueChangeDetails): void {
        this.query.set(event.value);
    }

    readMultiple(root: RdxComboboxRoot<Country, true>): Country[] | null {
        return root.value();
    }
}
