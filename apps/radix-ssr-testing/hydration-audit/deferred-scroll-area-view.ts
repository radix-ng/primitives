import { Component, signal } from '@angular/core';
import { ScrollAreaAuditView } from './scroll-area-view';

@Component({
    selector: 'audit-deferred-scroll-area-view',
    imports: [ScrollAreaAuditView],
    template: `
        <audit-scroll-area-view />
        <button [attr.data-audit-scroll-activations]="activations()" (click)="activate()" type="button">
            Activate scroll area
        </button>
    `
})
export class DeferredScrollAreaAuditView {
    protected readonly activations = signal(0);

    protected activate(): void {
        this.activations.update((count) => count + 1);
    }
}
