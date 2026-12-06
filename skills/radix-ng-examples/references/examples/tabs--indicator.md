# Tabs — Indicator

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

`RdxTabsIndicator` exposes the active tab's geometry as CSS variables, so a single element can animate to
follow the selected tab.

Its host has `role="presentation"` and stays mounted but hidden when no selected tab has a nonzero
size. It updates when the List or any tab resizes, including when a label changes.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'tabs-indicator-example',
    imports: [RdxTabsRoot, RdxTabsList, RdxTabsTab, RdxTabsPanel, RdxTabsIndicator],
    template: `
        <div class="w-80 max-w-full" rdxTabsRoot defaultValue="overview">
            <div class="border-foreground relative flex gap-1 border-b" rdxTabsList>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="overview">Overview</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="activity">Activity</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="settings">Settings</button>
                <span
                    class="bg-primary absolute bottom-0 left-0 h-0.5 w-(--active-tab-width) translate-x-(--active-tab-left) motion-safe:transition-[translate,width] motion-safe:duration-150 motion-safe:ease-in-out"
                    rdxTabsIndicator
                ></span>
            </div>
            <div class="demo-tabs-viewport min-h-32 border-t-0">
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="overview"
                >
                    A high-level summary of your workspace and recent highlights.
                </div>
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="activity"
                >
                    Everything that happened recently, in reverse chronological order.
                </div>
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="settings"
                >
                    Configure preferences, members, and integrations for this workspace.
                </div>
            </div>
        </div>
    `
})
export class TabsIndicatorExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
