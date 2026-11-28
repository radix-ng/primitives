import { Component, CSP_NONCE, input } from '@angular/core';
import {
    RdxScrollAreaContent,
    RdxScrollAreaCorner,
    RdxScrollAreaRoot,
    RdxScrollAreaScrollbar,
    RdxScrollAreaThumb,
    RdxScrollAreaViewport
} from '@radix-ng/primitives/scroll-area';

@Component({
    selector: 'audit-scroll-area-view',
    imports: [
        RdxScrollAreaContent,
        RdxScrollAreaCorner,
        RdxScrollAreaRoot,
        RdxScrollAreaScrollbar,
        RdxScrollAreaThumb,
        RdxScrollAreaViewport
    ],
    providers: [{ provide: CSP_NONCE, useValue: 'scroll-area-audit' }],
    template: `
        @for (area of areas; track area) {
            <div class="audit-scroll-frame" [disableStyleElements]="disableStyles()" rdxScrollAreaRoot>
                <div class="audit-scroll-viewport" [attr.data-audit-scroll]="area + '-viewport'" rdxScrollAreaViewport>
                    <div
                        [class.audit-scroll-large]="area === 'overflow'"
                        [attr.data-audit-scroll]="area + '-content'"
                        rdxScrollAreaContent
                    >
                        Scrollable content
                    </div>
                </div>
                <div
                    class="audit-scroll-y"
                    [keepMounted]="area === 'fit'"
                    [attr.data-audit-scroll]="area + '-vertical'"
                    rdxScrollAreaScrollbar
                >
                    <div [attr.data-audit-scroll]="area + '-thumb'" rdxScrollAreaThumb></div>
                </div>
                <div
                    class="audit-scroll-x"
                    [attr.data-audit-scroll]="area + '-horizontal'"
                    orientation="horizontal"
                    rdxScrollAreaScrollbar
                >
                    <div rdxScrollAreaThumb></div>
                </div>
                <div [attr.data-audit-scroll]="area + '-corner'" rdxScrollAreaCorner></div>
            </div>
        }
    `
})
export class ScrollAreaAuditView {
    readonly disableStyles = input(false);
    protected readonly areas = ['overflow', 'fit'];
}
