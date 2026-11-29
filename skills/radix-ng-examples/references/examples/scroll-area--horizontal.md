# Scroll Area — Horizontal

> One example from the [Scroll Area](../components/scroll-area.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.2` — if the installed version differs, verify the API against the installed package.

A horizontal scrollbar for a row of items that overflows on the x-axis.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxScrollAreaContent,
    RdxScrollAreaRoot,
    RdxScrollAreaScrollbar,
    RdxScrollAreaThumb,
    RdxScrollAreaViewport
} from '@radix-ng/primitives/scroll-area';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'scroll-area-horizontal-example',
    imports: [
        RdxScrollAreaRoot,
        RdxScrollAreaViewport,
        RdxScrollAreaContent,
        RdxScrollAreaScrollbar,
        RdxScrollAreaThumb
    ],
    template: `
        <div class="bg-background w-80 max-w-[calc(100vw-4rem)]" rdxScrollAreaRoot>
            <div
                class="border-border focus-visible:outline-ring w-full border focus-visible:outline-2 focus-visible:-outline-offset-1"
                rdxScrollAreaViewport
                tabindex="0"
                role="region"
                aria-label="Scrollable items"
            >
                <div class="ps-3 pe-3 pt-3 pb-6" rdxScrollAreaContent>
                    <ul class="flex w-max list-none gap-3">
                        @for (item of items; track item) {
                            <li
                                class="text-muted-foreground flex size-25 shrink-0 items-center justify-center bg-neutral-200 text-sm font-bold dark:bg-neutral-800"
                            >
                                {{ item }}
                            </li>
                        }
                    </ul>
                </div>
            </div>

            <div
                class="pointer-events-none m-px flex h-4 bg-black/12 opacity-0 data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 motion-safe:transition-opacity dark:bg-white/12"
                rdxScrollAreaScrollbar
                orientation="horizontal"
            >
                <div class="bg-foreground h-full" rdxScrollAreaThumb></div>
            </div>
        </div>
    `
})
export class ScrollAreaHorizontalExample {
    protected readonly items = Array.from({ length: 16 }, (_, index) => index + 1);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
