import { Component, inject, signal } from '@angular/core';
import {
    RdxToastClose,
    RdxToastManager,
    RdxToastPortal,
    RdxToastPositioner,
    RdxToastRoot,
    RdxToastTitle,
    RdxToastViewport
} from '@radix-ng/primitives/toast';
import { explicitPlacement, initialPlacement, nextPlacement, notification, positionedId } from './contract';

@Component({
    selector: 'positioner-fixture',
    imports: [RdxToastPortal, RdxToastViewport, RdxToastPositioner, RdxToastRoot, RdxToastTitle, RdxToastClose],
    template: `
        <div #first data-testid="anchor-first"></div>
        <div #second data-testid="anchor-second"></div>
        <button (click)="show(first)" type="button">Show anchored notification</button>
        <button (click)="retarget(second)" type="button">Retarget placement</button>
        <button (click)="reset(second)" type="button">Reset placement</button>
        <button (click)="override.set(!override())" type="button">Toggle explicit placement</button>

        <div rdxToastPortal>
            <div rdxToastViewport data-testid="viewport">
                @for (toast of manager.toasts(); track toast.id) {
                    <div
                        [toast]="toast"
                        [anchor]="override() ? first : undefined"
                        [side]="override() ? explicit.side : undefined"
                        [align]="override() ? explicit.align : undefined"
                        [sideOffset]="override() ? explicit.sideOffset : undefined"
                        [alignOffset]="override() ? explicit.alignOffset : undefined"
                        rdxToastPositioner
                        data-testid="positioner"
                    >
                        <div [toast]="toast" [attr.data-testid]="toast.id" rdxToastRoot data-toast>
                            <h2 rdxToastTitle data-title>{{ toast.title }}</h2>
                            <button rdxToastClose data-testid="close-positioned">Dismiss</button>
                        </div>
                    </div>
                }
            </div>
        </div>
    `
})
export class ToastPositionerFixture {
    protected readonly manager = inject(RdxToastManager);
    protected readonly override = signal(false);
    protected readonly explicit = explicitPlacement;

    protected show(anchor: HTMLElement): void {
        this.manager.add({
            ...notification(positionedId, 'Anchored', 0),
            positionerProps: { anchor, ...initialPlacement }
        });
    }

    protected retarget(anchor: HTMLElement): void {
        this.manager.update(positionedId, { positionerProps: { anchor, ...nextPlacement } });
    }

    protected reset(anchor: HTMLElement): void {
        this.manager.update(positionedId, { positionerProps: { anchor } });
    }
}
