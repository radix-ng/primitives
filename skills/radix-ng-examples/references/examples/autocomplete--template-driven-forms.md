# Autocomplete — Template-driven forms

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

`[(ngModel)]` binds the input string two-way.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
    RdxAutocompleteEmpty,
    RdxAutocompleteInput,
    RdxAutocompleteInputGroup,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot
} from '@radix-ng/primitives/autocomplete';

/**
 * Template-driven forms: `[(ngModel)]` binds the input string two-way.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-template-forms',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteInputGroup,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteList,
        RdxAutocompleteItem,
        RdxAutocompleteEmpty,
        FormsModule
    ],
    template: `
        <div class="flex flex-col gap-3">
            <div [(ngModel)]="value" rdxAutocompleteRoot>
                <label class="demo-label flex flex-col items-start gap-1">
                    Fruit
                    <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                        <input
                            class="demo-input h-8 w-full px-2 font-normal"
                            rdxAutocompleteInput
                            placeholder="Search a fruit…"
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
                            @for (item of fruits; track item) {
                                <div class="demo-option flex items-center px-2 py-2 leading-4" rdxAutocompleteItem>
                                    {{ item }}
                                </div>
                            }
                        </div>
                        <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxAutocompleteEmpty>
                            No fruit found.
                        </div>
                    </div>
                </div>
            </div>

            <p class="text-muted-foreground text-sm">Value: {{ value() || '—' }}</p>
        </div>
    `
})
export class AutocompleteTemplateForms {
    readonly value = signal('');
    readonly fruits = ['Apple', 'Banana', 'Blueberry', 'Grape', 'Orange'];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
