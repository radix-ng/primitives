import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import {
    provideRdxToastManager,
    RdxToastArrow,
    RdxToastClose,
    RdxToastDescription,
    RdxToastManager,
    RdxToastPortal,
    RdxToastPositioner,
    RdxToastRoot,
    RdxToastTitle,
    RdxToastViewport
} from '@radix-ng/primitives/toast';

const id = 'anchored';

@Component({
    selector: 'audit-anchored-toast-view',
    imports: [
        RdxToastArrow,
        RdxToastClose,
        RdxToastDescription,
        RdxToastPortal,
        RdxToastPositioner,
        RdxToastRoot,
        RdxToastTitle,
        RdxToastViewport
    ],
    providers: [provideRdxToastManager()],
    template: `
        <button #first data-toast-node="first-anchor" type="button">First anchor</button>
        <button #second (click)="retarget(second)" data-toast-node="second-anchor" type="button">
            Move toast here
        </button>
        <output data-toast-events>{{ events().join(',') }}</output>
        <div rdxToastPortal data-toast-node="portal">
            <div rdxToastViewport data-toast-node="viewport">
                @for (toast of manager.toasts(); track toast.id) {
                    <div [toast]="toast" rdxToastPositioner data-toast-node="positioner">
                        <div [toast]="toast" [attr.data-toast-entry]="toast.id" rdxToastRoot data-toast-node="root">
                            <span rdxToastArrow data-toast-node="arrow"></span>
                            <h2 rdxToastTitle data-toast-node="title">{{ toast.title }}</h2>
                            <p rdxToastDescription data-toast-node="description">{{ toast.description }}</p>
                            <button rdxToastClose data-toast-node="close">Dismiss notification</button>
                        </div>
                    </div>
                }
            </div>
        </div>
    `
})
export class AnchoredToastAuditView {
    protected readonly manager = inject(RdxToastManager);
    protected readonly events = signal<string[]>([]);
    private readonly firstAnchor = viewChild<ElementRef<HTMLButtonElement>>('first');

    constructor() {
        this.manager.add({
            id,
            title: 'Anchored notification',
            description: 'Project saved.',
            timeout: 0,
            positionerProps: {
                anchor: () => this.firstAnchor()?.nativeElement ?? null,
                side: 'top',
                align: 'start',
                sideOffset: 14,
                alignOffset: 8
            },
            onClose: () => this.events.update((events) => [...events, 'close']),
            onRemove: () => this.events.update((events) => [...events, 'remove'])
        });
    }

    protected retarget(anchor: HTMLButtonElement): void {
        this.manager.update(id, {
            positionerProps: { anchor, side: 'bottom', align: 'end', sideOffset: 18, alignOffset: 12 }
        });
    }
}
