import { Component, input, signal } from '@angular/core';
import {
    RdxAutocompleteGroup,
    RdxAutocompleteInput,
    RdxAutocompleteInputGroup,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot,
    RdxAutocompleteTrigger
} from '@radix-ng/primitives/autocomplete';
import {
    RdxComboboxChip,
    RdxComboboxChipRemove,
    RdxComboboxChips,
    RdxComboboxGroup,
    RdxComboboxInput,
    RdxComboboxInputGroup,
    RdxComboboxItem,
    RdxComboboxList,
    RdxComboboxPopup,
    RdxComboboxPortal,
    RdxComboboxPositioner,
    RdxComboboxRoot,
    RdxComboboxTrigger,
    type RdxComboboxOpenChange
} from '@radix-ng/primitives/combobox';
import { itemClass, popupClass, settings } from './contract';

// The list and items are declared in a wrapper's view. The Root remains in the declaring injector
// tree when the Portal moves the wrapper to another DOM location.
@Component({
    selector: 'parity-picker-options',
    imports: [RdxComboboxList, RdxComboboxItem, RdxAutocompleteList, RdxAutocompleteItem],
    template: `
        @if (autocomplete()) {
            <div [attr.data-testid]="id()" rdxAutocompleteList>
                @for (item of items(); track item) {
                    <div [class]="itemClass" [value]="item" rdxAutocompleteItem>{{ item }}</div>
                }
            </div>
        } @else {
            <div [attr.data-testid]="id()" rdxComboboxList>
                @for (item of items(); track item) {
                    <div [class]="itemClass" [value]="item" rdxComboboxItem>{{ item }}</div>
                }
            </div>
        }
    `
})
class PickerOptions {
    readonly autocomplete = input(false);
    readonly id = input.required<string>();
    readonly items = input.required<readonly string[]>();
    protected readonly itemClass = itemClass;
}

@Component({
    selector: 'parity-inner-picker',
    imports: [
        PickerOptions,
        RdxComboboxRoot,
        RdxComboboxInputGroup,
        RdxComboboxInput,
        RdxComboboxTrigger,
        RdxComboboxChips,
        RdxComboboxChip,
        RdxComboboxChipRemove,
        RdxComboboxPortal,
        RdxComboboxPositioner,
        RdxComboboxPopup,
        RdxAutocompleteRoot,
        RdxAutocompleteInputGroup,
        RdxAutocompleteInput,
        RdxAutocompleteTrigger,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup
    ],
    template: `
        @if (autocomplete()) {
            <div
                [(value)]="text"
                [(open)]="open"
                [items]="items"
                (onOpenChange)="requestOpen($event)"
                rdxAutocompleteRoot
            >
                <div class="w-40" rdxAutocompleteInputGroup>
                    <input class="w-20 border" aria-label="Inner input" rdxAutocompleteInput />
                    <button aria-label="Inner toggle" rdxAutocompleteTrigger>Toggle</button>
                </div>
                <ng-template rdxAutocompletePortal>
                    <div data-testid="inner-positioner" rdxAutocompletePositioner>
                        <div [class]="popupClass" rdxAutocompletePopup>
                            <parity-picker-options id="inner-list" [autocomplete]="true" [items]="items" />
                        </div>
                    </div>
                </ng-template>
            </div>
        } @else {
            <div
                [(open)]="open"
                [(value)]="selected"
                [items]="items"
                (onOpenChange)="requestOpen($event)"
                multiple
                rdxComboboxRoot
            >
                <div class="w-40" rdxComboboxInputGroup>
                    <div rdxComboboxChips>
                        @for (item of selected(); track item) {
                            <span [value]="item" rdxComboboxChip>
                                <button [attr.aria-label]="'Remove ' + item" rdxComboboxChipRemove>Remove</button>
                            </span>
                        }
                    </div>
                    <input class="w-20 border" aria-label="Inner input" rdxComboboxInput />
                    <button aria-label="Inner toggle" rdxComboboxTrigger>Toggle</button>
                </div>
                <ng-template rdxComboboxPortal>
                    <div data-testid="inner-positioner" rdxComboboxPositioner>
                        <div [class]="popupClass" rdxComboboxPopup>
                            <parity-picker-options id="inner-list" [items]="items" />
                        </div>
                    </div>
                </ng-template>
            </div>
        }
        <output data-testid="inner-open-requests">{{ openRequests() }}</output>
    `
})
class InnerPicker {
    readonly autocomplete = input(false);
    protected readonly items = ['Inner first', 'Inner second'];
    protected readonly text = signal('');
    protected readonly selected = signal<string[] | null>([]);
    protected readonly open = signal(false);
    protected readonly openRequests = signal(0);
    protected readonly popupClass = popupClass;

    protected requestOpen(change: RdxComboboxOpenChange): void {
        if (!change.open) return;
        this.openRequests.update((count) => count + 1);
        if (this.openRequests() === 1) change.eventDetails.cancel();
    }
}

@Component({
    selector: 'parity-combobox',
    imports: [
        InnerPicker,
        PickerOptions,
        RdxComboboxRoot,
        RdxComboboxInput,
        RdxComboboxPortal,
        RdxComboboxPositioner,
        RdxComboboxPopup,
        RdxComboboxGroup,
        RdxAutocompleteRoot,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteGroup
    ],
    template: `
        @if (outerAutocomplete) {
            <div [open]="true" [items]="options" [filter]="null" defaultValue="Outer choice" rdxAutocompleteRoot>
                <input aria-label="Outer input" rdxAutocompleteInput />
                <ng-template rdxAutocompletePortal>
                    <div rdxAutocompletePositioner>
                        <div [class]="popupClass" data-testid="outer-popup" rdxAutocompletePopup>
                            <parity-picker-options id="outer-list" [autocomplete]="true" [items]="options" />
                            <div rdxAutocompleteGroup>
                                <parity-inner-picker />
                            </div>
                        </div>
                    </div>
                </ng-template>
            </div>
        } @else {
            <div [open]="true" [items]="options" [filter]="null" defaultValue="Outer choice" rdxComboboxRoot>
                <input aria-label="Outer input" rdxComboboxInput />
                <ng-template rdxComboboxPortal>
                    <div rdxComboboxPositioner>
                        <div [class]="popupClass" data-testid="outer-popup" rdxComboboxPopup>
                            <parity-picker-options id="outer-list" [items]="options" />
                            <div rdxComboboxGroup>
                                <parity-inner-picker [autocomplete]="innerAutocomplete" />
                            </div>
                        </div>
                    </div>
                </ng-template>
            </div>
        }
    `
})
export class AngularNestedPicker {
    protected readonly outerAutocomplete = settings === 'nested-combobox-in-autocomplete';
    protected readonly innerAutocomplete = settings === 'nested-autocomplete-in-combobox';
    protected readonly options = ['Outer choice'];
    protected readonly popupClass = popupClass;
}
