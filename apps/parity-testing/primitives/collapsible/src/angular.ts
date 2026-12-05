import { Component, provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxCollapsiblePanelDirective,
    RdxCollapsiblePanelPresenceDirective,
    RdxCollapsibleRootDirective,
    RdxCollapsibleTriggerDirective
} from '@radix-ng/primitives/collapsible';
import '../../../../radix-storybook/.storybook/main.css';
import { installProbe, options, panelClass } from './contract';

@Component({
    selector: 'parity-collapsible',
    imports: [
        RdxCollapsibleRootDirective,
        RdxCollapsibleTriggerDirective,
        RdxCollapsiblePanelDirective,
        RdxCollapsiblePanelPresenceDirective
    ],
    template: `
        <div (onOpenChange)="probe.changes.push($event.open)" rdxCollapsibleRoot>
            <button type="button" data-testid="trigger" rdxCollapsibleTrigger>Toggle</button>
            <div *rdxCollapsiblePanelPresence="options" [class]="panelClass" data-testid="panel" rdxCollapsiblePanel>
                <input aria-label="Draft" value="initial" />
            </div>
        </div>
    `
})
class AngularCollapsible {
    protected readonly probe = installProbe();
    protected readonly options = options;
    protected readonly panelClass = panelClass;
}
void bootstrapApplication(AngularCollapsible, { providers: [provideZonelessChangeDetection()] });
