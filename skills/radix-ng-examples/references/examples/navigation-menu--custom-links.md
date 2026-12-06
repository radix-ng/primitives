# Navigation Menu — Custom links

> One example from the [Navigation Menu](../components/navigation-menu.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

`rdxNavigationMenuLink` composes onto your own anchor markup — rich rows with icons, external links,
and an "action" link that runs a handler via `(onSelect)` without closing the menu. Set
`[closeOnClick]="true"` on links that should close the menu after selection. The same directive sits
on a router link.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideArrowUpRight, LucideBookOpen, LucideCode, LucideLifeBuoy } from '@lucide/angular';
import {
    RdxNavigationMenuContent,
    RdxNavigationMenuIcon,
    RdxNavigationMenuItem,
    RdxNavigationMenuLink,
    RdxNavigationMenuList,
    RdxNavigationMenuPopup,
    RdxNavigationMenuPortal,
    RdxNavigationMenuPositioner,
    RdxNavigationMenuRoot,
    RdxNavigationMenuTrigger,
    RdxNavigationMenuViewport
} from '@radix-ng/primitives/navigation-menu';

/**
 * Custom links: `rdxNavigationMenuLink` composes onto your own anchor markup — rich rows with icons,
 * an external link (opens in a new tab), and an "action" link that runs a handler via `(onSelect)`
 * without closing the menu. Add `[closeOnClick]="true"` when a link selection should close the menu.
 * The same directive would sit on a router link.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'rdx-navigation-menu-custom-links',
    imports: [
        RdxNavigationMenuRoot,
        RdxNavigationMenuList,
        RdxNavigationMenuItem,
        RdxNavigationMenuTrigger,
        RdxNavigationMenuIcon,
        RdxNavigationMenuContent,
        RdxNavigationMenuLink,
        RdxNavigationMenuPortal,
        RdxNavigationMenuPositioner,
        RdxNavigationMenuPopup,
        RdxNavigationMenuViewport,
        LucideArrowUpRight,
        LucideBookOpen,
        LucideCode,
        LucideLifeBuoy
    ],
    template: `
        <nav class="relative flex justify-center" rdxNavigationMenuRoot>
            <ul class="text-foreground relative flex list-none items-center gap-px" rdxNavigationMenuList>
                <li rdxNavigationMenuItem value="resources">
                    <button
                        class="demo-navigation-menu-trigger data-popup-open:bg-muted inline-flex h-8 items-center gap-1.5 px-2 data-disabled:pointer-events-none data-disabled:opacity-50 min-[501px]:px-3"
                        rdxNavigationMenuTrigger
                    >
                        Resources
                        <span
                            class="demo-navigation-menu-caret shrink-0 data-popup-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
                            rdxNavigationMenuIcon
                            aria-hidden="true"
                        ></span>
                    </button>

                    <ng-container *rdxNavigationMenuContent>
                        <ul class="grid w-[calc(100vw-3rem)] max-w-100 p-2">
                            <li>
                                <a
                                    class="demo-navigation-menu-card-link flex items-start gap-3 p-2 no-underline"
                                    rdxNavigationMenuLink
                                    href="#"
                                >
                                    <span
                                        class="text-foreground flex size-8 shrink-0 items-center justify-center border border-current"
                                    >
                                        <svg lucideBookOpen size="18"></svg>
                                    </span>
                                    <span class="flex min-w-0 flex-1 flex-col">
                                        <span class="mb-1 text-sm leading-4">Documentation</span>
                                        <span class="demo-navigation-menu-card-text">Guides and API references.</span>
                                    </span>
                                </a>
                            </li>
                            <li>
                                <a
                                    class="demo-navigation-menu-card-link flex items-start gap-3 p-2 no-underline"
                                    rdxNavigationMenuLink
                                    href="#"
                                >
                                    <span
                                        class="text-foreground flex size-8 shrink-0 items-center justify-center border border-current"
                                    >
                                        <svg lucideLifeBuoy size="18"></svg>
                                    </span>
                                    <span class="flex min-w-0 flex-1 flex-col">
                                        <span class="mb-1 text-sm leading-4">Support</span>
                                        <span class="demo-navigation-menu-card-text">Get help from the community.</span>
                                    </span>
                                </a>
                            </li>
                            <li>
                                <!-- An external link — the directive sits on a normal anchor. -->
                                <a
                                    class="demo-navigation-menu-card-link flex items-start gap-3 p-2 no-underline"
                                    rel="noreferrer noopener"
                                    target="_blank"
                                    rdxNavigationMenuLink
                                    href="https://github.com/radix-ng/primitives"
                                >
                                    <span
                                        class="text-foreground flex size-8 shrink-0 items-center justify-center border border-current"
                                    >
                                        <svg lucideCode size="18"></svg>
                                    </span>
                                    <span class="flex min-w-0 flex-1 flex-col">
                                        <span class="mb-1 flex items-center gap-1 text-sm leading-4">
                                            GitHub
                                            <svg class="text-muted-foreground size-3" lucideArrowUpRight></svg>
                                        </span>
                                        <span class="demo-navigation-menu-card-text">
                                            Star and contribute on GitHub.
                                        </span>
                                    </span>
                                </a>
                            </li>
                            <li>
                                <!-- Action link: keeps the menu open and runs a handler instead of navigating. -->
                                <a
                                    class="demo-navigation-menu-card-link flex items-start gap-3 p-2 no-underline"
                                    (onSelect)="copy($event)"
                                    rdxNavigationMenuLink
                                    href="#"
                                >
                                    <span
                                        class="text-foreground flex size-8 shrink-0 items-center justify-center border border-current"
                                    >
                                        <svg lucideCode size="18"></svg>
                                    </span>
                                    <span class="flex min-w-0 flex-1 flex-col">
                                        <span class="mb-1 text-sm leading-4">
                                            {{ copied() ? 'Copied!' : 'Copy install command' }}
                                        </span>
                                        <span class="demo-navigation-menu-card-text font-mono">
                                            npm i &#64;radix-ng/primitives
                                        </span>
                                    </span>
                                </a>
                            </li>
                        </ul>
                    </ng-container>
                </li>
            </ul>

            <div
                class="z-50 data-[closed]:pointer-events-none"
                *rdxNavigationMenuPortal
                sideOffset="8"
                rdxNavigationMenuPositioner
            >
                <div
                    class="demo-popup data-[open]:animate-navigation-menu-popup-in data-[starting-style]:animate-navigation-menu-popup-in data-[ending-style]:animate-navigation-menu-popup-out relative origin-[var(--transform-origin)] p-0"
                    rdxNavigationMenuPopup
                >
                    <div
                        class="[&>[data-current]]:animate-navigation-menu-content-in [&>[data-previous]]:animate-navigation-menu-content-out relative block h-[var(--popup-height,auto)] w-[var(--popup-width,max-content)] overflow-hidden transition-[width,height] duration-200 [&>[data-previous]]:absolute [&>[data-previous]]:inset-0"
                        rdxNavigationMenuViewport
                    ></div>
                </div>
            </div>
        </nav>
    `
})
export class RdxNavigationMenuCustomLinksComponent {
    protected readonly copied = signal(false);

    protected copy(event: Event) {
        event.preventDefault();
        this.copied.set(true);
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` when an example imports it.
