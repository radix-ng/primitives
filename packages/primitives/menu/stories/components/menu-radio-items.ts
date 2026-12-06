import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RdxMenuModule } from '@radix-ng/primitives/menu';

@Component({
    selector: 'menu-radio-items-story',
    imports: [RdxMenuModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
        <ng-container #root="rdxMenuRoot" rdxMenuRoot>
            <button class="demo-button demo-button-outline data-popup-open:bg-muted h-9 px-4" rdxMenuTrigger>
                View
            </button>

            <div class="z-50 data-[closed]:pointer-events-none" *rdxMenuPortal sideOffset="4" rdxMenuPositioner>
                <div
                    class="demo-menu-popup min-w-[8rem] py-1 data-[closed]:pointer-events-none data-[closed]:hidden"
                    rdxMenuPopup
                >
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>
                        Minimize window
                    </button>
                    <button class="demo-menu-option flex w-full items-center gap-2 px-4 py-2" rdxMenuItem>Zoom</button>
                    <div class="bg-border mx-1 my-1 h-px" rdxMenuSeparator></div>
                    <div [(value)]="selectedItem" rdxMenuRadioGroup>
                        @for (item of items(); track item) {
                            <label
                                class="demo-menu-option flex w-full items-center py-2 ps-8 pe-4"
                                [value]="item"
                                rdxMenuRadioItem
                            >
                                <span
                                    class="pointer-events-none absolute start-2 top-1/2 flex size-3.5 -translate-y-1/2 items-center justify-center"
                                    rdxMenuRadioItemIndicator
                                >
                                    ●
                                </span>
                                {{ item }}
                            </label>
                        }
                    </div>
                </div>
            </div>
        </ng-container>
    `
})
export class MenuRadioItemsStory {
    readonly items = signal(['README.md', 'index.js', 'page.css']);
    selectedItem: string | undefined = undefined;
}
