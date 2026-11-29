import { computed, DestroyRef, inject, numberAttribute, signal, Signal } from '@angular/core';
import { NumberFormatter, NumberParser } from '@internationalized/number';
import { clamp, NumberInput } from '@radix-ng/primitives/core';

/**
 * Coerces an optional numeric input, returning `undefined` for nullish/empty/non-numeric values.
 * Unlike `numberAttribute`, `numberOrUndefined(undefined)` is `undefined` (not `NaN`), so an unset
 * `[min]`/`[max]` does not poison clamping.
 */
export function numberOrUndefined(value: NumberInput): number | undefined {
    if (value == null || value === '') {
        return undefined;
    }
    const parsed = numberAttribute(value);
    return Number.isNaN(parsed) ? undefined : parsed;
}

/** Default step used when no `step` is provided. */
export const DEFAULT_STEP = 1;
/** Delay between auto-repeat ticks while holding an increment/decrement button. */
export const CHANGE_VALUE_TICK_DELAY = 60;
/** Delay before auto-repeat starts while holding an increment/decrement button. */
export const START_AUTO_CHANGE_DELAY = 400;
/** Pointer travel (px) that cancels a hold, treating the gesture as a scroll. */
export const SCROLLING_POINTER_MOVE_DISTANCE = 8;

const TOUCH_HOLD_DELAY = 50;
const TOUCH_HOLD_MAX_MOVES = 3;

const STEP_EPSILON_FACTOR = 1e-10;
const MAX_FLOATING_POINT_CLEANUP_DELTA = 1e-10;

/** Reactive `Intl`-backed formatter built from the current locale and format options. */
export function useNumberFormatter(
    locale: Signal<string>,
    options: Signal<Intl.NumberFormatOptions | undefined> = signal({})
): Signal<NumberFormatter> {
    return computed(() => new NumberFormatter(locale(), options() ?? {}));
}

/** Reactive `Intl`-backed parser built from the current locale and format options. */
export function useNumberParser(
    locale: Signal<string>,
    options: Signal<Intl.NumberFormatOptions | undefined> = signal({})
): Signal<NumberParser> {
    return computed(() => new NumberParser(locale(), options() ?? {}));
}

/** Whether the format options would cause `Intl.NumberFormat` to round the value. */
export function hasNumberFormatRoundingOptions(format?: Intl.NumberFormatOptions): boolean {
    const opts = format as (Intl.NumberFormatOptions & Record<string, unknown>) | undefined;
    return !!(
        opts &&
        (opts.maximumFractionDigits != null ||
            opts.minimumFractionDigits != null ||
            opts.maximumSignificantDigits != null ||
            opts.minimumSignificantDigits != null ||
            opts['roundingIncrement'] != null ||
            opts['roundingMode'] != null ||
            opts['roundingPriority'] != null)
    );
}

/**
 * Applies explicit rounding options or removes arithmetic noise within a bounded tolerance.
 */
export function removeFloatingPointErrors(value: number, locale: string, format?: Intl.NumberFormatOptions): number {
    if (!Number.isFinite(value)) {
        return value;
    }

    if (!hasNumberFormatRoundingOptions(format)) {
        const roundedValue = Number(value.toPrecision(15));
        const tolerance = Math.min(Number.EPSILON * Math.max(1, Math.abs(value)), MAX_FLOATING_POINT_CLEANUP_DELTA);
        return Math.abs(roundedValue - value) <= tolerance ? roundedValue : value;
    }

    const formatter = new NumberFormatter('en-US', {
        ...format,
        // These options alter only display decoration, not numeric rounding.
        signDisplay: 'auto',
        currencySign: 'standard',
        notation: format!.notation === 'compact' ? 'standard' : format!.notation,
        useGrouping: false
    });
    const roundedText = formatter.format(value);
    const roundedValue = new NumberParser('en-US', format ?? {}).parse(roundedText);

    if (Number.isNaN(roundedValue)) {
        return value;
    }

    return formatter.format(roundedValue) === roundedText ? roundedValue : value;
}

function snapToStep(
    value: number,
    base: number,
    step: number,
    mode: 'directional' | 'nearest' = 'directional'
): number {
    const stepSize = Math.abs(step);
    const direction = Math.sign(step);
    const tolerance = stepSize * STEP_EPSILON_FACTOR * direction;
    const rawSteps = value - base + tolerance;

    if (mode === 'nearest') {
        return base + Math.round(rawSteps / step) * step;
    }

    const snappedSteps = direction > 0 ? Math.floor(rawSteps / stepSize) : Math.ceil(rawSteps / stepSize);
    return base + snappedSteps * stepSize;
}

export interface ValidateOptions {
    step: number | undefined;
    minWithDefault: number;
    maxWithDefault: number;
    minWithZeroDefault: number;
    format: Intl.NumberFormatOptions | undefined;
    locale: string;
    snapOnStep: boolean;
    small: boolean;
    clamp: boolean;
}

/**
 * Snaps (optionally), clamps (optionally) and rounds an unvalidated value, mirroring
 * Base UI's `toValidatedNumber`. Snapping happens before clamping so non-step-aligned
 * boundaries stay reachable.
 */
export function toValidatedNumber(value: number | null, options: ValidateOptions): number | null {
    if (value === null) {
        return value;
    }

    const { step, minWithDefault, maxWithDefault, minWithZeroDefault, format, locale, snapOnStep, small } = options;

    let nextValue = value;

    if (step != null && snapOnStep && step !== 0) {
        const base = small || minWithDefault === Number.MIN_SAFE_INTEGER ? minWithZeroDefault : minWithDefault;
        nextValue = snapToStep(nextValue, base, step, small ? 'nearest' : 'directional');
    }

    if (options.clamp) {
        nextValue = clamp(nextValue, minWithDefault, maxWithDefault);
    }

    // Parsed numbers already carry the precision supplied by the user. Cleanup is only needed
    // after stepping arithmetic or when the consumer requests rounding.
    if (step == null && !hasNumberFormatRoundingOptions(format)) {
        return nextValue;
    }

    const roundedValue = removeFloatingPointErrors(nextValue, locale, format);
    return options.clamp ? clamp(roundedValue, minWithDefault, maxWithDefault) : roundedValue;
}

export interface PressAndHoldOptions {
    /** Whether interaction is currently blocked (disabled or read-only). */
    disabled: () => boolean;
    /** Delay before the first auto-repeat tick. */
    startDelay: number;
    /** Delay between subsequent auto-repeat ticks. */
    tickDelay: number;
    /** Pointer travel (px) that cancels the hold as a scroll. */
    scrollDistance: number;
    /** Runs on each tick; return `false` to stop auto-repeating (e.g. a bound was hit). */
    tick: (event: MouseEvent) => boolean | void;
    /** Runs once when an active step or hold is released. */
    onStop?: (event: PointerEvent) => void;
}

export interface PressAndHold {
    readonly isPressing: Signal<boolean>;
    onPointerDown(event: PointerEvent): void;
    /** Whether the pointer already stepped before this click. */
    shouldSkipClick(event: MouseEvent): boolean;
}

/**
 * Pointer press-and-hold with auto-repeat, modelled on Base UI's `usePressAndHold`.
 * Must be called in an injection context — it registers cleanup via `DestroyRef`.
 */
export function createPressAndHold(options: PressAndHoldOptions): PressAndHold {
    const destroyRef = inject(DestroyRef);
    const isPressing = signal(false);
    let cancelPress: (() => void) | undefined;
    let handledPointerClick = false;

    destroyRef.onDestroy(() => cancelPress?.());

    return {
        isPressing: isPressing.asReadonly(),
        shouldSkipClick: (event) => event.detail !== 0 && handledPointerClick,
        onPointerDown(event: PointerEvent) {
            if (options.disabled() || isPressing()) return;
            const button = event.currentTarget as HTMLElement;
            const win = button.ownerDocument.defaultView;
            if (!win) return;

            const touch = event.pointerType === 'touch' || event.pointerType === 'pen';
            const listeners = new AbortController();
            const capture = { capture: true, signal: listeners.signal };
            let timer: number | undefined;
            let touchMoves = 0;
            handledPointerClick = false;
            isPressing.set(true);

            const stopRepeating = () => win.clearTimeout(timer);
            const cleanup = () => {
                stopRepeating();
                listeners.abort();
                isPressing.set(false);
                cancelPress = undefined;
            };
            cancelPress = cleanup;

            const start = (trigger: MouseEvent) => {
                stopRepeating();
                if (options.disabled()) return;
                handledPointerClick = true;
                const repeat = () => {
                    if (!options.disabled() && options.tick(trigger) !== false) {
                        timer = win.setTimeout(repeat, options.tickDelay);
                    }
                };
                if (options.tick(trigger) !== false) {
                    timer = win.setTimeout(repeat, options.startDelay + options.tickDelay);
                }
            };

            win.addEventListener(
                'pointerup',
                (up) => {
                    if (up.pointerId !== event.pointerId) return;
                    cleanup();
                    if (handledPointerClick) options.onStop?.(up);
                },
                capture
            );
            win.addEventListener(
                'pointercancel',
                (cancel) => {
                    if (cancel.pointerId === event.pointerId) cleanup();
                },
                capture
            );
            if (touch) {
                win.addEventListener(
                    'pointermove',
                    (move) => {
                        if (move.pointerId !== event.pointerId) return;
                        touchMoves += 1;
                        const distance = Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY);
                        if (
                            distance > options.scrollDistance ||
                            (!handledPointerClick && touchMoves >= TOUCH_HOLD_MAX_MOVES)
                        ) {
                            stopRepeating();
                        }
                    },
                    capture
                );
                timer = win.setTimeout(() => start(event), TOUCH_HOLD_DELAY);
            } else {
                button.addEventListener('mouseleave', stopRepeating, { signal: listeners.signal });
                button.addEventListener('mouseenter', start, { signal: listeners.signal });
                event.preventDefault();
                start(event);
            }
        }
    };
}
