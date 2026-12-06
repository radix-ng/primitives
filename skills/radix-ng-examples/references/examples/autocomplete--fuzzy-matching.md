# Autocomplete — Fuzzy matching

> One example from the [Autocomplete](../components/autocomplete.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

A custom `filter` receives the item, query and optional text resolver. This example binds
`DocItem[]` to `[items]` and uses `AutocompleteFilter<DocItem>` with `match-sorter` over its
title, description and category. Use the same item type for `[filteredItems]` and callbacks such
as `itemToStringValue = (item: DocItem) => item.title`. Bind `[value]="item"` on each option when
using objects.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
    AutocompleteFilter,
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

import { matchSorter, rankings } from 'match-sorter';

interface DocItem {
    title: string;
    description: string;
    category: string;
}

/** Fuzzy, multi-field ranking with `match-sorter`. The filter receives the item value (object). */
const fuzzyFilter: AutocompleteFilter<DocItem> = (item, query) => {
    if (!query) {
        return true;
    }
    return (
        matchSorter([item], query, {
            keys: [
                'title',
                'description',
                'category',
                { key: 'title', threshold: rankings.CONTAINS },
                { key: 'description', threshold: rankings.WORD_STARTS_WITH }
            ]
        }).length > 0
    );
};

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'autocomplete-fuzzy',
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
        <div #ac="rdxAutocompleteRoot" [(value)]="value" [items]="items" [filter]="fuzzy" rdxAutocompleteRoot>
            <label class="demo-label flex flex-col items-start gap-1">
                Fuzzy search documentation
                <span class="flex w-64 max-w-full" rdxAutocompleteInputGroup>
                    <input
                        class="demo-input h-8 w-full px-2 font-normal"
                        rdxAutocompleteInput
                        placeholder="e.g. React"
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
                    <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxAutocompleteEmpty>
                        No results found for "{{ ac.value() }}".
                    </div>
                    <div
                        class="max-h-[min(28rem,var(--available-height))] scroll-py-1 overflow-y-auto overscroll-contain py-1 in-data-empty:p-0"
                        rdxAutocompleteList
                        aria-label="Documentation"
                    >
                        @for (item of items; track item.title) {
                            <div
                                class="demo-option data-highlighted:bg-muted data-highlighted:text-foreground flex px-2 py-3"
                                [value]="item"
                                [textValue]="item.title"
                                rdxAutocompleteItem
                            >
                                <span class="flex w-full flex-col gap-1">
                                    <span
                                        class="leading-5 font-bold"
                                        [innerHTML]="highlight(item.title, ac.value())"
                                    ></span>
                                    <span
                                        class="text-muted-foreground leading-5"
                                        [innerHTML]="highlight(item.description, ac.value())"
                                    ></span>
                                </span>
                            </div>
                        }
                    </div>
                </div>
            </div>
        </div>
    `
})
export class AutocompleteFuzzy {
    protected readonly fuzzy = fuzzyFilter;
    protected readonly markClass = 'text-match bg-transparent font-bold';

    readonly value = signal('');

    readonly items: DocItem[] = [
        {
            title: 'React Hooks Guide',
            description: 'Learn how to use React Hooks like useState, useEffect, and custom hooks',
            category: 'React'
        },
        {
            title: 'JavaScript Array Methods',
            description: 'Master array methods like map, filter, reduce, and forEach in JavaScript',
            category: 'JavaScript'
        },
        {
            title: 'CSS Flexbox Layout',
            description: 'Complete guide to CSS Flexbox for responsive web design',
            category: 'CSS'
        },
        {
            title: 'TypeScript Interfaces',
            description: 'Understanding TypeScript interfaces and type definitions',
            category: 'TypeScript'
        },
        {
            title: 'React Performance Optimization',
            description: 'Tips and techniques for optimizing React application performance',
            category: 'React'
        },
        {
            title: 'HTML Semantic Elements',
            description: 'Using semantic HTML elements for better accessibility and SEO',
            category: 'HTML'
        },
        {
            title: 'Node.js Express Server',
            description: 'Building RESTful APIs with Node.js and Express framework',
            category: 'Node.js'
        },
        {
            title: 'Vue Composition API',
            description: 'Modern Vue.js development using the Composition API',
            category: 'Vue.js'
        },
        {
            title: 'Angular Components',
            description: 'Creating reusable Angular components with TypeScript',
            category: 'Angular'
        },
        {
            title: 'Python Django Framework',
            description: 'Web development with Python Django framework',
            category: 'Python'
        },
        {
            title: 'CSS Grid Layout',
            description: 'Advanced CSS Grid techniques for complex layouts',
            category: 'CSS'
        },
        {
            title: 'React Testing Library',
            description: 'Testing React components with React Testing Library',
            category: 'React'
        },
        {
            title: 'MongoDB Queries',
            description: 'Advanced MongoDB queries and aggregation pipelines',
            category: 'Database'
        },
        {
            title: 'Webpack Configuration',
            description: 'Optimizing webpack configuration for production builds',
            category: 'Build Tools'
        },
        {
            title: 'SASS/SCSS Guide',
            description: 'Writing maintainable CSS with SASS and SCSS',
            category: 'CSS'
        }
    ];

    /**
     * Wraps the query matches in `text` with `<mark>`, returning an HTML string. Built with `join('')`
     * (no template whitespace between segments) and bound via `[innerHTML]` so adjacent matched/unmatched
     * runs render contiguously — a `<mark>` interpolated in the template would gain stray spaces around it.
     * Segments are HTML-escaped; `<mark class>` survives Angular's default sanitizer, so no bypass is needed.
     */
    highlight(text: string, query: string): string {
        const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const trimmed = query.trim();
        if (!trimmed) {
            return esc(text);
        }
        const escaped = trimmed.slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escaped})`, 'gi');
        const lower = trimmed.toLowerCase();
        return text
            .split(regex)
            .filter((part) => part !== '')
            .map((part) =>
                part.toLowerCase() === lower ? `<mark class="${this.markClass}">${esc(part)}</mark>` : esc(part)
            )
            .join('');
    }
}
```

When migrating an object suggestion, keep `value = signal('')` or a string form control. Read
the object from `AutocompleteItemHighlightedDetails<DocItem>.value`, which is `null` when the
highlight clears. `onValueChange` carries the edited or selected text.

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `match-sorter`, `@tanstack/angular-virtual` when an example imports them.
