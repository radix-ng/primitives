# Tabs — Unmount with `@keyframes`

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

With `*rdxTabsPanelPresence`, the shared render lifetime observes the Panel and explicit
`rdxPresenceTarget` descendants before destroying the whole view. Import `RdxPresenceTarget` for an
animated inner element. Mark the panel as a `group` so the
inner element can react to the parent's `data-ending-style` and run the exit keyframes. The panel
stays visible and inert until removal. Its ID belongs to the structural instance and stays stable
when the native Panel is recreated.

**Migration:** move the former inner `*rdxTabsPanelPresence` onto the Panel host, move its `value`
into the structural expression and move structural `keepMounted` into the microsyntax above.
The former argument-free inner presence syntax is no longer supported.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxPresenceTarget } from '@radix-ng/primitives/presence';
import {
    RdxTabsIndicator,
    RdxTabsList,
    RdxTabsPanel,
    RdxTabsPanelPresence,
    RdxTabsRoot,
    RdxTabsTab
} from '@radix-ng/primitives/tabs';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'tabs-keyframes-example',
    imports: [
        RdxTabsRoot,
        RdxTabsList,
        RdxTabsIndicator,
        RdxTabsTab,
        RdxTabsPanel,
        RdxTabsPanelPresence,
        RdxPresenceTarget
    ],
    // The complete panel view is mounted only while its tab is active.
    // On enter the inner element plays `tabs-panel-in`; when the tab is left, the parent panel gets
    // `data-ending-style`, so the inner element runs the exit keyframes while the panel remains
    // visible and inert. Explicit targets share the Panel's render lifetime.
    template: `
        <div class="w-80 max-w-full" rdxTabsRoot defaultValue="account">
            <div class="demo-tabs-list flex gap-1" rdxTabsList>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="account">Account</button>
                <button class="demo-tabs-tab h-[33px] px-2" rdxTabsTab value="password">Password</button>
                <span class="demo-tabs-indicator" rdxTabsIndicator></span>
            </div>
            <div class="demo-tabs-viewport min-h-32 overflow-hidden">
                <div
                    class="demo-tabs-panel group col-start-1 row-start-1 p-4"
                    *rdxTabsPanelPresence="'account'"
                    rdxTabsPanel
                >
                    <div
                        class="motion-safe:animate-tabs-panel-in motion-safe:group-data-ending-style:animate-tabs-panel-out"
                        rdxPresenceTarget
                    >
                        Make changes to your account here. Click save when you're done.
                    </div>
                </div>
                <div
                    class="demo-tabs-panel group col-start-1 row-start-1 p-4"
                    *rdxTabsPanelPresence="'password'"
                    rdxTabsPanel
                >
                    <div
                        class="motion-safe:animate-tabs-panel-in motion-safe:group-data-ending-style:animate-tabs-panel-out"
                        rdxPresenceTarget
                    >
                        Change your password here. After saving, you'll be logged out.
                    </div>
                </div>
            </div>
        </div>
    `
})
export class TabsKeyframesExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
