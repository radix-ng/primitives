# Toast — Anchored

> One example from the [Toast](../components/toast.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Pin a toast to an element with `rdxToastPositioner`. A toast with `positionerProps.anchor` disables
the stack's swipe gesture. Click **Move toast here** to update the anchor and placement of the
open notification. Dismiss it with `Escape`, its close button, or a timer.

```typescript
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
    provideRdxToastManager,
    RdxToastArrow,
    RdxToastClose,
    RdxToastContent,
    RdxToastDescription,
    RdxToastManager,
    RdxToastPortal,
    RdxToastPositioner,
    RdxToastRoot,
    RdxToastTitle,
    RdxToastViewport
} from '@radix-ng/primitives/toast';

const anchoredId = 'anchored';

/**
 * An anchored toast is positioned against an element with `rdxToastPositioner` (powered by popper)
 * instead of joining the stack, with a `rdxToastArrow` pointing back at the anchor. Pass the anchor
 * through the toast's `positionerProps`.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'toast-anchored-example',
    imports: [
        RdxToastPortal,
        RdxToastViewport,
        RdxToastPositioner,
        RdxToastArrow,
        RdxToastRoot,
        RdxToastContent,
        RdxToastTitle,
        RdxToastDescription,
        RdxToastClose
    ],
    providers: [provideRdxToastManager()],
    template: `
        <div class="flex flex-wrap gap-3">
            <button class="demo-button demo-button-primary h-9 px-4" #first (click)="show(first)" type="button">
                Anchored toast
            </button>
            <button
                class="demo-button demo-button-outline h-9 px-4"
                #second
                [disabled]="!canRetarget()"
                (click)="retarget(second)"
                type="button"
            >
                Move toast here
            </button>
        </div>

        <div rdxToastPortal>
            <div
                class="fixed right-4 bottom-4 z-50 w-[360px] max-w-[calc(100vw-2rem)] outline-none [--toast-gap:0.75rem]"
                rdxToastViewport
            >
                @for (toast of manager.toasts(); track toast.id) {
                    @if (toast.positionerProps) {
                        <div [toast]="toast" rdxToastPositioner>
                            <div
                                class="motion-safe:animate-popover-popup-in motion-safe:data-ending-style:animate-popover-popup-out w-72 origin-[var(--toast-transform-origin)] data-limited:hidden"
                                [toast]="toast"
                                rdxToastRoot
                            >
                                <span class="text-card demo-arrow my-px" rdxToastArrow></span>
                                <div
                                    class="demo-popup relative flex [transform:translate3d(var(--toast-swipe-movement-x,0px),var(--toast-swipe-movement-y,0px),0)] items-start gap-3 p-4 pr-9 [transition:var(--transition-demo-toast-swipe)] group-data-[swiping]:[transition:none]"
                                    rdxToastContent
                                >
                                    <div class="min-w-0 flex-1">
                                        <p class="demo-toast-title" rdxToastTitle>{{ toast.title }}</p>
                                        <p class="text-muted-foreground mt-1 text-sm" rdxToastDescription>
                                            {{ toast.description }}
                                        </p>
                                    </div>
                                    <button
                                        class="demo-button demo-button-ghost absolute top-2 right-2 size-6 p-0"
                                        aria-label="Dismiss"
                                        rdxToastClose
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        </div>
                    }
                }
            </div>
        </div>
    `
})
export class ToastAnchoredExample {
    protected readonly manager = inject(RdxToastManager);
    protected readonly canRetarget = computed(() =>
        this.manager.toasts().some((toast) => toast.id === anchoredId && toast.transitionStatus !== 'ending')
    );

    show(anchor: HTMLElement): void {
        this.manager.add({
            id: anchoredId,
            title: 'Anchored toast',
            description: 'Use the second button to move this notification.',
            timeout: 0,
            positionerProps: { anchor, side: 'top', sideOffset: 8 }
        });
    }

    retarget(anchor: HTMLElement): void {
        this.manager.update(anchoredId, {
            positionerProps: { anchor, side: 'bottom', align: 'start', sideOffset: 12, alignOffset: 8 }
        });
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` when an example imports it.
