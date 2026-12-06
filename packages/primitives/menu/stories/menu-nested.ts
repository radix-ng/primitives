import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxMenuItem,
    RdxMenuPopup,
    RdxMenuPortal,
    RdxMenuPositioner,
    RdxMenuRoot,
    RdxMenuSeparator,
    RdxMenuSubTrigger,
    RdxMenuTrigger
} from '@radix-ng/primitives/menu';
import { OffsetFunction } from '@radix-ng/primitives/popper';

@Component({
    selector: 'rdx-menu-nested',
    imports: [
        RdxMenuRoot,
        RdxMenuTrigger,
        RdxMenuSubTrigger,
        RdxMenuPortal,
        RdxMenuPositioner,
        RdxMenuPopup,
        RdxMenuItem,
        RdxMenuSeparator
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ng-container #root="rdxMenuRoot" rdxMenuRoot>
            <button class="demo-button demo-button-outline data-popup-open:bg-muted h-9 px-4" rdxMenuTrigger>
                Edit
            </button>

            <div class="z-50 data-[closed]:pointer-events-none" *rdxMenuPortal sideOffset="4" rdxMenuPositioner>
                <div
                    class="demo-menu-popup min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                    rdxMenuPopup
                >
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Undo</button>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Redo</button>
                    <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>

                    <!-- Submenu: inner rdxMenuRoot provides submenu context -->
                    <ng-container #findSub="rdxMenuRoot" rdxMenuRoot>
                        <button
                            class="demo-menu-option demo-menu-sub-trigger flex w-full items-center justify-between gap-4 py-2 ps-4 pe-2"
                            rdxMenuSubTrigger
                        >
                            Find
                            <span
                                class="size-0 border-y-4 border-s-[4.5px] border-y-transparent border-s-current"
                                aria-hidden="true"
                            ></span>
                        </button>

                        <div
                            class="z-50 data-[closed]:pointer-events-none"
                            *rdxMenuPortal
                            [sideOffset]="submenuOffset"
                            [alignOffset]="submenuOffset"
                            side="right"
                            align="start"
                            rdxMenuPositioner
                        >
                            <div
                                class="demo-menu-popup min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                                rdxMenuPopup
                            >
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Search Web…
                                </button>
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Find…
                                </button>
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Find and Replace…
                                </button>
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Use Selection for Find
                                </button>
                            </div>
                        </div>
                    </ng-container>

                    <!-- Second submenu -->
                    <ng-container #spellSub="rdxMenuRoot" rdxMenuRoot>
                        <button
                            class="demo-menu-option demo-menu-sub-trigger flex w-full items-center justify-between gap-4 py-2 ps-4 pe-2"
                            rdxMenuSubTrigger
                        >
                            Spelling and Grammar
                            <span
                                class="size-0 border-y-4 border-s-[4.5px] border-y-transparent border-s-current"
                                aria-hidden="true"
                            ></span>
                        </button>

                        <div
                            class="z-50 data-[closed]:pointer-events-none"
                            *rdxMenuPortal
                            [sideOffset]="submenuOffset"
                            [alignOffset]="submenuOffset"
                            side="right"
                            align="start"
                            rdxMenuPositioner
                        >
                            <div
                                class="demo-menu-popup min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                                rdxMenuPopup
                            >
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Show Spelling and Grammar
                                </button>
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Check Document Now
                                </button>
                                <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                                <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                                    Check Spelling While Typing
                                </button>
                                <button
                                    class="demo-menu-option flex w-full items-center gap-2 px-4 py-2"
                                    [disabled]="true"
                                    rdxMenuItem
                                >
                                    Check Grammar
                                </button>
                            </div>
                        </div>
                    </ng-container>

                    <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Cut</button>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Copy</button>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Paste</button>
                </div>
            </div>
        </ng-container>
    `
})
export class RdxMenuNestedComponent {
    protected readonly submenuOffset: OffsetFunction = ({ side }) => (side === 'top' || side === 'bottom' ? 4 : -4);
}
