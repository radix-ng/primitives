# Scroll Area — Gradient scroll fade

> One example from the [Scroll Area](../components/scroll-area.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Feed the viewport's `--scroll-area-overflow-y-start` / `--scroll-area-overflow-y-end` variables (the
pixel distance to each edge) into a `mask-image` gradient. Each fade disappears as you reach the
matching edge.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxScrollAreaContent,
    RdxScrollAreaRoot,
    RdxScrollAreaScrollbar,
    RdxScrollAreaThumb,
    RdxScrollAreaViewport
} from '@radix-ng/primitives/scroll-area';

/**
 * Fades the content near the scroll edges by feeding the viewport's
 * `--scroll-area-overflow-y-start` / `--scroll-area-overflow-y-end` CSS variables
 * (the distance in px to each edge) into a `mask-image` gradient. The fade
 * disappears once you reach an edge because the matching variable becomes `0px`.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'scroll-area-gradient-example',
    imports: [
        RdxScrollAreaRoot,
        RdxScrollAreaViewport,
        RdxScrollAreaContent,
        RdxScrollAreaScrollbar,
        RdxScrollAreaThumb
    ],
    template: `
        <div
            class="bg-muted has-focus-visible:outline-ring h-48 w-96 max-w-[calc(100vw-4rem)] has-focus-visible:outline-2"
            rdxScrollAreaRoot
        >
            <div
                class="bg-muted h-full [mask-image:linear-gradient(to_bottom,transparent,black_min(40px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%_-_min(40px,var(--scroll-area-overflow-y-end,0px))),transparent)] mask-no-repeat outline-none"
                rdxScrollAreaViewport
            >
                <div
                    class="text-foreground flex flex-col gap-4 py-2 ps-3 pe-5 text-sm leading-[1.375rem]"
                    rdxScrollAreaContent
                >
                    @for (paragraph of paragraphs; track $index) {
                        <p>{{ paragraph }}</p>
                    }
                </div>
            </div>

            <div
                class="pointer-events-none m-px flex w-4 bg-black/8 opacity-0 data-hovering:pointer-events-auto data-hovering:opacity-100 data-scrolling:pointer-events-auto data-scrolling:opacity-100 data-scrolling:duration-0 motion-safe:transition-opacity dark:bg-white/12"
                rdxScrollAreaScrollbar
                orientation="vertical"
            >
                <div class="bg-foreground w-full" rdxScrollAreaThumb></div>
            </div>
        </div>
    `
})
export class ScrollAreaGradientExample {
    readonly paragraphs = [
        'Scroll areas keep the native scroll behavior — momentum, keyboard, and accessibility — while letting you style a custom scrollbar.',
        'The viewport exposes the distance to each edge as a CSS variable, so effects like this gradient fade react to the exact scroll position.',
        'Because the variables report pixels-from-edge, the top fade vanishes when you reach the top and the bottom fade vanishes at the very end.',
        'The scrollbar and thumb are headless: every visual decision here is a Tailwind utility, driven only by the data attributes and CSS variables.',
        'Try scrolling to the middle — both gradients are visible. Scroll to either end and watch the corresponding fade disappear.',
        'Everything you see is composed from Root, Viewport, Content, Scrollbar, and Thumb. No styles ship inside the primitive itself.'
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
