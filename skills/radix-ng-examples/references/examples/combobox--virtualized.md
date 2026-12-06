# Combobox — Virtualized

> One example from the [Combobox](../components/combobox.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Render very large lists efficiently by virtualizing externally. Set `virtualized` and pass the full
`[items]` to the root; it owns filtering and navigation by index and exposes the matching subset as
`filteredItems()` for a virtualization library. Give each rendered `RdxComboboxItem` its `[index]`, and
on `onItemHighlighted` call the virtualizer's `scrollToIndex(index)` so the highlighted row mounts
before `aria-activedescendant` references it. Provide `itemToStringLabel` when items are objects (it
supplies both the filter text and the selection label). Disabled items outside the rendered window are
not skipped by keyboard navigation.

Virtualizing the list requires a virtualization library. Radix NG does **not** depend on or ship one —
install it in your app. The example below uses
[`@tanstack/angular-virtual`](https://tanstack.com/virtual/latest/docs/framework/angular/angular-virtual):

```bash
npm install @tanstack/angular-virtual
```

Then drive a scroll container with `injectVirtualizer`, render only `getVirtualItems()`, and bind each
row's `[index]` to the virtual item's index — exactly as in the example's "Show code".

```typescript
import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { LucideCheck, LucideChevronDown } from '@lucide/angular';
import {
    ComboboxItemHighlightedDetails,
    RdxComboboxEmpty,
    RdxComboboxInput,
    RdxComboboxItem,
    RdxComboboxItemIndicator,
    RdxComboboxList,
    RdxComboboxPopup,
    RdxComboboxPortal,
    RdxComboboxPositioner,
    RdxComboboxRoot,
    RdxComboboxTrigger
} from '@radix-ng/primitives/combobox';
import { injectId } from '@radix-ng/primitives/core';
import { injectVirtualizer } from '@tanstack/angular-virtual';

/**
 * Externally virtualized list of 10,000 items. The combobox owns filtering and index navigation
 * (`virtualized` + `[items]`); `@tanstack/angular-virtual` renders only the visible window. On each
 * keyboard/programmatic highlight change the demo scrolls the target index into view so the
 * highlighted row mounts before `aria-activedescendant` references it.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'combobox-virtualized-example',
    imports: [
        RdxComboboxRoot,
        RdxComboboxInput,
        RdxComboboxTrigger,
        RdxComboboxPortal,
        RdxComboboxPositioner,
        RdxComboboxPopup,
        RdxComboboxList,
        RdxComboboxItem,
        RdxComboboxItemIndicator,
        RdxComboboxEmpty,
        LucideCheck,
        LucideChevronDown
    ],
    template: `
        <div
            class="text-foreground flex flex-col items-start gap-1"
            #cmb="rdxComboboxRoot"
            [(value)]="value"
            [items]="items"
            (onItemHighlighted)="onHighlight($event)"
            virtualized
            rdxComboboxRoot
        >
            <label class="text-sm font-bold" [htmlFor]="inputId">Item</label>
            <div
                class="border-foreground bg-background focus-within:outline-ring relative flex h-8 w-56 max-w-full items-center border focus-within:outline-2 focus-within:-outline-offset-1"
            >
                <input
                    class="h-full w-full ps-2 pe-8 text-sm outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400 any-pointer-coarse:text-base"
                    [id]="inputId"
                    rdxComboboxInput
                    placeholder="Search 10,000 items…"
                />
                <button
                    class="demo-button demo-button-ghost absolute end-0 top-0 h-full w-6"
                    rdxComboboxTrigger
                    aria-label="Open"
                >
                    <svg lucideChevronDown size="16"></svg>
                </button>
            </div>

            <div class="z-50 data-closed:pointer-events-none" *rdxComboboxPortal [sideOffset]="4" rdxComboboxPositioner>
                <div class="demo-popup demo-popup-motion w-(--anchor-width) max-w-(--available-width)" rdxComboboxPopup>
                    <div
                        class="max-h-[min(22.5rem,var(--available-height,22.5rem))] overflow-y-auto overscroll-contain"
                        #scroll
                        rdxComboboxList
                        aria-label="Items"
                    >
                        @if (cmb.filteredItems().length) {
                            <div class="relative w-full" [style.height.px]="virtualizer.getTotalSize()">
                                @for (row of virtualizer.getVirtualItems(); track row.key) {
                                    <div
                                        class="demo-option absolute inset-x-0 top-0 flex items-center px-2 py-2 ps-8 leading-4"
                                        [value]="cmb.filteredItems()[row.index]"
                                        [index]="row.index"
                                        [style.height.px]="row.size"
                                        [style.transform]="'translateY(' + row.start + 'px)'"
                                        rdxComboboxItem
                                    >
                                        <span
                                            class="absolute start-2 flex size-3.5 items-center justify-center"
                                            rdxComboboxItemIndicator
                                        >
                                            <svg lucideCheck size="14"></svg>
                                        </span>
                                        {{ cmb.filteredItems()[row.index] }}
                                    </div>
                                }
                            </div>
                        }
                    </div>
                    <div class="text-muted-foreground px-2 text-sm leading-4 data-empty:py-4" rdxComboboxEmpty>
                        No items found.
                    </div>
                </div>
            </div>
        </div>
    `
})
export class ComboboxVirtualizedExample {
    protected readonly inputId = injectId('combobox-item-');

    readonly value = signal<string | null>(null);

    /** 10,000 string items — labels double as filter text, so no `itemToStringLabel` is needed here. */
    protected readonly items = Array.from(
        { length: 10000 },
        (_, index) => `Item ${String(index + 1).padStart(5, '0')}`
    );

    private readonly root = viewChild(RdxComboboxRoot);
    private readonly scrollEl = viewChild<ElementRef<HTMLDivElement>>('scroll');

    protected readonly virtualizer = injectVirtualizer(() => ({
        count: this.root()?.filteredItems().length ?? 0,
        estimateSize: () => 32,
        paddingStart: 4,
        paddingEnd: 4,
        scrollPaddingStart: 4,
        scrollPaddingEnd: 4,
        overscan: 12,
        getItemKey: (index: number) => index,
        scrollElement: this.scrollEl()
    }));

    /**
     * Keep the highlighted index in view. Pointer hover never scrolls; keyboard navigation and
     * programmatic highlights (`reason: 'none'`) scroll the (possibly unmounted) row into view with
     * minimal movement so its element mounts before `aria-activedescendant` points at it.
     */
    onHighlight(details: ComboboxItemHighlightedDetails): void {
        if (details.index < 0 || details.reason === 'pointer') {
            return;
        }
        queueMicrotask(() => this.virtualizer.scrollToIndex(details.index, { align: 'auto' }));
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular`, `@tanstack/angular-virtual` when an example imports them.
