# Autocomplete — Grouped

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Pass objects with an `items` array to `[items]`. Render `root.filteredCollection()` to preserve group
labels and metadata while built-in filtering and limits remove empty groups. For indexed navigation
and virtualization, `root.filteredItems()` returns the flat sequence.

Bind `[filteredItems]` when the application or server owns the results. Supplied values or groups
bypass the built-in filter and limit, including when the supplied collection is empty.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
    type RdxAutocompleteCollection,
    type RdxAutocompleteGroupData,
    RdxAutocompleteEmpty,
    RdxAutocompleteGroup,
    RdxAutocompleteGroupLabel,
    RdxAutocompleteInput,
    RdxAutocompleteInputGroup,
    RdxAutocompleteItem,
    RdxAutocompleteList,
    RdxAutocompletePopup,
    RdxAutocompletePortal,
    RdxAutocompletePositioner,
    RdxAutocompleteRoot
} from '@radix-ng/primitives/autocomplete';

interface Group extends RdxAutocompleteGroupData<string> {
    readonly label: string;
    readonly items: readonly string[];
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-grouped',
    imports: [
        RdxAutocompleteRoot,
        RdxAutocompleteInputGroup,
        RdxAutocompleteInput,
        RdxAutocompletePortal,
        RdxAutocompletePositioner,
        RdxAutocompletePopup,
        RdxAutocompleteList,
        RdxAutocompleteItem,
        RdxAutocompleteGroup,
        RdxAutocompleteGroupLabel,
        RdxAutocompleteEmpty
    ],
    template: `
        <div #root="rdxAutocompleteRoot" [(value)]="value" [items]="groups" rdxAutocompleteRoot>
            <label class="demo-label flex flex-col items-start gap-1">
                Select a tag
                <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                    <input class="demo-input h-8 w-full px-2 font-normal" rdxAutocompleteInput placeholder="e.g. fix" />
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
                        aria-label="Tags"
                    >
                        @for (group of resultGroups(root.filteredCollection()); track group.label) {
                            <div class="pb-2 last:pb-0" rdxAutocompleteGroup>
                                <div
                                    class="text-muted-foreground px-2 py-2 text-sm leading-4 select-none"
                                    rdxAutocompleteGroupLabel
                                >
                                    {{ group.label }}
                                </div>
                                @for (item of group.items; track item) {
                                    <div
                                        class="demo-option flex items-center px-2 py-2 leading-4"
                                        [value]="item"
                                        rdxAutocompleteItem
                                    >
                                        {{ item }}
                                    </div>
                                }
                            </div>
                        }
                    </div>
                    <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxAutocompleteEmpty>
                        No tags found.
                    </div>
                </div>
            </div>
        </div>
    `
})
export class AutocompleteGrouped {
    readonly value = signal('');

    protected resultGroups(collection: RdxAutocompleteCollection<string>): readonly Group[] {
        return collection.filter(
            (entry): entry is Group => typeof entry !== 'string' && typeof entry['label'] === 'string'
        );
    }
    readonly groups: readonly Group[] = [
        { label: 'Type', items: ['feature', 'fix', 'bug', 'docs', 'internal', 'mobile'] },
        {
            label: 'Component',
            items: [
                'component: accordion',
                'component: alert dialog',
                'component: autocomplete',
                'component: avatar',
                'component: checkbox',
                'component: checkbox group',
                'component: collapsible',
                'component: combobox',
                'component: context menu',
                'component: dialog',
                'component: field',
                'component: fieldset',
                'component: filterable menu',
                'component: form',
                'component: input',
                'component: menu',
                'component: menubar',
                'component: meter',
                'component: navigation menu',
                'component: number field',
                'component: popover',
                'component: preview card',
                'component: progress',
                'component: radio',
                'component: scroll area',
                'component: select',
                'component: separator',
                'component: slider',
                'component: switch',
                'component: tabs',
                'component: toast',
                'component: toggle',
                'component: toggle group',
                'component: toolbar',
                'component: tooltip'
            ]
        }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
