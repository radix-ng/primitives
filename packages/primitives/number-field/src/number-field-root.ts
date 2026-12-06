import {
    booleanAttribute,
    computed,
    DestroyRef,
    Directive,
    effect,
    inject,
    input,
    model,
    numberAttribute,
    OnChanges,
    output,
    signal,
    SimpleChanges,
    untracked
} from '@angular/core';
import type { ControlValueAccessor } from '@angular/forms';
import { injectLocale } from '@radix-ng/primitives/config';
import {
    BooleanInput,
    createCancelableChangeEventDetails,
    injectId,
    NumberInput,
    provideValueAccessor,
    RdxCancelableChangeEventDetails,
    RdxFormUiControlBase,
    RdxFormUiTouchTarget,
    RdxFormValueControl,
    rdxPlatform,
    serializeNativeFormValue,
    useNativeFormControl,
    watch
} from '@radix-ng/primitives/core';
import { injectFieldRootContext, useFieldNativeValidity } from '@radix-ng/primitives/field';
import { provideNumberFieldRootContext } from './number-field-context';
import {
    DEFAULT_STEP,
    hasNumberFormatRoundingOptions,
    numberOrUndefined,
    removeFloatingPointErrors,
    toValidatedNumber,
    useNumberFormatter,
    useNumberParser
} from './number-field.utils';
import {
    Direction,
    InputMode,
    NumberFieldChangeReason,
    NumberFieldCommitReason,
    NumberFieldStep,
    REASONS
} from './types';

const INPUT_REASONS: NumberFieldChangeReason[] = [
    REASONS.inputChange,
    REASONS.inputClear,
    REASONS.inputBlur,
    REASONS.inputPaste,
    REASONS.none
];

export type RdxNumberFieldValueChangeEventDetails = RdxCancelableChangeEventDetails<NumberFieldChangeReason> & {
    direction?: Direction;
};

export interface RdxNumberFieldValueChangeEvent {
    value: number | null;
    eventDetails: RdxNumberFieldValueChangeEventDetails;
}

export interface RdxNumberFieldValueCommitEventDetails {
    reason: NumberFieldCommitReason;
    event: Event;
}

export interface RdxNumberFieldValueCommitEvent {
    value: number | null;
    eventDetails: RdxNumberFieldValueCommitEventDetails;
}

/**
 * Groups all parts of the number field and manages its state, parsing/formatting
 * and value-change logic. A single directive drives the whole family — parts read
 * signals and call methods off it through the root context.
 *
 * @see https://base-ui.com/react/components/number-field
 */
@Directive({
    selector: 'div[rdxNumberFieldRoot]',
    exportAs: 'rdxNumberFieldRoot',
    providers: [
        provideValueAccessor(RdxNumberFieldRoot),
        provideNumberFieldRootContext(() => inject(RdxNumberFieldRoot))
    ],
    host: {
        role: 'group',
        '[attr.data-disabled]': 'isDisabled() ? "" : undefined',
        '[attr.data-readonly]': 'readonly() ? "" : undefined',
        '[attr.data-required]': 'requiredState() ? "" : undefined',
        '[attr.data-invalid]': 'displayValid() === false ? "" : undefined',
        '[attr.data-valid]': 'displayValid() === true ? "" : undefined',
        '[attr.data-touched]': 'touchedState() ? "" : undefined',
        '[attr.data-dirty]': 'dirtyState() ? "" : undefined',
        '[attr.data-filled]': 'filledState() ? "" : undefined',
        '[attr.data-focused]': 'focusedState() ? "" : undefined',
        '[attr.data-scrubbing]': 'isScrubbing() ? "" : undefined'
    }
})
export class RdxNumberFieldRoot
    extends RdxFormUiControlBase
    implements RdxFormValueControl<number | null>, ControlValueAccessor, OnChanges
{
    private readonly cvaDisabled = signal(false);
    private hasExplicitValueInput = false;
    private hasCvaValue = false;
    private onChange?: (value: number | null) => void;
    private onTouched?: () => void;
    private fieldInitialValue: number | null = null;

    /** @ignore */
    readonly field = injectFieldRootContext(true);

    /** The id of the input element. */
    readonly id = input<string>(injectId('rdx-number-field-'));

    /** The minimum value of the field. */
    readonly min = input<number | undefined, NumberInput>(undefined, { transform: numberOrUndefined });

    /** The maximum value of the field. */
    readonly max = input<number | undefined, NumberInput>(undefined, { transform: numberOrUndefined });

    /**
     * Native step constraint and amount for buttons, arrow keys and scrub interactions.
     * Use `any` to disable step validation while keeping an interactive step of 1.
     * @default 1
     */
    readonly step = input<NumberFieldStep, NumberInput>(DEFAULT_STEP, {
        transform: (value) => (value === 'any' ? value : numberAttribute(value, DEFAULT_STEP))
    });

    /**
     * The step used when incrementing while the Alt key is held. Snaps to multiples of this value.
     * @default 0.1
     */
    readonly smallStep = input<number, NumberInput>(0.1, { transform: numberAttribute });

    /**
     * The step used when incrementing while the Shift key is held. Snaps to multiples of this value.
     * @default 10
     */
    readonly largeStep = input<number, NumberInput>(10, { transform: numberAttribute });

    /**
     * Whether the value should snap to the nearest step when incrementing or decrementing.
     * @default false
     */
    readonly snapOnStep = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /**
     * When `true`, direct text entry may go outside the `min`/`max` range without clamping.
     * Step interactions (arrow keys, buttons, wheel, scrub) still clamp.
     * @default false
     */
    readonly allowOutOfRange = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /**
     * Whether the value can be changed with the mouse wheel while the input is focused.
     * @default false
     */
    readonly allowWheelScrub = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /** Options used to format the input value (forwarded to `Intl.NumberFormat`). */
    readonly format = input<Intl.NumberFormatOptions>();

    /** The local parsing and formatting locale. When omitted, inherits the Radix NG or Angular locale. */
    readonly localeInput = input<string | undefined>(undefined, { alias: 'locale' });
    readonly locale = injectLocale(this.localeInput);

    /**
     * When `true`, the user cannot interact with the field.
     * @default false
     */
    readonly disabled = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /**
     * When `true`, the field is focusable but its value cannot be changed.
     * @default false
     */
    readonly readonly = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /**
     * When `true`, the user must enter a value before the owning form can be submitted.
     * @default false
     */
    readonly required = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /** Name used when serializing this field into native `FormData`. */
    readonly name = input<string>();

    /** Id of an external form that owns this field. */
    readonly form = input<string>();

    /** The uncontrolled value of the field when it is initially rendered. */
    readonly defaultValue = input<number>();

    /** The numeric form value. Use two-way `[(value)]` to accept edits into an application model. */
    readonly value = model<number | null>(null);

    /** Emitted when the value changes (during interaction or programmatically). */
    readonly onValueChange = output<RdxNumberFieldValueChangeEvent>();

    /**
     * Emitted when the value is committed: on blur after typing, or when a pointer is released
     * after scrubbing or pressing a button. Fires together with `onValueChange` for keyboard and wheel steps.
     */
    readonly onValueCommitted = output<RdxNumberFieldValueCommitEvent>();

    /** @ignore The formatted text shown in the input element. */
    readonly inputValue = signal('');

    /** @ignore Whether a scrub gesture is in progress. */
    readonly isScrubbing = signal(false);

    /** @ignore The native input element, registered by `[rdxNumberFieldInput]`. */
    readonly inputEl = signal<HTMLInputElement | undefined>(undefined);

    /** A consumer-authored number input takes precedence when present. */
    private readonly authoredNativeInput = signal<HTMLInputElement | null>(null);

    /**
     * @ignore Gate that prevents the formatted value from overwriting in-progress typing.
     * Plain field (not a signal): it is toggled imperatively inside event handlers.
     */
    allowInputSync = true;
    /** @ignore Last value produced by `setValue`, used to report the committed value. */
    lastChangedValue: number | null = null;
    /** @ignore Whether a programmatic change is awaiting a commit. */
    hasPendingCommit = false;

    /** @ignore */
    readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled() || Boolean(this.field?.disabledState()));

    /** @ignore */
    readonly requiredState = computed(() => this.required() || Boolean(this.field?.requiredState()));

    /** @ignore */
    readonly effectiveName = computed(() => this.field?.name() ?? this.name());

    /** @ignore */
    readonly invalidState = this.formUi.invalidState;
    /** @ignore */
    readonly touchedState = computed(() => this.field?.touchedState() ?? this.formUi.touchedState());
    /** @ignore */
    readonly dirtyState = computed(() => this.field?.dirtyState() ?? this.formUi.dirtyState());
    /** @ignore */
    readonly filledState = computed(() => this.field?.filledState() ?? false);
    /** @ignore */
    readonly focusedState = computed(() => this.field?.focusedState() ?? false);

    private readonly formatter = useNumberFormatter(this.locale, this.format);
    private readonly parser = useNumberParser(this.locale, this.format);

    /** @ignore The current numeric value (`null` when empty). */
    readonly currentValue = computed(() => this.value() ?? null);

    private readonly nativeFormControl = useNativeFormControl({
        name: this.effectiveName,
        form: this.form,
        disabled: this.isDisabled,
        value: this.currentValue,
        serialize: serializeNativeFormValue,
        hasNativeControl: computed(() => this.authoredNativeInput() !== null),
        input: {
            anchor: () => this.inputEl() ?? null,
            type: () => 'number',
            name: this.effectiveName,
            value: () => String(this.currentValue() ?? ''),
            min: this.min,
            max: this.max,
            step: this.step,
            required: this.requiredState,
            readOnly: this.readonly,
            onChange: (value, event) => this.handleNativeValue(value, event),
            onFocus: () => this.focusInput(),
            onInvalid: () => this.markAsTouched()
        },
        defaultValue: () => this.initialValue(),
        onReset: (value) => {
            // Reactive and template-driven forms use their own reset baseline.
            if (!this.resetNgControl(undefined)) this.value.set(value);
            this.reset();
        }
    });

    /** @ignore */
    readonly minWithDefault = computed(() => this.min() ?? Number.MIN_SAFE_INTEGER);
    /** @ignore */
    readonly maxWithDefault = computed(() => this.max() ?? Number.MAX_SAFE_INTEGER);
    /** @ignore */
    readonly minWithZeroDefault = computed(() => this.min() ?? 0);

    /** @ignore Whether incrementing further is a no-op (value already at max). */
    readonly isIncrementDisabled = computed(() => {
        const value = this.currentValue();
        return value != null && value >= this.maxWithDefault();
    });
    /** @ignore Whether decrementing further is a no-op (value already at min). */
    readonly isDecrementDisabled = computed(() => {
        const value = this.currentValue();
        return value != null && value <= this.minWithDefault();
    });

    /** @ignore Software-keyboard hint based on whether the format allows fractional digits. */
    readonly inputMode = computed<InputMode>(() => {
        if (rdxPlatform.os.ios) {
            // iOS's numeric software keyboard has no minus key, so a range that allows negative
            // values has to fall back to the default keyboard. Otherwise "decimal" is the best fit:
            // unlike "numeric", it at least offers a decimal separator (Base UI `NumberFieldRoot`).
            return this.minWithDefault() < 0 ? 'text' : 'decimal';
        }
        const hasDecimals = (this.formatter().resolvedOptions().maximumFractionDigits ?? 0) > 0;
        return hasDecimals ? 'decimal' : 'numeric';
    });

    constructor() {
        super();

        watch([], () => {
            this.fieldInitialValue = this.initialValue();
            this.value.set(this.fieldInitialValue);
        });

        // Keep the visible input in sync with the value whenever it changes externally or the
        // formatting options change. Skipped while the user is typing (`allowInputSync === false`).
        effect(() => {
            const formatted = this.formatNumber(this.currentValue());
            untracked(() => {
                if (this.allowInputSync && this.inputValue() !== formatted) {
                    this.inputValue.set(formatted);
                }
            });
        });

        const field = this.field;
        if (field) {
            const focusTarget = () => (this.isDisabled() ? null : (this.inputEl() ?? null));
            const unregister = field.registerControlState({
                filled: () => this.currentValue() !== null,
                blurred: this.formUi.touchedState,
                changed: this.formUi.dirtyState,
                ownsNativeEdit: (target) => target === this.inputEl() || target === this.authoredNativeInput(),
                ...useFieldNativeValidity(
                    () => {
                        const element = this.authoredNativeInput() ?? this.nativeFormControl.inputElement();
                        return element ? [{ element, focusTarget, participates: () => true }] : [];
                    },
                    focusTarget,
                    ['badInput', 'customError', 'rangeOverflow', 'rangeUnderflow', 'stepMismatch', 'valueMissing']
                )
            });
            watch([this.currentValue], () => field.notifyEdited(), { defer: true });
            inject(DestroyRef).onDestroy(unregister);
        }
    }

    /** @ignore */
    // eslint-disable-next-line no-restricted-syntax -- Observe initial model input presence, including null (ADR 0071).
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['value']?.currentValue !== undefined) this.hasExplicitValueInput = true;
    }

    private initialValue(): number | null {
        const value = this.currentValue();
        return this.hasExplicitValueInput || this.hasCvaValue || value !== null ? value : (this.defaultValue() ?? null);
    }

    /** @ignore Formats a numeric value to its display string (empty for `null`/`NaN`). */
    formatNumber(value: number | null): string {
        if (value === null || Number.isNaN(value)) {
            return '';
        }
        return this.formatter().format(value);
    }

    /** @ignore Parses a display string to a number, returning `null` when not parseable. */
    parseNumber(text: string): number | null {
        const parsed = this.parser().parse(text);
        return Number.isNaN(parsed) ? null : parsed;
    }

    /** @ignore Whether `text` is a valid partial number for the current locale and bounds. */
    isValidPartial(text: string): boolean {
        if (this.allowOutOfRange()) return this.parser().isValidPartialNumber(text);
        return this.parser().isValidPartialNumber(text, this.min(), this.max());
    }

    /** @ignore The step magnitude for an interaction, honouring Alt (small) and Shift (large). */
    getStepAmount(event?: { altKey?: boolean; shiftKey?: boolean }): number {
        if (event?.altKey) {
            return this.smallStep();
        }
        if (event?.shiftKey) {
            return this.largeStep();
        }
        const step = this.step();
        return step === 'any' ? DEFAULT_STEP : step;
    }

    /** @ignore Registers the native input element. */
    registerInput(el: HTMLInputElement | undefined): void {
        this.inputEl.set(el);
    }

    /** @ignore Places the caret before focusing the input from another part. */
    focusInput(): void {
        const input = this.inputEl();
        if (input) {
            const end = input.value.length;
            input.setSelectionRange(end, end);
            input.focus();
        }
    }

    /** @ignore Registers the optional native constraint/autofill input. */
    registerNativeInput(el: HTMLInputElement): () => void {
        this.authoredNativeInput.set(el);
        return () => {
            if (this.authoredNativeInput() === el) this.authoredNativeInput.set(null);
        };
    }

    /** @ignore Accepts the browser's locale-independent number value. */
    handleNativeValue(value: string, event: Event): void {
        if (event.defaultPrevented || this.isDisabled() || this.readonly()) return;

        const number = value === '' ? NaN : Number(value);
        this.setValue(Number.isNaN(number) ? null : number, REASONS.none, event);
    }

    /** @ignore Sets the displayed text without changing the numeric value. */
    setInputValue(text: string): void {
        this.inputValue.set(text);
    }

    /**
     * @ignore Mark the field touched — CVA for Reactive forms, plus the `touched` model + `touch`
     * output for Signal Forms.
     */
    markAsTouched(): void {
        this.field?.setTouched(true);
        this.formUi.markAsTouched();
    }

    /** @ignore Bridge the CVA into `markAsTouched` (dual). */
    protected override formUiTouchTarget(): RdxFormUiTouchTarget {
        return { markAsTouched: () => this.onTouched?.() };
    }

    /** @ignore Write a form-owned value without reporting an edit back to the form. */
    writeValue(value: number | null): void {
        this.hasCvaValue = true;
        untracked(() => {
            this.value.set(value ?? null);
            this.resetDraft();
        });
    }

    /** @ignore */
    registerOnChange(fn: (value: number | null) => void): void {
        this.onChange = fn;
    }

    /** @ignore */
    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    /** @ignore */
    setDisabledState(disabled: boolean): void {
        this.cvaDisabled.set(disabled);
    }

    /** @ignore */
    override reset(): void {
        super.reset();
        this.resetDraft();
        this.fieldInitialValue = this.currentValue();
        this.field?.setDirty(false);
        this.field?.setTouched(false);
    }

    private resetDraft(): void {
        this.allowInputSync = true;
        this.hasPendingCommit = false;
        this.lastChangedValue = null;
        this.setInputValue(this.formatNumber(this.currentValue()));
    }

    /** @ignore Finishes a text edit when the visible input blurs. */
    commitInput(event: FocusEvent): void {
        const hadManualInput = !this.allowInputSync;
        const hadPendingCommit = this.hasPendingCommit;
        this.allowInputSync = true;

        const current = this.currentValue();
        const text = this.inputValue();
        if (text.trim() === '') {
            const result = this.updateValue(null, REASONS.inputClear, event);
            if (result !== 'canceled' && (hadManualInput || hadPendingCommit || current !== null)) {
                this.commitValue(null, REASONS.inputClear, event);
            }
            return;
        }

        // A synced field may display rounded or compact text. Only a manual draft is parsed.
        let candidate = hadManualInput ? this.parseNumber(text) : current;
        if (hadManualInput && candidate === null) {
            return;
        }
        const format = this.format();
        if (candidate !== null && hasNumberFormatRoundingOptions(format)) {
            candidate = removeFloatingPointErrors(candidate, this.locale(), format);
        }

        const shouldUpdate = candidate !== current && !Number.isNaN(candidate);
        if (shouldUpdate && this.updateValue(candidate, REASONS.inputBlur, event) === 'canceled') {
            return;
        }

        const committed = shouldUpdate ? this.lastChangedValue : candidate;
        if (hadManualInput || shouldUpdate || hadPendingCommit) {
            this.commitValue(committed, REASONS.inputBlur, event);
        }

        const formatted = this.formatNumber(committed);
        if (this.inputValue() !== formatted) {
            this.setInputValue(formatted);
        }
    }

    /**
     * @ignore
     * Validates and applies a candidate value, emitting `onValueChange` when it changes.
     * Returns whether a change was fired.
     */
    setValue(
        unvalidatedValue: number | null,
        reason: NumberFieldChangeReason,
        event?: Event,
        direction?: Direction
    ): boolean {
        return this.updateValue(unvalidatedValue, reason, event, direction) === 'changed';
    }

    private updateValue(
        unvalidatedValue: number | null,
        reason: NumberFieldChangeReason,
        event?: Event,
        direction?: Direction
    ): 'changed' | 'unchanged' | 'canceled' {
        const keyState = event as (Event & { altKey?: boolean; shiftKey?: boolean }) | undefined;
        // Step interactions always clamp; direct text entry may go out of range when allowed.
        const shouldClamp = !this.allowOutOfRange() || !INPUT_REASONS.includes(reason);

        const validatedValue = toValidatedNumber(unvalidatedValue, {
            step: direction ? this.getStepAmount(keyState) * direction : undefined,
            minWithDefault: this.minWithDefault(),
            maxWithDefault: this.maxWithDefault(),
            minWithZeroDefault: this.minWithZeroDefault(),
            format: this.format(),
            locale: this.locale(),
            snapOnStep: this.snapOnStep(),
            small: keyState?.altKey ?? false,
            clamp: shouldClamp
        });

        const value = this.currentValue();
        const isInputReason = INPUT_REASONS.includes(reason);
        const shouldFireChange =
            validatedValue !== value ||
            (isInputReason && (unvalidatedValue !== value || this.allowInputSync === false));

        if (shouldFireChange) {
            const trigger = event?.currentTarget instanceof HTMLElement ? event.currentTarget : undefined;
            const { eventDetails } = createCancelableChangeEventDetails(
                reason,
                event ?? new Event('number-field.value-change'),
                trigger
            );
            this.onValueChange.emit({
                value: validatedValue,
                eventDetails: Object.assign(eventDetails, { direction })
            });
            if (eventDetails.isCanceled()) {
                return 'canceled';
            }

            this.applyValue(validatedValue);
            this.hasPendingCommit = true;
        }

        this.lastChangedValue = validatedValue;

        if (this.allowInputSync) {
            this.setInputValue(this.formatNumber(validatedValue));
        }

        return shouldFireChange ? 'changed' : 'unchanged';
    }

    /**
     * @ignore
     * Increments (or decrements) the value by `amount * direction`, starting from `currentValue`
     * when supplied (the live, possibly-dirty input value) or the committed value otherwise.
     */
    incrementValue(
        amount: number,
        params: { direction: Direction; currentValue?: number | null; event?: Event; reason: NumberFieldChangeReason }
    ): boolean {
        const prev = params.currentValue == null ? this.currentValue() : params.currentValue;
        if (prev === null) {
            return this.setValue(0, params.reason, params.event);
        }
        return this.setValue(prev + amount * params.direction, params.reason, params.event, params.direction);
    }

    /** @ignore Emits the committed value at the end of an interaction. */
    commitValue(value: number | null, reason: NumberFieldCommitReason, event: Event): void {
        this.hasPendingCommit = false;
        this.onValueCommitted.emit({ value, eventDetails: { reason, event } });
    }

    private applyValue(value: number | null): void {
        this.value.set(value);
        this.onChange?.(value);
        this.formUi.markDirty();
        this.field?.setDirty(value !== this.fieldInitialValue);
    }
}
