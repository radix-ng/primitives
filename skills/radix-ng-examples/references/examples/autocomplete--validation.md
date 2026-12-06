# Autocomplete — Validation

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Bind the control's validity to `[invalid]` so the input reflects `data-invalid` / `aria-invalid`; the
error message and submit guard follow the standard reactive-forms pattern.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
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
 * Reactive forms with validation. The form value **is** the input string; its validity is bound to the
 * autocomplete `[invalid]` input, so the input reflects `data-invalid` / `aria-invalid` and the control
 * shows a destructive ring once touched. The error message and submit guard follow the standard pattern.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-validation',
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
        ReactiveFormsModule
    ],
    template: `
        <form class="flex flex-col gap-3" (ngSubmit)="onSubmit()">
            <div [formControl]="fruit" [invalid]="showError()" rdxAutocompleteRoot>
                <label class="demo-label flex flex-col items-start gap-1">
                    Fruit
                    <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                        <input
                            class="demo-input h-8 w-full px-2 font-normal"
                            [class]="showError() ? 'border-destructive focus:outline-destructive' : ''"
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

            @if (showError()) {
                <p class="text-destructive text-sm">Please enter a fruit.</p>
            }

            <button class="demo-button demo-button-primary h-9 self-start px-4" type="submit">Submit</button>

            @if (submitted()) {
                <p class="text-muted-foreground text-sm">Submitted ✓</p>
            }
        </form>
    `
})
export class AutocompleteValidation {
    readonly fruit = new FormControl('', { validators: Validators.required });
    readonly fruits = ['Apple', 'Banana', 'Blueberry', 'Grape', 'Orange'];
    readonly submitted = signal(false);

    protected showError(): boolean {
        return this.fruit.invalid && this.fruit.touched;
    }

    onSubmit(): void {
        if (this.fruit.invalid) {
            this.fruit.markAsTouched();
            this.submitted.set(false);
            return;
        }
        this.submitted.set(true);
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
