# Collapsible — Keep mounted

> One example from the [Collapsible](../components/collapsible.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

With `keepMounted`, the closed panel stays in the DOM and receives `hidden` after the close
transition. During enter and exit, `data-starting-style` / `data-ending-style` can drive CSS motion.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideChevronRight } from '@lucide/angular';
import {
    RdxCollapsiblePanelDirective,
    RdxCollapsiblePanelPresenceDirective,
    RdxCollapsibleRootDirective,
    RdxCollapsibleTriggerDirective
} from '@radix-ng/primitives/collapsible';

@Component({
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'collapsible-keep-mounted-example',
    imports: [
        RdxCollapsibleRootDirective,
        RdxCollapsibleTriggerDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective,
        LucideChevronRight
    ],
    template: `
        <div class="text-foreground min-h-40 w-64 max-w-full text-sm" rdxCollapsibleRoot>
            <p class="text-muted-foreground mb-2">&#64;peduarte starred 3 repositories</p>
            <button
                class="demo-button demo-button-outline group h-8 w-full justify-between ps-3 pe-2 leading-none"
                type="button"
                rdxCollapsibleTrigger
            >
                More starred repositories
                <svg
                    class="shrink-0 group-data-panel-open:rotate-90 motion-safe:transition-transform motion-safe:duration-100 rtl:rotate-180 rtl:group-data-panel-open:rotate-90"
                    lucideChevronRight
                    size="16"
                    aria-hidden="true"
                ></svg>
            </button>
            <p class="px-3 py-2">&#64;radix-ui/primitives</p>

            <div
                class="grid grid-rows-[1fr] data-ending-style:grid-rows-[0fr] data-starting-style:grid-rows-[0fr] motion-safe:transition-[grid-template-rows] motion-safe:duration-300 motion-safe:ease-out"
                *rdxCollapsiblePanelPresence="{ keepMounted: true }"
                rdxCollapsiblePanel
            >
                <div class="overflow-hidden">
                    <ul class="flex flex-col gap-2 px-3 pb-2">
                        <li>&#64;radix-ui/colors</li>
                        <li>&#64;stitches/react</li>
                    </ul>
                </div>
            </div>
        </div>
    `
})
export class CollapsibleKeepMountedExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` for the icons.
