import { computed, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { rdxPlatform } from '@radix-ng/primitives/core';
import { RdxPortal } from '@radix-ng/primitives/portal';
import { injectNumberFieldRootContext, numberFieldStateAttributes } from './number-field-context';
import { injectNumberFieldScrubAreaContext } from './number-field-scrub-area-context';

/**
 * A custom element shown instead of the native cursor while scrubbing. It is portaled to the
 * document body and positioned with the Pointer Lock API. Hidden in Safari (which would shift
 * layout with the native pointer-lock notification) and for touch input.
 *
 * @see https://base-ui.com/react/components/number-field
 */
@Directive({
    selector: '[rdxNumberFieldScrubAreaCursor]',
    exportAs: 'rdxNumberFieldScrubAreaCursor',
    hostDirectives: [RdxPortal],
    host: {
        role: 'presentation',
        '[attr.data-disabled]': 'rootContext.isDisabled() ? "" : undefined',
        ...numberFieldStateAttributes,
        '[style.position]': '"fixed"',
        '[style.top.px]': '0',
        '[style.left.px]': '0',
        '[style.pointer-events]': '"none"',
        '[style.opacity]': 'shouldRender() ? "1" : "0"'
    }
})
export class RdxNumberFieldScrubAreaCursor {
    private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly scrubContext = injectNumberFieldScrubAreaContext();
    protected readonly rootContext = injectNumberFieldRootContext();

    protected readonly shouldRender = computed(
        () =>
            this.scrubContext.isScrubbing() &&
            !rdxPlatform.engine.webkit &&
            !this.scrubContext.isTouchInput() &&
            !this.scrubContext.isPointerLockDenied()
    );

    constructor() {
        this.scrubContext.registerCursor(this.elementRef.nativeElement);
        inject(DestroyRef).onDestroy(() => this.scrubContext.registerCursor(null));
    }
}
