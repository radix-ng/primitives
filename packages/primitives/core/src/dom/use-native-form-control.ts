import { isPlatformBrowser } from '@angular/common';
import {
    afterEveryRender,
    afterNextRender,
    DestroyRef,
    effect,
    ElementRef,
    inject,
    PLATFORM_ID,
    Signal,
    signal,
    untracked
} from '@angular/core';
import { autoUpdate } from '@floating-ui/dom';
import { itemToStringValue as defaultItemToStringValue } from '../item-helpers';

/** Angular callback counterpart of a ref to a generated native input. Called with null on cleanup. */
export type RdxNativeInputRef = (input: HTMLInputElement | null) => void;

/** @internal A persistent, visually hidden input for autofill, validation and native focus. */
export interface RdxNativeFormInputOptions {
    /** Visible control whose bounds anchor the browser's native validation message. */
    anchor?: () => HTMLElement | null;
    type: () => 'text' | 'number' | 'hidden' | 'checkbox';
    /** A consumer-authored input can take over the primary input without suppressing fallback entries. */
    enabled?: () => boolean;
    name: () => string | undefined;
    value: () => string;
    checked?: () => boolean;
    id?: () => string | undefined;
    autoComplete?: () => string | undefined;
    required?: () => boolean;
    readOnly?: () => boolean;
    min?: () => number | undefined;
    max?: () => number | undefined;
    step?: () => number | 'any' | undefined;
    ref?: () => RdxNativeInputRef | undefined;
    onChange?: (value: string, event: Event) => void | Promise<void>;
    onClick?: (input: HTMLInputElement, event: MouseEvent) => void;
    onFocus?: (event: FocusEvent) => void;
    onInvalid?: (event: Event) => void;
}

/** Configuration for a composite control that participates in a native HTML form. */
export interface RdxNativeFormControlOptions<T> {
    /** Form-field name. No value is contributed while it is absent. */
    readonly name: Signal<string | undefined>;
    /** Optional id of an external owning form. */
    readonly form: Signal<string | undefined>;
    /** Disabled controls are excluded from successful form controls. */
    readonly disabled: Signal<boolean>;
    /** Current control value, used when the form constructs `FormData`. */
    readonly value?: Signal<T>;
    /** Converts a value to one or more form entries. Omit for controls with their own native inputs. */
    readonly serialize?: (value: T) => readonly string[];
    /** Whether a consumer-rendered native input currently owns serialization. */
    readonly hasNativeControl?: Signal<boolean>;
    /** Synchronizes a consumer-rendered native control immediately before an imperative submit. */
    readonly syncNativeControl?: () => void;
    /** Value restored by a native form reset. Captured once after inputs bind. */
    readonly defaultValue?: () => T;
    /** Contextual form that can reset the control when there is no native form owner. */
    readonly resetFormFallback?: () => HTMLFormElement | null;
    /** Applies the captured default in the next task, after native reset and its default action finish. */
    readonly onReset?: (value: T) => void;
    /** Optional persistent input. When named, it submits instead of duplicating generated entries. */
    readonly input?: RdxNativeFormInputOptions;
}

/** Imperative operations needed by controls that submit immediately after a value change. */
export interface RdxNativeFormControl {
    /** The generated persistent input; null on the server, before hydration and after destruction. */
    readonly inputElement: Signal<HTMLInputElement | null>;
    /** The current owning form, including an external form selected by the `form` input. */
    ownerForm(): HTMLFormElement | null;
    /** Synchronizes generated/native controls with the current signals. */
    sync(): void;
    /** Synchronizes the value and requests submission from the owning form. */
    requestSubmit(): void;
}

/**
 * Converts a scalar or array model to HTML form values. `null` and `undefined` represent no
 * successful control. By default arrays become repeated entries. An explicit selection mode lets
 * controls serialize an array-valued single item without flattening it.
 */
export function serializeNativeFormValue<Value = unknown>(
    value: Value | readonly Value[] | null | undefined,
    itemToStringValue: (entry: Value) => string = defaultItemToStringValue,
    options: { multiple?: boolean } = {}
): readonly string[] {
    const values: readonly (Value | null | undefined)[] =
        (options.multiple ?? Array.isArray(value)) && Array.isArray(value)
            ? value
            : [value as Value | null | undefined];
    return values.flatMap((entry) => (entry == null ? [] : [itemToStringValue(entry)]));
}

/** @internal An explicit form attribute takes precedence even when the form does not exist. */
export function hasNoNativeFormOwner(control: Pick<HTMLInputElement, 'form' | 'hasAttribute'>): boolean {
    return control.form === null && !control.hasAttribute('form');
}

/** @internal Reconcile state after the owning form has finished an accepted native reset. */
export function useNativeFormReset(ownerForm: () => HTMLFormElement | null, reset: () => void): void {
    const document = inject<ElementRef<Node>>(ElementRef).nativeElement.ownerDocument;
    if (!document || !isPlatformBrowser(inject(PLATFORM_ID))) return;

    const pending = new Set<ReturnType<typeof setTimeout>>();
    const onReset = (event: Event) => {
        if (event.target !== ownerForm()) return;

        // WebKit can flush microtasks before the reset default action and later listeners.
        const timer = setTimeout(() => {
            pending.delete(timer);
            if (!event.defaultPrevented) untracked(reset);
        }, 0);
        pending.add(timer);
    };
    document.addEventListener('reset', onReset, true);
    inject(DestroyRef).onDestroy(() => {
        document.removeEventListener('reset', onReset, true);
        pending.forEach(clearTimeout);
    });
}

const NOOP_NATIVE_FORM_CONTROL: RdxNativeFormControl = {
    inputElement: signal<HTMLInputElement | null>(null).asReadonly(),
    ownerForm: () => null,
    sync: () => undefined,
    requestSubmit: () => undefined
};

/**
 * Adds native form semantics to a composite control, rendering hidden inputs only when the control
 * has no native successful control of its own.
 *
 * A hidden input is necessary for a headless root to enter the platform's successful-controls tree
 * (including older engines that do not dispatch `formdata` for `new FormData(form)`). One input is
 * created per serialized value, preserving repeated-field semantics; controls with their own native
 * input use this solely for reset and imperative-submit coordination.
 *
 * Generated inputs are browser-only. Rendering imperative sibling nodes on the server would put DOM
 * outside Angular's hydration graph; the client creates them after its view has been claimed instead.
 */
export function useNativeFormControl<T>(options: RdxNativeFormControlOptions<T>): RdxNativeFormControl {
    const host = inject<ElementRef<Node>>(ElementRef).nativeElement;
    const ownerDocument = host.ownerDocument;
    const destroyRef = inject(DestroyRef);

    if (!ownerDocument || !isPlatformBrowser(inject(PLATFORM_ID))) {
        return NOOP_NATIVE_FORM_CONTROL;
    }

    const inputs: HTMLInputElement[] = [];
    const inputElement = signal<HTMLInputElement | null>(null);
    let inputRef: RdxNativeInputRef | undefined;
    let inputChange = 0;
    let invalidInputGrown = false;
    let removeInputListeners: () => void = () => undefined;
    let validationAnchor: HTMLElement | null = null;
    let stopAnchorTracking: () => void = () => undefined;
    let defaultValue: T | undefined;
    let defaultValues: readonly string[] = [];
    let hasDefaultValue = false;
    let alive = true;
    let viewClaimed = false;

    const clearValidationAnchor = () => {
        stopAnchorTracking();
        stopAnchorTracking = () => undefined;
        validationAnchor = null;
    };

    const positionValidationInput = () => {
        const input = inputElement();
        const anchor = validationAnchor;
        if (!input || !anchor?.isConnected) return;
        const bounds = anchor.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;

        // Measure a CSS pixel at the fixed origin first: a transformed containing block changes
        // both the origin and scale. This also keeps coordinates local to the owning iframe.
        Object.assign(input.style, {
            position: 'fixed',
            margin: '0',
            top: '0',
            left: '0',
            width: '1px',
            height: '1px'
        });
        const origin = input.getBoundingClientRect();
        const scaleX = origin.width || 1;
        const scaleY = origin.height || 1;
        Object.assign(input.style, {
            left: `${(bounds.left - origin.left) / scaleX}px`,
            top: `${(bounds.top - origin.top) / scaleY}px`,
            width: `${bounds.width / scaleX}px`,
            height: `${bounds.height / scaleY}px`
        });
    };

    const anchorValidationInput = () => {
        const input = inputElement();
        const anchor = options.input?.anchor?.();
        if (!input || !anchor) {
            clearValidationAnchor();
            return;
        }
        if (validationAnchor === anchor) {
            positionValidationInput();
            return;
        }
        clearValidationAnchor();
        validationAnchor = anchor;
        // autoUpdate runs synchronously once, before the browser displays its validation UI.
        stopAnchorTracking = autoUpdate(anchor, input, positionValidationInput);
    };

    const createInput = (): HTMLInputElement => {
        const input = ownerDocument.createElement('input');
        input.tabIndex = -1;
        input.setAttribute('aria-hidden', 'true');
        input.setAttribute('data-rdx-native-input', '');
        const onFocus = (event: FocusEvent) => options.input?.onFocus?.(event);
        const onClick = (event: MouseEvent) => options.input?.onClick?.(input, event);
        const onInvalid = (event: Event) => {
            // Chromium needs a nonzero box to anchor its constraint-validation message.
            invalidInputGrown = true;
            input.style.width = input.style.height = '1px';
            options.input?.onInvalid?.(event);
            anchorValidationInput();
        };
        const onChange = (event: Event) => {
            const value = input.value;
            const request = ++inputChange;
            // Let later listeners cancel, and coalesce the input/change pair from browser autofill.
            queueMicrotask(async () => {
                if (!alive || inputElement() !== input || request !== inputChange) return;
                try {
                    if (
                        !event.defaultPrevented &&
                        !untracked(options.disabled) &&
                        !untracked(() => options.input?.readOnly?.())
                    ) {
                        await options.input?.onChange?.(value, event);
                    }
                } finally {
                    if (alive) untracked(sync);
                }
            });
        };
        if (!options.input?.checked || options.input.onChange) {
            input.addEventListener('input', onChange);
            input.addEventListener('change', onChange);
        }
        if (options.input?.onClick) input.addEventListener('click', onClick);
        input.addEventListener('focus', onFocus);
        input.addEventListener('invalid', onInvalid);
        removeInputListeners = () => {
            input.removeEventListener('input', onChange);
            input.removeEventListener('change', onChange);
            input.removeEventListener('click', onClick);
            input.removeEventListener('focus', onFocus);
            input.removeEventListener('invalid', onInvalid);
        };
        host.parentNode?.insertBefore(input, host.nextSibling);
        inputElement.set(input);
        return input;
    };

    const ownerForm = (): HTMLFormElement | null => {
        const input = inputElement();
        if (input) return input.form;
        const formId = options.form();
        const candidate =
            formId !== undefined
                ? ownerDocument.getElementById(formId)
                : typeof (host as Element).closest === 'function'
                  ? (host as Element).closest('form')
                  : host.parentElement?.closest('form');

        return candidate?.localName === 'form' ? (candidate as HTMLFormElement) : null;
    };

    const sync = () => {
        options.syncNativeControl?.();

        const name = options.name();
        const form = options.form();
        const disabled = options.disabled();
        const nativeControlOwnsValue = options.hasNativeControl?.() ?? false;
        const values = options.value && options.serialize ? options.serialize(options.value()) : [];

        const primaryName = options.input?.name();
        const primaryValue = options.input?.value();
        const primaryType = options.input?.type();
        const primaryChecked = options.input?.checked?.() ?? false;
        const usePrimaryInput = options.input && (options.input.enabled?.() ?? true) && !nativeControlOwnsValue;
        const primaryId = options.input?.id?.();
        const autoComplete = options.input?.autoComplete?.();
        const required = options.input?.required?.() ?? false;
        const readOnly = options.input?.readOnly?.() ?? false;
        const min = options.input?.min?.();
        const max = options.input?.max?.();
        const step = options.input?.step?.();
        const nextRef = options.input?.ref?.();
        options.input?.anchor?.();

        // Track every option before deferring DOM work until Angular has claimed its view.
        if (!viewClaimed) return;

        if (!usePrimaryInput && inputElement()) {
            clearValidationAnchor();
            removeInputListeners();
            untracked(() => inputRef?.(null));
            inputRef = undefined;
            inputElement()?.remove();
            inputElement.set(null);
            inputChange++;
            invalidInputGrown = false;
        }

        if (usePrimaryInput) {
            const input = inputElement() ?? createInput();
            input.type = primaryType ?? 'hidden';
            input.disabled = disabled;
            input.required = required;
            input.readOnly = readOnly;
            for (const [attribute, value] of Object.entries({
                name: primaryName,
                form,
                id: primaryId,
                autocomplete: autoComplete,
                min,
                max,
                step
            })) {
                if (value === undefined) input.removeAttribute(attribute);
                else input.setAttribute(attribute, String(value));
            }
            Object.assign(input.style, {
                position: primaryName ? 'absolute' : 'fixed',
                clipPath: 'inset(50%)',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                border: '0',
                padding: '0',
                pointerEvents: 'none',
                minWidth: '0',
                minHeight: '0',
                maxWidth: 'none',
                maxHeight: 'none',
                boxSizing: 'border-box',
                margin: primaryName ? '-1px' : '0',
                width: primaryName || invalidInputGrown ? '1px' : '0',
                height: primaryName || invalidInputGrown ? '1px' : '0',
                top: primaryName ? '' : '0',
                left: primaryName ? '' : '0'
            });
            if (!input.hasAttribute('data-rdx-native-form-control')) {
                input.defaultValue = primaryName || primaryType === 'number' ? (defaultValues[0] ?? '') : '';
                if (primaryType === 'checkbox') input.defaultChecked = primaryChecked;
                input.setAttribute('data-rdx-native-form-control', '');
            }
            input.value = primaryValue ?? '';
            if (primaryType === 'checkbox') input.checked = primaryChecked;
            if (validationAnchor) {
                if (!input.willValidate || input.validity.valid) clearValidationAnchor();
                else anchorValidationInput();
            }
            if (nextRef !== inputRef) {
                untracked(() => {
                    inputRef?.(null);
                    nextRef?.(input);
                });
                inputRef = nextRef;
            }
        }

        const primarySubmits =
            usePrimaryInput && primaryName && primaryName === name && (primaryType !== 'checkbox' || primaryChecked);
        const shouldRender = Boolean(name && options.serialize && !nativeControlOwnsValue && !primarySubmits);
        const count = shouldRender ? values.length : 0;

        while (inputs.length > count) {
            inputs.pop()?.remove();
        }

        while (inputs.length < count) {
            const input = ownerDocument.createElement('input');
            input.type = 'hidden';
            const previous = inputs.at(-1);
            host.parentNode?.insertBefore(
                input,
                previous ? previous.nextSibling : (inputElement() ?? host).nextSibling
            );
            inputs.push(input);
        }

        for (let index = 0; index < inputs.length; index++) {
            const input = inputs[index];
            input.name = name!;
            input.disabled = disabled;

            if (form !== undefined) {
                input.setAttribute('form', form);
            } else {
                input.removeAttribute('form');
            }

            // Native reset reads `defaultValue`; retain the original default rather than accidentally
            // promoting later user edits to the reset baseline.
            if (!input.hasAttribute('data-rdx-native-form-control')) {
                input.defaultValue = defaultValues[index] ?? values[index];
                input.setAttribute('data-rdx-native-form-control', '');
            }
            input.value = values[index];
        }
    };

    effect(() => {
        if (!hasDefaultValue && options.defaultValue) {
            defaultValue = options.defaultValue();
            defaultValues = options.serialize ? options.serialize(defaultValue) : [];
            hasDefaultValue = true;
        }
    });

    effect(sync);
    afterNextRender(() => {
        viewClaimed = true;
        untracked(sync);
    });

    if (options.input?.checked) {
        // A directly portaled host can change parents after its own render effects have run.
        afterEveryRender({
            mixedReadWrite: () => {
                const primary = inputElement();
                const siblings = primary ? [primary, ...inputs] : inputs;
                let previous = host;
                const parent = host.parentNode;
                for (const input of siblings) {
                    if (!parent) input.remove();
                    else if (previous.nextSibling !== input) parent.insertBefore(input, previous.nextSibling);
                    previous = input;
                }
            }
        });
    }

    // Field errors can change layout after `invalid`; keep the browser's anchor aligned before paint.
    if (options.input?.anchor) {
        afterEveryRender(() => {
            if (validationAnchor) positionValidationInput();
        });
    }

    if (options.onReset) {
        const onReset = options.onReset;
        useNativeFormReset(
            () => (hasDefaultValue ? (ownerForm() ?? options.resetFormFallback?.() ?? null) : null),
            () => {
                clearValidationAnchor();
                onReset(defaultValue as T);
                sync();
            }
        );
    }

    destroyRef.onDestroy(() => {
        alive = false;
        clearValidationAnchor();
        removeInputListeners();
        for (const input of inputs) {
            input.remove();
        }
        untracked(() => inputRef?.(null));
        inputElement()?.remove();
        inputElement.set(null);
    });

    return {
        inputElement: inputElement.asReadonly(),
        ownerForm,
        sync,
        requestSubmit: () => {
            untracked(sync);
            ownerForm()?.requestSubmit();
        }
    };
}
