import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import ToastPage from '../src/app/components/toast/page';

@Component({
    selector: 'audit-deferred-toast-view',
    imports: [ToastPage],
    host: { '[attr.data-toast-deferred-hydrated]': 'browser ? "" : undefined' },
    template: `
        <app-toast />
    `
})
export class DeferredToastAuditView {
    protected readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
}
