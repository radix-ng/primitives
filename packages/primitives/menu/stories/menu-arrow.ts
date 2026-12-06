import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxMenuArrow,
    RdxMenuItem,
    RdxMenuPopup,
    RdxMenuPortal,
    RdxMenuPositioner,
    RdxMenuRoot,
    RdxMenuSeparator,
    RdxMenuTrigger
} from '@radix-ng/primitives/menu';

@Component({
    selector: 'rdx-menu-arrow',
    imports: [
        RdxMenuRoot,
        RdxMenuTrigger,
        RdxMenuPortal,
        RdxMenuPositioner,
        RdxMenuPopup,
        RdxMenuArrow,
        RdxMenuItem,
        RdxMenuSeparator
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ng-container #root="rdxMenuRoot" rdxMenuRoot>
            <button class="demo-button demo-button-outline data-popup-open:bg-muted h-9 px-4" rdxMenuTrigger>
                With Arrow
            </button>

            <div class="z-50 data-[closed]:pointer-events-none" *rdxMenuPortal sideOffset="8" rdxMenuPositioner>
                <div
                    class="demo-menu-popup relative min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                    rdxMenuPopup
                >
                    <span class="text-popover demo-arrow my-px" rdxMenuArrow></span>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                        New Tab
                    </button>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                        New Window
                    </button>
                    <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                        Print…
                    </button>
                </div>
            </div>
        </ng-container>
    `
})
export class RdxMenuArrowExampleComponent {}
