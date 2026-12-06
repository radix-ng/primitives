# Tabs — Animated panels

> One example from the [Tabs](../components/tabs.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Panels stay mounted and can fade and slide using `data-starting-style` and `data-ending-style`.
Use `data-activation-direction` to slide the incoming panel from the selected tab's side
and send the outgoing panel the opposite way. Inactive panels become inert immediately, and
`data-hidden` is applied after the exit settles. The example disables motion when reduced motion
is requested.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

@Component({
    host: { class: 'contents' },
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'tabs-animated-example',
    imports: [RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab],
    template: `
        <div class="w-80 max-w-full" rdxTabsRoot defaultValue="overview">
            <div class="demo-tabs-list flex gap-1" rdxTabsList>
                @for (section of sections; track section.value) {
                    <button class="demo-tabs-tab h-[33px] px-2" [value]="section.value" rdxTabsTab>
                        {{ section.label }}
                    </button>
                }
                <span class="demo-tabs-indicator" rdxTabsIndicator></span>
            </div>
            <div class="demo-tabs-viewport min-h-32 overflow-hidden">
                @for (section of sections; track section.value) {
                    <div
                        class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--tabs-panel-fade-duration),translate_var(--tabs-panel-slide-duration)_var(--ease-tabs-panel)] motion-safe:data-ending-style:data-[activation-direction=left]:translate-x-1/2 motion-safe:data-starting-style:data-[activation-direction=left]:-translate-x-1/2 motion-safe:data-ending-style:data-[activation-direction=right]:-translate-x-1/2 motion-safe:data-starting-style:data-[activation-direction=right]:translate-x-1/2"
                        [value]="section.value"
                        rdxTabsPanel
                    >
                        {{ section.description }}
                    </div>
                }
            </div>
        </div>
    `
})
export class TabsAnimatedExample {
    protected readonly sections = [
        { value: 'overview', label: 'Overview', description: 'Workspace activity and key stats.' },
        { value: 'projects', label: 'Projects', description: 'Project deadlines and milestones.' },
        { value: 'account', label: 'Account', description: 'Manage your profile and preferences.' }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
