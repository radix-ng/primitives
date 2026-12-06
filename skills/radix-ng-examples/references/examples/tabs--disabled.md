# Tabs — Disabled

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

A disabled tab remains reachable by composite keyboard navigation, but it cannot be activated.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

@Component({
    host: { class: 'contents' },
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'rdx-tabs-disabled-example',
    imports: [RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab],
    template: `
        <div class="w-80 max-w-full" rdxTabsRoot defaultValue="account">
            <div class="demo-tabs-list flex gap-1" rdxTabsList>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="account">Account</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="password" disabled>Password</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="team">Team</button>
                <span class="demo-tabs-indicator" rdxTabsIndicator></span>
            </div>
            <div class="demo-tabs-viewport min-h-32">
                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="account"
                >
                    The Password tab is disabled. Arrow keys can focus it, but it cannot be activated.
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
export class TabsDisabledStory {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
