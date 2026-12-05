import { afterRenderEffect, Directive, ElementRef, inject, input, output, signal } from '@angular/core';
import { watch } from '@radix-ng/primitives/core';
import { injectAvatarRootContext } from './avatar-context.token';
import { HTMLAttributeReferrerPolicy, RdxImageLoadingStatus } from './types';

/**
 * @group Components
 */
@Directive({
    selector: 'img[rdxAvatarImage]',
    exportAs: 'rdxAvatarImage',
    host: {
        // The host is a native `<img>` (selector `img[rdxAvatarImage]`) — its implicit `img` role is
        // already correct, and forcing `role="img"` here would override any consumer override (Base UI
        // adds no role).
        '[attr.crossorigin]': 'crossOrigin()',
        '[attr.referrerpolicy]': 'referrerPolicy()',
        '[attr.sizes]': 'sizes()',
        '[attr.srcset]': 'srcSet()',
        '[attr.src]': 'src()',
        '[style.display]': 'rootContext.imageLoadingStatus() !== "loaded" && !lazy ? "none" : null',
        '[style.visibility]': 'rootContext.imageLoadingStatus() !== "loaded" && lazy ? "hidden" : null',
        '(load)': 'syncLoadingStatus()',
        '(error)': 'syncLoadingStatus()'
    }
})
export class RdxAvatarImageDirective {
    private readonly image = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;

    protected readonly rootContext = injectAvatarRootContext();

    /**
     * @group Props
     */
    readonly src = input<string>();

    /**
     * A responsive `srcset` for the image. When set without `src`, an empty `src` no longer counts as
     * an error.
     *
     * @group Props
     */
    readonly srcSet = input<string>();

    /**
     * The `sizes` attribute paired with `srcSet`.
     *
     * @group Props
     */
    readonly sizes = input<string>();

    /**
     * The CORS mode used when fetching the image.
     *
     * @group Props
     */
    readonly crossOrigin = input<'anonymous' | 'use-credentials' | ''>();

    readonly referrerPolicy = input<HTMLAttributeReferrerPolicy>();

    /**
     * A callback providing information about the loading status of the image.
     * This is useful in case you want to control more precisely what to render as the image is loading.
     *
     * @group Emits
     */
    readonly onLoadingStatusChange = output<RdxImageLoadingStatus>();

    private readonly loadingStatus = signal<RdxImageLoadingStatus>('idle');

    protected get lazy(): boolean {
        // A lazy image needs a layout box before the browser can decide when to fetch it.
        return this.image.getAttribute('loading')?.toLowerCase() === 'lazy';
    }

    constructor() {
        afterRenderEffect({
            read: () => {
                // Recheck the rendered host after source changes and on first render, when a cached
                // or server-rendered image may already have completed.
                this.src();
                this.srcSet();
                this.sizes();
                this.crossOrigin();
                this.referrerPolicy();
                this.syncLoadingStatus();
            }
        });

        watch([this.loadingStatus], ([value]) => {
            // Base UI fires the callback only once loading actually starts — skip the initial `idle`.
            if (value === 'idle') {
                return;
            }
            this.onLoadingStatusChange.emit(value);
            this.rootContext.imageLoadingStatus.set(value);
        });
    }

    protected syncLoadingStatus(): void {
        if (!this.image.getAttribute('src') && !this.image.getAttribute('srcset')) {
            this.loadingStatus.set('error');
        } else if (!this.image.complete) {
            this.loadingStatus.set('loading');
        } else {
            this.loadingStatus.set(this.image.naturalWidth > 0 ? 'loaded' : 'error');
        }
    }
}
