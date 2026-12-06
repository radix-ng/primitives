# Tabs — Vertical

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Set `orientation="vertical"` on the root to lay the tabs out vertically and switch arrow-key navigation
to `ArrowUp` / `ArrowDown`.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

@Component({
    host: { class: 'contents' },
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'rdx-tabs-vertical-example',
    imports: [RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab],
    template: `
        <div class="flex w-80 max-w-full" rdxTabsRoot defaultValue="account" orientation="vertical">
            <div class="relative z-1 -me-px flex w-24 shrink-0 flex-col gap-1" rdxTabsList>
                <button
                    class="demo-tabs-tab data-active:border-foreground data-active:border-e-background data-active:bg-background h-8 justify-start border border-transparent px-2"
                    rdxTabsTab
                    value="account"
                >
                    Account
                </button>
                <button
                    class="demo-tabs-tab data-active:border-foreground data-active:border-e-background data-active:bg-background h-8 justify-start border border-transparent px-2"
                    rdxTabsTab
                    value="password"
                >
                    Password
                </button>
                <button
                    class="demo-tabs-tab data-active:border-foreground data-active:border-e-background data-active:bg-background h-8 justify-start border border-transparent px-2"
                    rdxTabsTab
                    value="team"
                >
                    Team
                </button>
            </div>
            <div class="demo-tabs-viewport min-h-32 min-w-0 flex-1">
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="account"
                >
                    Make changes to your account here. Click save when you're done.
                </div>
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="password"
                >
                    Change your password here. After saving, you'll be logged out.
                </div>
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="team"
                >
                    Invite teammates and manage their roles.
                </div>
            </div>
        </div>
    `
})
export class TabsVerticalStory {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
