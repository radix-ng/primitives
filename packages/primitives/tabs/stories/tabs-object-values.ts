import { Component, signal } from '@angular/core';
import {
    RdxTabsIndicator,
    RdxTabsList,
    RdxTabsPanel,
    RdxTabsPanelPresence,
    RdxTabsRoot,
    RdxTabsTab,
    type RdxTabsValueChangeEvent
} from '@radix-ng/primitives/tabs';

@Component({
    selector: 'tabs-object-values-example',
    imports: [RdxTabsRoot, RdxTabsList, RdxTabsIndicator, RdxTabsTab, RdxTabsPanel, RdxTabsPanelPresence],
    template: `
        <div class="w-80 max-w-full" [value]="selected()" (onValueChange)="change($event)" rdxTabsRoot>
            <div class="demo-tabs-list flex gap-1" aria-label="Workspace sections" rdxTabsList>
                @for (section of sections; track section) {
                    <button class="demo-tabs-tab h-[33px] px-2" [value]="section" rdxTabsTab>
                        {{ section.label }}
                    </button>
                }
                <span class="demo-tabs-indicator" rdxTabsIndicator></span>
            </div>
            <div class="demo-tabs-viewport min-h-32">
                @for (section of sections; track section) {
                    <div
                        class="demo-tabs-panel col-start-1 row-start-1 p-4 data-ending-style:opacity-0"
                        *rdxTabsPanelPresence="section"
                        rdxTabsPanel
                    >
                        {{ section.description }}
                    </div>
                }
            </div>
            <output class="text-muted-foreground mt-3 block text-sm">Selected: {{ selected().label }}</output>
        </div>
    `
})
export class TabsObjectValuesExample {
    readonly sections = [
        { label: 'Account', description: 'Manage your account.' },
        { label: 'Security', description: 'Update your security preferences.' }
    ];
    readonly selected = signal(this.sections[0]);

    change({ value }: RdxTabsValueChangeEvent) {
        const section = this.sections.find((section) => section === value);
        if (section) this.selected.set(section);
    }
}
