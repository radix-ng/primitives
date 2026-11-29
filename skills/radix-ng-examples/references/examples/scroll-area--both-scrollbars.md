# Scroll Area — Both scrollbars

> One example from the [Scroll Area](../components/scroll-area.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.2` — if the installed version differs, verify the API against the installed package.

When content overflows on both axes, render two `Scrollbar` parts and a `Corner` to fill the gap where
they meet.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxScrollAreaContent,
    RdxScrollAreaCorner,
    RdxScrollAreaRoot,
    RdxScrollAreaScrollbar,
    RdxScrollAreaThumb,
    RdxScrollAreaViewport
} from '@radix-ng/primitives/scroll-area';

/**
 * A scroll area that overflows on both axes. The `Corner` part fills the gap where
 * the vertical and horizontal scrollbars meet.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'scroll-area-both-example',
    imports: [
        RdxScrollAreaRoot,
        RdxScrollAreaViewport,
        RdxScrollAreaContent,
        RdxScrollAreaScrollbar,
        RdxScrollAreaThumb,
        RdxScrollAreaCorner
    ],
    template: `
        <div class="bg-background size-80 max-w-[calc(100vw-4rem)]" rdxScrollAreaRoot>
            <div
                class="border-border focus-visible:outline-ring h-full border focus-visible:outline-2 focus-visible:-outline-offset-1"
                rdxScrollAreaViewport
            >
                <div class="ps-3 pe-6 pt-3 pb-6" rdxScrollAreaContent>
                    <ul class="grid w-max list-none grid-cols-[repeat(10,6.25rem)] gap-3">
                        @for (item of items; track item) {
                            <li
                                class="text-muted-foreground flex size-25 items-center justify-center bg-neutral-200 text-sm font-bold dark:bg-neutral-800"
                            >
                                {{ item }}
                            </li>
                        }
                    </ul>
                </div>
            </div>

            <div
                class="pointer-events-none m-px flex w-4 bg-black/12 opacity-0 data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 motion-safe:transition-opacity dark:bg-white/12"
                rdxScrollAreaScrollbar
                orientation="vertical"
            >
                <div class="bg-foreground w-full" rdxScrollAreaThumb></div>
            </div>

            <div
                class="pointer-events-none m-px flex h-4 bg-black/12 opacity-0 data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 motion-safe:transition-opacity dark:bg-white/12"
                rdxScrollAreaScrollbar
                orientation="horizontal"
            >
                <div class="bg-foreground h-full" rdxScrollAreaThumb></div>
            </div>

            <div rdxScrollAreaCorner></div>
        </div>
    `
})
export class ScrollAreaBothExample {
    protected readonly items = Array.from({ length: 100 }, (_, index) => index + 1);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
