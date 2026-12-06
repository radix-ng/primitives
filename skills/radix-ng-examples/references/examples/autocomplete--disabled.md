# Autocomplete — Disabled

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
    RdxAutocompleteInput,
    RdxAutocompleteInputGroup,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot
} from '@radix-ng/primitives/autocomplete';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-disabled',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteInputGroup,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteList,
        RdxAutocompleteItem
    ],
    template: `
        <div [(value)]="value" disabled rdxAutocompleteRoot>
            <label class="demo-label flex flex-col items-start gap-1">
                Fruit
                <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                    <input
                        class="demo-input h-8 w-full px-2 font-normal disabled:opacity-50"
                        rdxAutocompleteInput
                        placeholder="Disabled"
                    />
                </span>
            </label>

            <div
                class="z-50 data-closed:pointer-events-none"
                *rdxAutocompletePortal
                [sideOffset]="4"
                rdxAutocompletePositioner
            >
                <div class="demo-popup w-(--anchor-width) max-w-(--available-width)" rdxAutocompletePopup>
                    <div
                        class="max-h-[min(22.5rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain py-1 in-data-empty:p-0"
                        rdxAutocompleteList
                        aria-label="Fruits"
                    >
                        @for (fruit of fruits; track fruit) {
                            <div class="demo-option flex items-center px-2 py-2 leading-4" rdxAutocompleteItem>
                                {{ fruit }}
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    `
})
export class AutocompleteDisabled {
    readonly value = signal('Apple');
    readonly fruits = ['Apple', 'Banana', 'Grape'];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
