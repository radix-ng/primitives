import { Directive, input } from '@angular/core';
import {
    provideRdxPopperContentConfig,
    provideRdxPopperContentWrapper,
    RdxPopper,
    type RdxPopperAnchorElement,
    type RdxPopperContentConfig,
    RdxPopperContentWrapper
} from '@radix-ng/primitives/popper';
import type { RdxToastObject } from './toast.types';

/**
 * Positions a toast using its model's `positionerProps` and the inherited Popper positioning inputs.
 * Explicit inputs override the model. The positioner owns its own Popper instance.
 */
@Directive({
    selector: '[rdxToastPositioner]',
    exportAs: 'rdxToastPositioner',
    providers: [
        ...provideRdxPopperContentWrapper(RdxToastPositioner),
        provideRdxPopperContentConfig({
            side: 'top',
            sideOffset: 8,
            align: 'center',
            arrowPadding: 6,
            collisionPadding: 8,
            updatePositionStrategy: 'always'
        })
    ],
    hostDirectives: [RdxPopper],
    host: {
        // `data-side`/`data-align`/`data-anchor-hidden` and the unified vars come from the inherited
        // wrapper (ADR 0012); only toast's own `--toast-*` aliases remain.
        '[style.--toast-anchor-width]': '"var(--radix-popper-anchor-width)"',
        '[style.--toast-transform-origin]': '"var(--radix-popper-transform-origin)"'
    }
})
export class RdxToastPositioner extends RdxPopperContentWrapper {
    /** The toast model that supplies the anchor and placement defaults. */
    readonly toast = input<RdxToastObject>();

    protected override getAnchor(): RdxPopperAnchorElement {
        const anchor = super.getAnchor();
        return anchor === undefined ? this.toast()?.positionerProps?.anchor : anchor;
    }

    protected override getPositioningDefaults(): RdxPopperContentConfig {
        const defaults = super.getPositioningDefaults();
        const toast = this.toast();
        if (!toast) return defaults;

        const placement = toast.positionerProps;
        return {
            ...defaults,
            side: placement?.side ?? defaults.side,
            align: placement?.align ?? defaults.align,
            sideOffset: placement?.sideOffset ?? 0,
            alignOffset: placement?.alignOffset ?? 0
        };
    }
}
