import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxMenuBackdrop,
    RdxMenuItem,
    RdxMenuPopup,
    RdxMenuPortal,
    RdxMenuPositioner,
    RdxMenuRoot,
    RdxMenuSeparator,
    RdxMenuTrigger
} from '@radix-ng/primitives/menu';

@Component({
    selector: 'rdx-menu-backdrop',
    imports: [
        RdxMenuRoot,
        RdxMenuTrigger,
        RdxMenuPortal,
        RdxMenuPositioner,
        RdxMenuPopup,
        RdxMenuBackdrop,
        RdxMenuItem,
        RdxMenuSeparator
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ng-container #root="rdxMenuRoot" [modal]="true" rdxMenuRoot>
            <button class="demo-button demo-button-outline data-popup-open:bg-muted h-9 px-4" rdxMenuTrigger>
                With Backdrop
            </button>

            <ng-template rdxMenuPortal>
                <div class="bg-foreground/10 fixed inset-0" rdxMenuBackdrop></div>
                <div class="z-50 data-[closed]:pointer-events-none" sideOffset="4" rdxMenuPositioner>
                    <div
                        class="demo-menu-popup min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                        rdxMenuPopup
                    >
                        <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                            New Tab
                        </button>
                        <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                            New Window
                        </button>
                        <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                        <button
                            class="demo-menu-option flex w-full items-center gap-2 px-4 py-2"
                            [disabled]="true"
                            rdxMenuItem
                        >
                            New Private Window
                        </button>
                        <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                        <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                            Print…
                        </button>
                    </div>
                </div>
            </ng-template>
        </ng-container>
    `
})
export class RdxMenuBackdropExampleComponent {}
