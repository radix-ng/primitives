import {
    computed,
    DestroyRef,
    Directive,
    effect,
    ElementRef,
    inject,
    input,
    numberAttribute,
    Renderer2,
    signal
} from '@angular/core';
import { NumberInput, rdxPlatform } from '@radix-ng/primitives/core';
import { injectNumberFieldRootContext } from './number-field-context';
import { provideNumberFieldScrubAreaContext, RdxNumberFieldScrubAreaContext } from './number-field-scrub-area-context';
import { numberOrUndefined } from './number-field.utils';

type ScrubDirection = 'horizontal' | 'vertical';

/** Calculates the viewport rect the virtual cursor loops within. */
function getViewportRect(teleportDistance: number | undefined, scrubAreaEl: HTMLElement) {
    const win = scrubAreaEl.ownerDocument.defaultView ?? window;
    const rect = scrubAreaEl.getBoundingClientRect();

    if (rect && teleportDistance != null) {
        return {
            x: rect.left - teleportDistance / 2,
            y: rect.top - teleportDistance / 2,
            width: rect.right + teleportDistance / 2,
            height: rect.bottom + teleportDistance / 2
        };
    }

    const vV = win.visualViewport;
    if (vV) {
        return { x: vV.offsetLeft, y: vV.offsetTop, width: vV.offsetLeft + vV.width, height: vV.offsetTop + vV.height };
    }

    return {
        x: 0,
        y: 0,
        width: win.document.documentElement.clientWidth,
        height: win.document.documentElement.clientHeight
    };
}

/**
 * An interactive area where the user can click and drag to change the field value.
 * Uses the Pointer Lock API for continuous dragging (disabled in Safari to avoid layout shift).
 *
 * @see https://base-ui.com/react/components/number-field
 */
@Directive({
    selector: '[rdxNumberFieldScrubArea]',
    exportAs: 'rdxNumberFieldScrubArea',
    providers: [provideNumberFieldScrubAreaContext(() => inject(RdxNumberFieldScrubArea).context)],
    host: {
        role: 'presentation',
        '[style.touch-action]': '"none"',
        '[style.user-select]': '"none"',
        '[style.-webkit-user-select]': '"none"',
        '[attr.data-disabled]': 'rootContext.isDisabled() ? "" : undefined',
        '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
        '[attr.data-scrubbing]': 'isScrubbing() ? "" : undefined',
        '(pointerdown)': 'onPointerDown($event)',
        '(touchstart)': 'onTouchStart($event)'
    }
})
export class RdxNumberFieldScrubArea {
    protected readonly rootContext = injectNumberFieldRootContext();

    /**
     * The direction the cursor must move to change the value.
     * @default 'horizontal'
     */
    readonly direction = input<ScrubDirection>('horizontal');

    /**
     * How many pixels the cursor must move before the value changes. Higher is less sensitive.
     * @default 2
     */
    readonly pixelSensitivity = input<number, NumberInput>(2, { transform: numberAttribute });

    /**
     * If set, the distance the cursor may move from the scrub area center before it loops back.
     */
    readonly teleportDistance = input<number | undefined, NumberInput>(undefined, { transform: numberOrUndefined });

    protected readonly isScrubbing = signal(false);
    private readonly isTouchInput = signal(false);
    private readonly isPointerLockDenied = signal(false);
    private readonly cursorEl = signal<HTMLElement | null>(null);

    private readonly scrubAreaEl = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    private stopScrubbing?: () => void;
    private nativeClickReceived = false;
    private clickTimer?: number;
    private virtualCursorCoords = { x: 0, y: 0 };
    private visualScale = 1;

    /** @ignore Exposed to the scrub-area context provider. */
    readonly context: RdxNumberFieldScrubAreaContext = {
        isScrubbing: this.isScrubbing.asReadonly(),
        isTouchInput: this.isTouchInput.asReadonly(),
        isPointerLockDenied: this.isPointerLockDenied.asReadonly(),
        registerCursor: (el) => this.cursorEl.set(el)
    };

    private readonly canScrub = computed(() => !this.rootContext.isDisabled() && !this.rootContext.readonly());

    constructor() {
        const unlistenClick = inject(Renderer2).listen(
            this.scrubAreaEl,
            'click',
            () => {
                this.nativeClickReceived = true;
            },
            { capture: true }
        );
        inject(DestroyRef).onDestroy(() => {
            this.stopScrubbing?.();
            this.scrubAreaEl.ownerDocument.defaultView?.clearTimeout(this.clickTimer);
            unlistenClick();
        });

        effect(() => {
            if (!this.rootContext.inputEl() || !this.canScrub()) this.stopScrubbing?.();
        });
    }

    async onPointerDown(event: PointerEvent): Promise<void> {
        const root = this.rootContext;
        if (event.defaultPrevented || event.button !== 0 || !this.canScrub() || !root.inputEl() || root.isScrubbing()) {
            return;
        }

        const isTouch = event.pointerType === 'touch';
        const requestLock = !isTouch && !rdxPlatform.engine.webkit;
        this.isTouchInput.set(isTouch);

        if (event.pointerType === 'mouse') {
            event.preventDefault();
            root.focusInput();
        }

        const stop = this.beginScrubbing(event, requestLock);
        if (!requestLock) return;

        // WebKit causes significant layout shift with the native pointer-lock message.
        try {
            await this.scrubAreaEl.ownerDocument.body.requestPointerLock();
            if (this.stopScrubbing === stop) this.isPointerLockDenied.set(false);
            else if (!root.isScrubbing()) this.releasePointerLock();
        } catch {
            if (this.stopScrubbing === stop) this.isPointerLockDenied.set(true);
        }
    }

    private beginScrubbing(start: PointerEvent, requestLock: boolean): () => void {
        const root = this.rootContext;
        const win = this.scrubAreaEl.ownerDocument.defaultView ?? window;
        const viewport = win.visualViewport;
        const listeners = new AbortController();
        const capture = { capture: true, signal: listeners.signal };
        // A fast pointerup can arrive before Angular renders the scrubbing state.
        let cumulativeDelta = 0;
        let didMove = false;
        let releaseTimer: number | undefined;

        const stop = () => {
            listeners.abort();
            win.clearTimeout(releaseTimer);
            this.stopScrubbing = undefined;
            this.isScrubbing.set(false);
            root.isScrubbing.set(false);
            if (requestLock) this.releasePointerLock();
        };
        this.stopScrubbing = stop;
        win.clearTimeout(this.clickTimer);
        this.nativeClickReceived = false;
        this.isPointerLockDenied.set(false);
        this.isScrubbing.set(true);
        root.isScrubbing.set(true);
        this.visualScale = viewport?.scale ?? 1;
        this.positionCursor(start);

        win.addEventListener(
            'pointermove',
            (event) => {
                if (event.pointerId !== start.pointerId) return;
                event.preventDefault();
                this.onScrub(event);

                const vertical = this.direction() === 'vertical';
                const movement = vertical ? -event.movementY : event.movementX;
                cumulativeDelta += movement;
                if (Math.abs(cumulativeDelta) < this.pixelSensitivity()) return;
                cumulativeDelta = 0;
                didMove = true;
                const amount = movement * root.getStepAmount(event);
                if (amount === 0) return;

                root.allowInputSync = true;
                root.incrementValue(Math.abs(amount), { direction: amount > 0 ? 1 : -1, event, reason: 'scrub' });
            },
            capture
        );
        win.addEventListener(
            'pointerup',
            (event) => {
                if (event.pointerId !== start.pointerId) return;
                listeners.abort();
                const finish = () => {
                    stop();
                    if (!didMove && start.target) {
                        // The native click follows pointerup. Pointer lock may retarget it away from this area.
                        this.clickTimer = win.setTimeout(() => {
                            if (!this.nativeClickReceived) {
                                start.target?.dispatchEvent(
                                    new win.MouseEvent('click', { bubbles: true, cancelable: true })
                                );
                            }
                        }, 0);
                    }
                    root.commitValue(root.currentValue(), 'scrub', event);
                };
                // Firefox needs a short delay to release pointer lock after a soft click.
                if (requestLock && rdxPlatform.engine.gecko) releaseTimer = win.setTimeout(finish, 20);
                else finish();
            },
            capture
        );
        win.addEventListener(
            'pointercancel',
            (event) => {
                if (event.pointerId === start.pointerId) stop();
            },
            capture
        );
        viewport?.addEventListener('resize', () => (this.visualScale = viewport.scale), { signal: listeners.signal });
        return stop;
    }

    private releasePointerLock(): void {
        const document = this.scrubAreaEl.ownerDocument;
        if (document.pointerLockElement === document.body) document.exitPointerLock();
    }

    onTouchStart(event: TouchEvent): void {
        if (!this.canScrub()) {
            return;
        }
        // Prevent scrolling using touch input when scrubbing.
        if (event.touches.length === 1) {
            event.preventDefault();
        }
    }

    private onScrub(event: PointerEvent): void {
        const cursor = this.cursorEl();
        if (!cursor) {
            return;
        }

        const rect = getViewportRect(this.teleportDistance(), this.scrubAreaEl);
        const coords = this.virtualCursorCoords;
        const newCoords = { x: Math.round(coords.x + event.movementX), y: Math.round(coords.y + event.movementY) };

        const cursorWidth = cursor.offsetWidth;
        const cursorHeight = cursor.offsetHeight;

        if (newCoords.x + cursorWidth / 2 < rect.x) {
            newCoords.x = rect.width - cursorWidth / 2;
        } else if (newCoords.x + cursorWidth / 2 > rect.width) {
            newCoords.x = rect.x - cursorWidth / 2;
        }

        if (newCoords.y + cursorHeight / 2 < rect.y) {
            newCoords.y = rect.height - cursorHeight / 2;
        } else if (newCoords.y + cursorHeight / 2 > rect.height) {
            newCoords.y = rect.y - cursorHeight / 2;
        }

        this.virtualCursorCoords = newCoords;
        this.updateCursorTransform(newCoords.x, newCoords.y);
    }

    private positionCursor(event: PointerEvent): void {
        const cursor = this.cursorEl();
        if (!cursor) {
            return;
        }

        const initialCoords = {
            x: event.clientX - cursor.offsetWidth / 2,
            y: event.clientY - cursor.offsetHeight / 2
        };
        this.virtualCursorCoords = initialCoords;
        this.updateCursorTransform(initialCoords.x, initialCoords.y);
    }

    private updateCursorTransform(x: number, y: number): void {
        const cursor = this.cursorEl();
        if (cursor) {
            cursor.style.transform = `translate3d(${x}px,${y}px,0) scale(${1 / this.visualScale})`;
        }
    }
}
