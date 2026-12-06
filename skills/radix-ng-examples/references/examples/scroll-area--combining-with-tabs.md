# Scroll Area — Combining with Tabs

> One example from the [Scroll Area](../components/scroll-area.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Stack `rdxTabsList` and `rdxScrollAreaViewport` on the same element so the tab list _is_ the scrollable
viewport (the Angular equivalent of Base UI's `render` prop). Keeping the scroll state on that element
lets a horizontal `mask-image` fade the tabs at whichever edge still has more to reveal.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxScrollAreaRoot, RdxScrollAreaViewport } from '@radix-ng/primitives/scroll-area';
import { RdxTabsIndicator, RdxTabsList, RdxTabsPanel, RdxTabsRoot, RdxTabsTab } from '@radix-ng/primitives/tabs';

/**
 * Combining Scroll Area with Tabs. The Angular equivalent of Base UI's `render` prop is stacking
 * both directives on a single element: `rdxTabsList` + `rdxScrollAreaViewport` make the tab list
 * itself the scrollable viewport. Because the scroll state (and the `--scroll-area-overflow-x-*`
 * variables) live on that same element, a horizontal `mask-image` gradient fades the tabs at
 * whichever edge still has more tabs to reveal.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'scroll-area-tabs-example',
    imports: [
        RdxScrollAreaRoot,
        RdxScrollAreaViewport,
        RdxTabsRoot,
        RdxTabsList,
        RdxTabsTab,
        RdxTabsPanel,
        RdxTabsIndicator
    ],
    template: `
        <div class="bg-background w-80 max-w-[calc(100vw-4rem)]" rdxTabsRoot defaultValue="overview">
            <div rdxScrollAreaRoot>
                <div
                    class="focus-visible:outline-ring relative isolate z-1 -mb-px flex gap-1 [mask-image:linear-gradient(to_right,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%_-_min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)] mask-no-repeat focus-visible:outline-2 focus-visible:-outline-offset-1 rtl:[mask-image:linear-gradient(to_left,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%_-_min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)]"
                    rdxTabsList
                    rdxScrollAreaViewport
                >
                    @for (tab of tabs; track tab.value) {
                        <button
                            class="text-muted-foreground hover:text-foreground focus-visible:outline-ring data-active:text-foreground flex h-[calc(2rem+1px)] shrink-0 items-center px-2 text-sm leading-5 whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-1 dark:text-neutral-300"
                            [value]="tab.value"
                            rdxTabsTab
                        >
                            {{ tab.label }}
                        </button>
                    }

                    <span
                        class="border-border bg-background pointer-events-none absolute top-0 left-0 -z-1 h-full w-(--active-tab-width) translate-x-(--active-tab-left) border-x border-t motion-safe:transition-[translate,width] motion-safe:duration-150 motion-safe:ease-in-out"
                        rdxTabsIndicator
                    ></span>
                </div>
            </div>

            <div class="border-border grid min-h-32 grid-cols-1 border">
                @for (tab of tabs; track tab.value) {
                    <div
                        class="text-foreground focus-visible:outline-ring col-start-1 row-start-1 flex items-center justify-center p-4 text-center text-sm focus-visible:outline-2 focus-visible:-outline-offset-1"
                        [value]="tab.value"
                        rdxTabsPanel
                    >
                        {{ tab.content }}
                    </div>
                }
            </div>
        </div>
    `
})
export class ScrollAreaTabsExample {
    readonly tabs = [
        { value: 'overview', label: 'Overview', content: 'A high-level summary of your workspace.' },
        { value: 'activity', label: 'Activity', content: 'Everything that happened recently.' },
        { value: 'settings', label: 'Settings', content: 'Preferences for this workspace.' },
        { value: 'members', label: 'Members', content: 'People with access to the workspace.' },
        { value: 'integrations', label: 'Integrations', content: 'Connect third-party services.' },
        { value: 'billing', label: 'Billing', content: 'Plan, invoices, and payment methods.' },
        { value: 'security', label: 'Security', content: 'Authentication and audit logs.' },
        { value: 'notifications', label: 'Notifications', content: 'Choose what you get notified about.' }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
