import { Component, input, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxComboboxGroup,
    RdxComboboxGroupLabel,
    RdxComboboxInput,
    RdxComboboxInputGroup,
    RdxComboboxItem,
    RdxComboboxList,
    RdxComboboxPopup,
    RdxComboboxPortal,
    RdxComboboxPositioner,
    RdxComboboxRoot,
    RdxComboboxTrigger,
    type RdxComboboxCollection,
    type RdxComboboxGroupData,
    type RdxComboboxOpenChange,
    type RdxComboboxValueChange
} from '@radix-ng/primitives/combobox';
import '../../../../radix-storybook/.storybook/main.css';
import {
    fruit,
    grouped,
    groupedAnchor,
    groups,
    installProbe,
    itemClass,
    late,
    native,
    owned,
    ownedQuery,
    popupClass,
    popupLifecycle,
    queryItems,
    serverResults,
    settings
} from './contract';
import { AngularNestedPicker } from './nested.angular';
import { AngularPickerLifecycle } from './popup-lifecycle.angular';

@Component({
    selector: 'parity-combobox-parts',
    imports: [
        RdxComboboxGroup,
        RdxComboboxGroupLabel,
        RdxComboboxInput,
        RdxComboboxInputGroup,
        RdxComboboxItem,
        RdxComboboxList,
        RdxComboboxPopup,
        RdxComboboxPortal,
        RdxComboboxPositioner,
        RdxComboboxTrigger
    ],
    template: `
        @if (groupedAnchor) {
            <div class="w-64" data-testid="input-group" rdxComboboxInputGroup>
                <input class="w-28 border px-2" aria-label="Fruit" rdxComboboxInput />
            </div>
        } @else {
            <input class="border px-2" aria-label="Fruit" rdxComboboxInput />
        }
        <button aria-label="Toggle options" rdxComboboxTrigger>Toggle</button>
        <ng-template rdxComboboxPortal>
            <div data-testid="positioner" rdxComboboxPositioner>
                <div [class]="popupClass" rdxComboboxPopup>
                    <div rdxComboboxList>
                        @if (grouped) {
                            @for (group of resultGroups(root().filteredCollection()); track group.label) {
                                <div rdxComboboxGroup>
                                    <div data-group rdxComboboxGroupLabel>{{ group.label }}</div>
                                    @for (item of group.items; track item) {
                                        <div [class]="itemClass" [value]="item" rdxComboboxItem>{{ item }}</div>
                                    }
                                </div>
                            }
                        } @else {
                            @for (item of root().filteredItems(); track item) {
                                <div [class]="itemClass" [value]="item" rdxComboboxItem>{{ item }}</div>
                            }
                        }
                    </div>
                </div>
            </div>
        </ng-template>
    `
})
class AngularComboboxParts {
    readonly root = input.required<Pick<RdxComboboxRoot<string>, 'filteredCollection' | 'filteredItems'>>();
    protected readonly grouped = grouped;
    protected readonly groupedAnchor = groupedAnchor;
    protected readonly popupClass = popupClass;
    protected readonly itemClass = itemClass;

    protected resultGroups(collection: RdxComboboxCollection<string>) {
        return collection as readonly RdxComboboxGroupData<string>[];
    }
}

@Component({
    selector: 'parity-combobox',
    imports: [RdxComboboxRoot, AngularComboboxParts],
    template: `
        <form id="owner"><button type="submit">Submit</button></form>
        <form id="local">
            @if (owned) {
                <div
                    #root="rdxComboboxRoot"
                    [value]="selection()"
                    [open]="open()"
                    [defaultValue]="defaultValue()"
                    [defaultOpen]="true"
                    [items]="items"
                    (onValueChange)="recordSelection($event)"
                    (onOpenChange)="recordOpen($event)"
                    form="owner"
                    name="fruit"
                    rdxComboboxRoot
                >
                    <parity-combobox-parts [root]="root" />
                </div>
            } @else {
                <div
                    #root="rdxComboboxRoot"
                    [defaultValue]="defaultValue()"
                    [defaultOpen]="defaultOpen()"
                    [inputValue]="query()"
                    [defaultInputValue]="defaultQuery()"
                    [required]="required"
                    [items]="items"
                    [filteredItems]="externalItems()"
                    (onValueChange)="recordSelection($event)"
                    (onOpenChange)="recordOpen($event)"
                    form="owner"
                    name="fruit"
                    rdxComboboxRoot
                >
                    <parity-combobox-parts [root]="root" />
                </div>
            }
        </form>
        <button (click)="query.set('edited')" type="button">Replace query</button>
        <button (click)="replaceDefaults()" type="button">Replace defaults</button>
        <button (click)="open.set(true)" type="button">Open from parent</button>
        <button (click)="selection.set('Pear')" type="button">Select Pear from parent</button>
        <button (click)="externalItems.set(serverResults)" type="button">Server results</button>
        <button (click)="externalItems.set([])" type="button">No server results</button>
    `
})
class AngularCombobox {
    protected readonly owned = owned;
    protected readonly items = ownedQuery ? queryItems : grouped ? groups : fruit;
    protected readonly query = signal<string | undefined>(ownedQuery ? 'owned' : undefined);
    protected readonly selection = signal<string | null>(null);
    protected readonly open = signal(false);
    protected readonly defaultValue = signal<string | undefined>(owned ? 'Pear' : undefined);
    protected readonly defaultOpen = signal(owned);
    protected readonly defaultQuery = signal<string | undefined>(undefined);
    protected readonly externalItems = signal<RdxComboboxCollection<string> | undefined>(undefined);
    protected readonly required = native;
    protected readonly serverResults = serverResults;
    private readonly probe = installProbe();

    protected replaceDefaults(): void {
        if (!late) return;
        this.defaultValue.set('Apple');
        this.defaultOpen.set(true);
        this.defaultQuery.set('Ap');
    }

    protected recordSelection(change: RdxComboboxValueChange<string, false>): void {
        this.probe.selections.push({ value: change.value, reason: change.reason });
        if (owned && change.value === 'Apple') change.eventDetails.cancel();
    }

    protected recordOpen(change: RdxComboboxOpenChange): void {
        this.probe.openings.push({ open: change.open, reason: change.reason });
    }
}
const fixture = settings?.startsWith('nested-')
    ? AngularNestedPicker
    : popupLifecycle
      ? AngularPickerLifecycle
      : AngularCombobox;
void bootstrapApplication(fixture, {
    providers: [provideZonelessChangeDetection()]
});
