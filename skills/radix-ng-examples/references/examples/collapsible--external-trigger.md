# Collapsible — External trigger

> One example from the [Collapsible](../components/collapsible.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

The button sits outside the collapsible root. It updates the same signal that supplies the `open`
input and its own `aria-expanded` state.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideChevronRight } from '@lucide/angular';
import {
    RdxCollapsiblePanelDirective,
    RdxCollapsiblePanelPresenceDirective,
    RdxCollapsibleRootDirective
} from '@radix-ng/primitives/collapsible';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'rdx-collapsible-external-triggering',
    imports: [
        RdxCollapsibleRootDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective,
        LucideChevronRight
    ],
    template: `
        <div class="text-foreground min-h-40 w-64 max-w-full text-sm">
            <p class="text-muted-foreground mb-2">&#64;peduarte starred 3 repositories</p>
            <button
                class="demo-button demo-button-outline group h-8 w-full justify-between ps-3 pe-2 leading-none"
                [attr.aria-expanded]="open()"
                [attr.aria-controls]="collapsible.resolvedPanelId()"
                (click)="open.set(!open())"
                type="button"
            >
                More starred repositories
                <svg
                    class="shrink-0 group-aria-expanded:rotate-90 motion-safe:transition-transform motion-safe:duration-100 rtl:rotate-180 rtl:group-aria-expanded:rotate-90"
                    lucideChevronRight
                    size="16"
                    aria-hidden="true"
                ></svg>
            </button>

            <div #collapsible="rdxCollapsibleRoot" [open]="open()" rdxCollapsibleRoot>
                <p class="px-3 py-2">&#64;radix-ui/primitives</p>
                <div
                    class="h-(--collapsible-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-150"
                    *rdxCollapsiblePanelPresence="{ keepMounted: true }"
                    rdxCollapsiblePanel
                >
                    <ul class="flex flex-col gap-2 px-3 pb-2">
                        <li>&#64;radix-ui/colors</li>
                        <li>&#64;stitches/react</li>
                    </ul>
                </div>
            </div>
        </div>
    `
})
export class RdxCollapsibleExternalTriggeringComponent {
    open = signal(true);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` for the icons.
