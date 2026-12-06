# Tabs — Projected through a wrapper

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Tabs can be projected into a list owned by a wrapper component's view. The wrapper composes
`RdxTabsRoot` onto its host and keeps `RdxTabsList` in its template; projected tabs still participate
in roving focus and implicit selection.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

@Component({
    selector: 'tabs-projected-wrapper',
    hostDirectives: [RdxTabsRoot],
    imports: [RdxTabsList, RdxTabsIndicator],
    template: `
        <div class="demo-tabs-list flex gap-1" rdxTabsList>
            <ng-content select="[rdxTabsTab]" />
            <span class="demo-tabs-indicator" rdxTabsIndicator></span>
        </div>
        <div class="demo-tabs-viewport min-h-32"><ng-content /></div>
    `
})
class TabsProjectedWrapper {}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'tabs-projected-wrapper-example',
    imports: [TabsProjectedWrapper, RdxTabsTab, RdxTabsPanel],
    template: `
        <div class="flex flex-col gap-3">
            <p class="text-muted-foreground text-sm">Focus a tab, then use Arrow, Home, and End keys.</p>
            <tabs-projected-wrapper class="block w-80 max-w-full">
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="account">Account</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="password">Password</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="team">Team</button>

                <div
                    class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                    rdxTabsPanel
                    value="account"
                >
                    Make changes to your account here. The first projected tab was selected implicitly.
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
            </tabs-projected-wrapper>
        </div>
    `
})
export class TabsProjectedWrapperExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
