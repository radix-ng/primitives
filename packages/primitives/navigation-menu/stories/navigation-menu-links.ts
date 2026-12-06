import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxNavigationMenuItem,
    RdxNavigationMenuLink,
    RdxNavigationMenuList,
    RdxNavigationMenuRoot
} from '@radix-ng/primitives/navigation-menu';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'rdx-navigation-menu-links',
    imports: [RdxNavigationMenuRoot, RdxNavigationMenuList, RdxNavigationMenuItem, RdxNavigationMenuLink],
    template: `
        <nav class="relative flex justify-center" rdxNavigationMenuRoot>
            <ul class="text-foreground relative flex list-none items-center gap-px" rdxNavigationMenuList>
                <li rdxNavigationMenuItem>
                    <a
                        class="demo-navigation-menu-trigger inline-flex h-8 items-center px-2 no-underline data-active:underline data-active:underline-offset-4 min-[501px]:px-3"
                        rdxNavigationMenuLink
                        active
                        href="#"
                    >
                        Home
                    </a>
                </li>
                <li rdxNavigationMenuItem>
                    <a
                        class="demo-navigation-menu-trigger inline-flex h-8 items-center px-2 no-underline min-[501px]:px-3"
                        rdxNavigationMenuLink
                        href="#"
                    >
                        Docs
                    </a>
                </li>
                <li rdxNavigationMenuItem>
                    <a
                        class="demo-navigation-menu-trigger inline-flex h-8 items-center px-2 no-underline min-[501px]:px-3"
                        rdxNavigationMenuLink
                        href="#"
                    >
                        Pricing
                    </a>
                </li>
                <li rdxNavigationMenuItem>
                    <a
                        class="demo-navigation-menu-trigger inline-flex h-8 items-center px-2 no-underline min-[501px]:px-3"
                        rdxNavigationMenuLink
                        href="#"
                    >
                        Blog
                    </a>
                </li>
            </ul>
        </nav>
    `
})
export class RdxNavigationMenuLinksComponent {}
