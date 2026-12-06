# Autocomplete — Localization

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Set `locale` to make the default `contains` filter compare strings with that locale's collation rules.
Under Turkish, the lowercase query `i` matches the dotted `İ` but not the dotless `I`; changing `locale`
re-filters the list immediately.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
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

/** Turkish cities that differ by the dotted/dotless `i`, so the collator's locale is observable. */
const CITIES = ['Ankara', 'Bursa', 'Isparta', 'Iğdır', 'İstanbul', 'İzmir', 'Mersin', 'Trabzon'];

/**
 * The default `contains` filter is locale-aware. Type `i` and switch the locale: under Turkish, the
 * lowercase `i` matches the dotted `İ` (İstanbul, İzmir) but not the dotless `I` (Isparta, Iğdır);
 * under English it matches both. Switching re-filters live because the collator is rebuilt reactively.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-locale',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteInputGroup,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteList,
        RdxAutocompleteItem,
        RdxAutocompleteEmpty
    ],
    template: `
        <div class="flex w-80 flex-col gap-3">
            <div class="flex items-center gap-2">
                <span class="text-muted-foreground text-sm">Locale</span>
                <div class="border-border inline-flex divide-x border">
                    @for (loc of locales; track loc.value) {
                        <button
                            class="demo-button demo-button-ghost aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:focus-visible:outline-primary-foreground aria-pressed:hover:bg-primary h-8 px-2.5"
                            [attr.aria-pressed]="locale() === loc.value"
                            (click)="locale.set(loc.value)"
                            type="button"
                        >
                            {{ loc.label }}
                        </button>
                    }
                </div>
            </div>

            <div [(value)]="value" [locale]="locale()" rdxAutocompleteRoot>
                <label class="demo-label flex flex-col items-start gap-1">
                    City
                    <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                        <input
                            class="demo-input h-8 w-full px-2 font-normal"
                            rdxAutocompleteInput
                            placeholder="Type i…"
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
                            aria-label="Cities"
                        >
                            @for (city of cities; track city) {
                                <div class="demo-option flex items-center px-2 py-2 leading-4" rdxAutocompleteItem>
                                    {{ city }}
                                </div>
                            }
                        </div>
                        <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxAutocompleteEmpty>
                            No cities found.
                        </div>
                    </div>
                </div>
            </div>

            <p class="text-muted-foreground text-xs leading-5">
                Under Turkish, typing “i” keeps the dotted-İ cities (İzmir, İstanbul) and drops the dotless-I ones
                (Isparta, Iğdır). Switch to English to match both.
            </p>
        </div>
    `
})
export class AutocompleteLocale {
    readonly value = signal('');
    readonly cities = CITIES;
    readonly locale = signal<Intl.LocalesArgument>('tr');
    readonly locales = [
        { value: 'tr' as Intl.LocalesArgument, label: 'Turkish (tr)' },
        { value: 'en' as Intl.LocalesArgument, label: 'English (en)' }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
