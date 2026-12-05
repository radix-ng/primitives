import { DOCUMENT } from '@angular/common';
import {
    booleanAttribute,
    computed,
    DestroyRef,
    Directive,
    effect,
    inject,
    input,
    output,
    signal,
    Signal,
    untracked
} from '@angular/core';
import {
    BooleanInput,
    createCancelableChangeEventDetails,
    createContext,
    RdxCancelableChangeEventDetails,
    rdxPlatform,
    watch
} from '@radix-ng/primitives/core';
import {
    provideRdxDialogVariant,
    RdxDialogRoot,
    type RdxDialogOpenChange,
    type RdxDialogOpenChangeReason
} from '@radix-ng/primitives/dialog';
import { RdxDrawerProvider } from './drawer-provider';
import { RdxDrawerSnapPoint } from './drawer-snap';
import { RdxDrawerSwipeDirection } from './drawer-swipe';

/** The slice of the `CloseWatcher` API used here; it has no TypeScript DOM lib types yet. */
interface CloseWatcherLike extends EventTarget {
    destroy(): void;
}

export interface RdxDrawerSnapPointChange {
    snapPoint: RdxDrawerSnapPoint | null;
    eventDetails: RdxCancelableChangeEventDetails<RdxDialogOpenChangeReason>;
}

export interface RdxDrawerRootContext {
    /** Direction a swipe travels to dismiss the drawer. */
    swipeDirection: Signal<RdxDrawerSwipeDirection>;
    /** 0..1 progress of the active dismiss gesture; siblings (e.g. backdrop) react to it. */
    swipeProgress: Signal<number>;
    /** Reports gesture progress from the popup's swipe engine. */
    setSwipeProgress: (value: number) => void;
    /** Whether the drawer is currently being revealed from a SwipeArea. */
    openingSwipeActive: Signal<boolean>;
    /** Pointer travel (px) inward from the SwipeArea while revealing the drawer. */
    openingSwipeDistance: Signal<number>;
    /** Starts or updates the SwipeArea reveal gesture. */
    setOpeningSwipe: (active: boolean, distance: number) => void;
    /** @internal Whether outside presses may dismiss the composed Dialog popup. */
    outsidePressEnabled: () => boolean;
    /** @internal Suppresses the click synthesized by a completed opening gesture. */
    guardOpeningSwipeRelease: () => void;
    /** Configured snap points (empty when the drawer has none). */
    snapPoints: Signal<readonly RdxDrawerSnapPoint[]>;
    /** Whether the drawer rests at discrete snap points. */
    hasSnapPoints: Signal<boolean>;
    /** The active snap point, or `null` when none is set / the drawer is closed. */
    activeSnapPoint: Signal<RdxDrawerSnapPoint | null>;
    /** Step at most one snap point per release instead of velocity-skipping. */
    sequentialSnap: Signal<boolean>;
    /** Requests a snap point, returning false if the request was canceled. */
    setActiveSnapPoint: (value: RdxDrawerSnapPoint | null, event: Event) => boolean;
    /** Whether a drawer nested inside this one is open. */
    nestedDrawerOpen: Signal<boolean>;
    /** Number of drawers nested inside this one that are open. */
    nestedDrawerCount: Signal<number>;
    /** The app-wide frontmost drawer's measured size (px), via the optional provider. */
    frontmostHeight: Signal<number>;
    /** Reports the popup's measured size (px) so the provider can expose it. */
    reportPopupHeight: (height: number) => void;
    /** Whether the drawer is currently open. */
    open: Signal<boolean>;
}

export const [injectRdxDrawerRootContext, provideRdxDrawerRootContext] = createContext<RdxDrawerRootContext>(
    'RdxDrawerRootContext',
    'components/drawer'
);

const context = (): RdxDrawerRootContext => {
    const root = inject(RdxDrawerRoot);

    return {
        swipeDirection: root.swipeDirection,
        swipeProgress: root.swipeProgress.asReadonly(),
        setSwipeProgress: (value) => root.swipeProgress.set(value),
        openingSwipeActive: root.openingSwipeActive.asReadonly(),
        openingSwipeDistance: root.openingSwipeDistance.asReadonly(),
        setOpeningSwipe: (active, distance) => {
            root.openingSwipeDistance.set(distance);
            root.openingSwipeActive.set(active);
        },
        outsidePressEnabled: root.outsidePressEnabled,
        guardOpeningSwipeRelease: () => root.guardOpeningSwipeRelease(),
        snapPoints: root.normalizedSnapPoints,
        hasSnapPoints: root.hasSnapPoints,
        activeSnapPoint: root.snapPoint,
        sequentialSnap: root.snapToSequentialPoints,
        setActiveSnapPoint: (value, event) => root.setActiveSnapPoint(value, event),
        nestedDrawerOpen: root.nestedDrawerOpen,
        nestedDrawerCount: root.nestedDrawerCount,
        frontmostHeight: root.frontmostHeight,
        reportPopupHeight: (height) => root.popupHeight.set(height),
        open: root.open
    };
};

/**
 * Groups all parts of the drawer.
 *
 * Composes the Dialog primitive directly (modal-by-default but user-overridable) and layers the
 * drawer-specific swipe and snap-point contract on top via {@link RdxDrawerRootContext}. Modality,
 * dismissal and detached-trigger handling are the dialog's: the `modal`, `disablePointerDismissal`
 * and `handle` inputs are proxied straight through, so a drawer is a modal dialog the user can make
 * non-modal.
 */
@Directive({
    selector: '[rdxDrawerRoot]',
    exportAs: 'rdxDrawerRoot',
    hostDirectives: [
        {
            directive: RdxDialogRoot,
            inputs: [
                'open',
                'defaultOpen',
                'triggerId',
                'defaultTriggerId',
                'handle',
                'modal',
                'disablePointerDismissal'
            ],
            outputs: ['openChange', 'triggerIdChange', 'onOpenChange', 'onOpenChangeComplete']
        }
    ],
    providers: [provideRdxDrawerRootContext(context), provideRdxDialogVariant({ isDrawer: true })]
})
export class RdxDrawerRoot {
    private readonly dialog = inject(RdxDialogRoot);
    private readonly document = inject(DOCUMENT);
    private readonly provider = inject(RdxDrawerProvider, { optional: true });
    private openingSwipeRelease: AbortController | undefined;

    /** The popup's measured size (px) along its dismiss axis, reported by the popup. */
    readonly popupHeight = signal(0);

    /**
     * Direction a swipe travels to dismiss the drawer. The visual side of the drawer is consumer
     * CSS; this controls the dismiss gesture and the `data-swipe-direction` styling hook.
     */
    readonly swipeDirection = input<RdxDrawerSwipeDirection>('down');

    /**
     * Resting positions the drawer snaps to along the dismiss axis. Order ascending by openness; the
     * first entry is the default the drawer opens to. Omit for a plain open/closed drawer.
     */
    readonly snapPoints = input<readonly RdxDrawerSnapPoint[]>();

    /** Parent-owned snap point. An explicit `null` leaves the drawer unsnapped. */
    readonly snapPointInput = input<RdxDrawerSnapPoint | null>(undefined, { alias: 'snapPoint' });
    private readonly initialSnapPoint = signal<RdxDrawerSnapPoint | null>(null);
    private readonly uncontrolledSnapPoint = signal<RdxDrawerSnapPoint | null>(null);
    /** @ignore The active snap point after owner acceptance. */
    readonly snapPoint = computed(() => {
        const controlled = this.snapPointInput();
        return controlled === undefined ? (this.uncontrolledSnapPoint() ?? this.initialSnapPoint()) : controlled;
    });

    /** Accepted snap requests. Supports two-way binding to `snapPoint`. */
    readonly snapPointChange = output<RdxDrawerSnapPoint | null>();

    /** The snap point the drawer opens to when uncontrolled; defaults to the first point. */
    readonly defaultSnapPoint = input<RdxDrawerSnapPoint | null>();

    /** Step at most one snap point per release instead of letting velocity skip points. */
    readonly snapToSequentialPoints = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /** Requests a snap point before committing. Call `eventDetails.cancel()` to veto the request. */
    readonly onSnapPointChange = output<RdxDrawerSnapPointChange>();

    /** 0..1 progress of the active dismiss gesture, written by the popup's swipe engine. */
    readonly swipeProgress = signal(0);
    /** Live SwipeArea reveal state; the popup converts distance into its measured-axis movement. */
    readonly openingSwipeActive = signal(false);
    readonly openingSwipeDistance = signal(0);
    /** @internal */
    readonly outsidePressEnabled = () => !this.openingSwipeActive() && !this.openingSwipeRelease;

    readonly normalizedSnapPoints = computed<readonly RdxDrawerSnapPoint[]>(() => this.snapPoints() ?? []);
    readonly hasSnapPoints = computed(() => this.normalizedSnapPoints().length > 0);

    /** Whether a drawer nested inside this one is open. */
    readonly nestedDrawerOpen = computed(() => this.nestedDrawerCount() > 0);
    /** Number of open drawers nested inside this one. */
    readonly nestedDrawerCount = this.dialog.nestedOpenDrawerCount;
    /** The app-wide frontmost drawer's measured size (px); `0` without a provider. */
    readonly frontmostHeight = computed(() => this.provider?.frontmostHeight() ?? 0);

    /** Whether the drawer is open (read-only mirror of the composed dialog state). */
    readonly open = this.dialog.open;
    /** The active trigger's id. */
    readonly triggerId = this.dialog.triggerId;
    /** Payload of the active trigger. */
    readonly payload = this.dialog.payload;

    /** Finish a pending close after an external animation. */
    unmount(): void {
        this.dialog.unmount();
    }

    constructor() {
        inject(DestroyRef).onDestroy(() => this.openingSwipeRelease?.abort());

        watch([], () => this.initialSnapPoint.set(this.resolveDefaultSnapPoint()));

        let closeRequest: RdxDialogOpenChange | undefined;
        this.dialog.onOpenChange.subscribe((change) => {
            closeRequest = change.open ? undefined : change;
        });
        this.dialog.openChange.subscribe((open) => {
            const request = closeRequest;
            closeRequest = undefined;
            if (!open && request && this.hasSnapPoints()) {
                this.setActiveSnapPoint(this.resolveDefaultSnapPoint(), request.event, request.reason, request.trigger);
            }
        });

        // Reset live swipe progress when closed so a reopened drawer never starts mid-gesture.
        effect(() => {
            if (!this.dialog.open()) {
                untracked(() => {
                    this.swipeProgress.set(0);
                    this.openingSwipeActive.set(false);
                    this.openingSwipeDistance.set(0);
                });
            }
        });

        // Android's system back gesture is delivered as a close request, which `CloseWatcher`
        // (Chromium-only) turns into an event. Only the frontmost drawer takes it, and only on
        // Android: elsewhere Escape and nesting are already owned by the dismissal layer, and a second
        // close path there would fight it (Base UI `DrawerRoot`).
        effect((onCleanup) => {
            if (!rdxPlatform.os.android || !this.dialog.open() || this.dialog.nestedDialogOpen()) {
                return;
            }

            const win = this.document.defaultView as (Window & { CloseWatcher?: new () => CloseWatcherLike }) | null;
            const CloseWatcherCtor = win?.CloseWatcher;
            if (!CloseWatcherCtor) {
                return;
            }

            const closeWatcher = new CloseWatcherCtor();
            const handleClose = (event: Event): void => {
                if (this.dialog.open()) {
                    this.dialog.close('close-watcher', event);
                }
            };
            closeWatcher.addEventListener('close', handleClose);

            onCleanup(() => {
                closeWatcher.removeEventListener('close', handleClose);
                closeWatcher.destroy();
            });
        });

        // Register with the optional app-level provider while open so background content can react.
        effect((onCleanup) => {
            if (this.dialog.open() && this.provider) {
                onCleanup(
                    untracked(() =>
                        this.provider!.register({
                            id: this.dialog.contentId,
                            height: this.popupHeight.asReadonly(),
                            swipeProgress: this.swipeProgress.asReadonly()
                        })
                    )
                );
            }
        });
    }

    /** @internal Resume dismissal at the next fresh press or pointerless activation. */
    guardOpeningSwipeRelease(): void {
        this.openingSwipeRelease?.abort();
        const guard = new AbortController();
        this.openingSwipeRelease = guard;
        const options = { capture: true, signal: guard.signal };
        const restore = () => {
            guard.abort();
            this.openingSwipeRelease = undefined;
        };

        this.document.addEventListener('pointerdown', restore, options);
        this.document.addEventListener(
            'click',
            (event) => {
                const pointerType = 'pointerType' in event ? event.pointerType : undefined;
                if (
                    event.detail === 0 ||
                    (event.isTrusted && pointerType === '') ||
                    (rdxPlatform.os.android && pointerType && event.buttons === 1)
                ) {
                    restore();
                }
            },
            options
        );
    }

    /** @ignore */
    setActiveSnapPoint(
        value: RdxDrawerSnapPoint | null,
        event: Event,
        reason: RdxDialogOpenChangeReason = 'swipe',
        trigger?: HTMLElement
    ): boolean {
        const { eventDetails } = createCancelableChangeEventDetails(reason, event, trigger);
        this.onSnapPointChange.emit({ snapPoint: value, eventDetails });
        if (eventDetails.isCanceled()) return false;
        if (this.snapPointInput() === undefined) this.uncontrolledSnapPoint.set(value);
        this.snapPointChange.emit(value);
        return true;
    }

    private resolveDefaultSnapPoint(): RdxDrawerSnapPoint | null {
        const initial = this.defaultSnapPoint();
        return initial === undefined ? (this.normalizedSnapPoints()[0] ?? null) : initial;
    }
}
