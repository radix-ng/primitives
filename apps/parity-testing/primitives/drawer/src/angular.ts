import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxDrawerClose,
    RdxDrawerPopup,
    RdxDrawerPortal,
    RdxDrawerRoot,
    RdxDrawerTitle,
    RdxDrawerTrigger,
    RdxDrawerViewport,
    type RdxDrawerSnapPoint,
    type RdxDrawerSnapPointChange
} from '@radix-ng/primitives/drawer';
import '../../../../radix-storybook/.storybook/main.css';
import { controlled, installProbe, points, popupClass, startingPoint, viewportClass } from './contract';

@Component({
    selector: 'parity-drawer',
    imports: [
        RdxDrawerRoot,
        RdxDrawerPortal,
        RdxDrawerViewport,
        RdxDrawerPopup,
        RdxDrawerTitle,
        RdxDrawerTrigger,
        RdxDrawerClose
    ],
    template: `
        <div
            #root="rdxDrawerRoot"
            [snapPoint]="snapPoint()"
            [defaultSnapPoint]="defaultPoint()"
            [snapPoints]="points"
            (onSnapPointChange)="request($event)"
            (snapPointChange)="accept($event)"
            snapToSequentialPoints
            rdxDrawerRoot
        >
            <button rdxDrawerTrigger>Open drawer</button>
            <button (click)="defaultPoint.set('160px')" type="button">Replace default</button>
            <ng-template rdxDrawerPortal>
                <div [class]="viewportClass" rdxDrawerViewport>
                    <div [class]="popupClass" rdxDrawerPopup>
                        <h2 rdxDrawerTitle>Snap drawer</h2>
                        <div class="p-3" data-handle>Drag here</div>
                        <button rdxDrawerClose>Close drawer</button>
                        <button (click)="probe.accept = true" type="button">Accept snaps</button>
                        <button (click)="probe.veto = true" type="button">Veto snaps</button>
                    </div>
                </div>
            </ng-template>
        </div>
    `
})
class AngularDrawer {
    protected readonly probe = installProbe();
    protected readonly points = points;
    protected readonly viewportClass = viewportClass;
    protected readonly popupClass = popupClass + ' [transform:translateY(var(--drawer-swipe-movement-y,0px))]';
    protected readonly snapPoint = signal<RdxDrawerSnapPoint | null | undefined>(
        controlled ? startingPoint : undefined
    );
    protected readonly defaultPoint = signal<RdxDrawerSnapPoint>('280px');

    protected request(change: RdxDrawerSnapPointChange): void {
        this.probe.requests.push({ value: change.snapPoint, reason: change.eventDetails.reason });
        if (this.probe.veto) change.eventDetails.cancel();
    }

    protected accept(value: RdxDrawerSnapPoint | null): void {
        if (controlled && this.probe.accept) this.snapPoint.set(value);
    }
}
void bootstrapApplication(AngularDrawer, { providers: [provideZonelessChangeDetection()] });
