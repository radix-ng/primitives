import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxNavigationMenuContent,
    RdxNavigationMenuItem,
    RdxNavigationMenuLink,
    RdxNavigationMenuList,
    RdxNavigationMenuPopup,
    RdxNavigationMenuPortal,
    RdxNavigationMenuPositioner,
    RdxNavigationMenuRoot,
    RdxNavigationMenuTrigger,
    RdxNavigationMenuViewport,
    type RdxNavigationMenuOpenChange
} from '@radix-ng/primitives/navigation-menu';
import '../../../../radix-storybook/.storybook/main.css';
import { controlled, installProbe, panelClass, triggerClass } from './contract';

@Component({
    selector: 'parity-navigation-menu',
    imports: [
        RdxNavigationMenuRoot,
        RdxNavigationMenuList,
        RdxNavigationMenuItem,
        RdxNavigationMenuTrigger,
        RdxNavigationMenuContent,
        RdxNavigationMenuLink,
        RdxNavigationMenuPortal,
        RdxNavigationMenuPositioner,
        RdxNavigationMenuPopup,
        RdxNavigationMenuViewport
    ],
    template: `
        <nav
            #root="rdxNavigationMenuRoot"
            [value]="value()"
            [defaultValue]="defaultItem()"
            (onValueChange)="record($event, root.value())"
            (valueChange)="accept($event)"
            rdxNavigationMenuRoot
        >
            <ul class="flex gap-4" rdxNavigationMenuList>
                @for (item of items; track item) {
                    <li [value]="item" rdxNavigationMenuItem>
                        <button [class]="triggerClass" rdxNavigationMenuTrigger>{{ item }}</button>
                        <ng-container *rdxNavigationMenuContent>
                            <a data-panel href="#destination" rdxNavigationMenuLink>{{ item }} destination</a>
                        </ng-container>
                    </li>
                }
            </ul>
            <ng-template rdxNavigationMenuPortal>
                <div rdxNavigationMenuPositioner>
                    <div [class]="panelClass" rdxNavigationMenuPopup>
                        <div rdxNavigationMenuViewport></div>
                    </div>
                </div>
            </ng-template>
        </nav>
        <div class="mt-24 flex gap-2">
            <button (click)="defaultItem.set('Products')" type="button">Replace default</button>
            <button (click)="value.set('Products')" type="button">Open Products from parent</button>
            <button (click)="probe.accept = true" type="button">Accept requests</button>
            <button (click)="probe.veto = true" type="button">Veto requests</button>
        </div>
    `
})
class AngularNavigationMenu {
    protected readonly items = ['Products', 'Resources'];
    protected readonly triggerClass = triggerClass;
    protected readonly panelClass = panelClass;
    protected readonly value = signal<string | null | undefined>(controlled ? null : undefined);
    protected readonly defaultItem = signal<string | null>(controlled ? 'Products' : null);
    protected readonly probe = installProbe();

    protected record(change: RdxNavigationMenuOpenChange, previous: string | null): void {
        this.probe.requests.push({ value: change.value, reason: change.reason, previous, type: change.event.type });
        if (this.probe.veto) change.eventDetails.cancel();
    }

    protected accept(value: string | null): void {
        if (controlled && this.probe.accept) this.value.set(value);
    }
}
void bootstrapApplication(AngularNavigationMenu, { providers: [provideZonelessChangeDetection()] });
