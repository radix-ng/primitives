export const cases = {
    'initial-default': { value: undefined, defaultValue: 11 },
    'zero-default': { value: undefined, defaultValue: 0 },
    'initially-empty': { value: undefined, defaultValue: undefined },
    'bound-zero': { value: 0, defaultValue: 11 },
    'bound-null': { value: null, defaultValue: 11 },
    'bound-number': { value: 6, defaultValue: 11 }
} as const;

interface Settings {
    value: number | null | undefined;
    fieldValidationMode?: 'onBlur' | 'onSubmit';
    defaultValue?: number;
    format?: Intl.NumberFormatOptions;
    cancelReason?: string;
    min?: number;
    max?: number;
    step?: number | 'any';
    form?: string;
    disabled?: boolean;
    allowOutOfRange?: boolean;
    snapOnStep?: boolean;
    allowWheelScrub?: boolean;
    readOnly?: boolean;
    required?: boolean;
    locale?: string;
}

export const blurCases = {
    'blur-empty': { value: null },
    'blur-precision': { value: null },
    'blur-compact-value': { value: 1234.56789, format: { notation: 'compact' } },
    'blur-typed-rounding': { value: null, format: { maximumFractionDigits: 2 } },
    'blur-external-rounding': { value: 1.239, format: { maximumFractionDigits: 2 } },
    'blur-canceled-rounding': { value: 1.239, format: { maximumFractionDigits: 2 }, cancelReason: 'input-blur' },
    'blur-clear': { value: 6 },
    'blur-canceled-clear': { value: 6, cancelReason: 'input-clear' },
    'blur-partial-draft': { value: 6 },
    'draft-external-sign': { value: 6 },
    'draft-external-decimal': { value: 6, locale: 'fr-FR' },
    'ime-confirm': { value: 6, locale: 'fr-FR' },
    'ime-cancel': { value: 6 },
    'ime-reject': { value: 6 }
} satisfies Record<string, Settings>;

export const interactionCases = {
    'paste-selection': { value: 123 },
    'paste-localized': { value: null, locale: 'fr-FR' },
    'stepper-precision': { value: 1.23456 },
    'stepper-hold': { value: 5, max: 7 },
    'keyboard-canceled': { value: 6, cancelReason: 'keyboard' },
    'keyboard-prevented': { value: 6 },
    'keyboard-boundary': { value: 6, min: 0, max: 6 },
    'keyboard-empty-boundary': { value: null, min: -10, max: -1, snapOnStep: true },
    'wheel-focused': { value: 6, allowWheelScrub: true },
    'readonly-required': { value: null, readOnly: true, required: true },
    'scrub-release': { value: 6 },
    'scrub-click': { value: 6 },
    'scrub-unmount': { value: 6 }
} satisfies Record<string, Settings>;

export const formCases = {
    'form-step-any': { value: 1.25, min: 0, step: 'any' },
    'form-step-mismatch': { value: 1.25, min: 0, step: 0.5 },
    'form-out-of-range': { value: 1, min: 0, max: 10, allowOutOfRange: true },
    'form-external-owner': { value: 5, form: 'external' },
    'form-external-required': { value: null, form: 'external', required: true },
    'form-external-disabled': { value: 5, form: 'external', disabled: true },
    'form-external-reset': { value: undefined, defaultValue: 4, form: 'external' }
} satisfies Record<string, Settings>;

const fieldCases = {
    'field-blur': { value: undefined, required: true, fieldValidationMode: 'onBlur' },
    'field-submit': { value: undefined, defaultValue: 1.25, min: 0, step: 0.5, fieldValidationMode: 'onSubmit' }
} satisfies Record<string, Settings>;

export interface Probe {
    reference: { commit: string; packageVersion: string; digest: string };
    changes: { value: number | null; reason: string }[];
    commits: { value: number | null; reason: string; type: string; trusted: boolean }[];
    nativeEvents: { type: string; trusted: boolean }[];
    scrubClicks: number;
    submissions: { form: string; values: string[] }[];
}

declare global {
    const __PARITY_REFERENCE__: Probe['reference'];
    interface Window {
        numberFieldParity: Probe;
    }
}

export function config(): Settings {
    const name = new URLSearchParams(location.search).get('case') ?? 'initial-default';
    if (Object.hasOwn(cases, name)) return cases[name as keyof typeof cases];
    if (Object.hasOwn(blurCases, name)) return blurCases[name as keyof typeof blurCases];
    if (Object.hasOwn(interactionCases, name)) return interactionCases[name as keyof typeof interactionCases];
    if (Object.hasOwn(formCases, name)) return formCases[name as keyof typeof formCases];
    if (Object.hasOwn(fieldCases, name)) return fieldCases[name as keyof typeof fieldCases];
    throw new Error('Unknown Number Field case: ' + name);
}

export function installProbe(): Probe {
    const probe: Probe = {
        reference: __PARITY_REFERENCE__,
        changes: [],
        commits: [],
        nativeEvents: [],
        scrubClicks: 0,
        submissions: []
    };
    window.numberFieldParity = probe;
    document.addEventListener('submit', (event) => {
        event.preventDefault();
        const form = event.target as HTMLFormElement;
        probe.submissions.push({ form: form.id, values: new FormData(form).getAll('amount').map(String) });
    });
    document.addEventListener(
        'click',
        (event) => {
            if (event.target instanceof Element && event.target.closest('[data-scrub]')) probe.scrubClicks++;
        },
        { capture: true }
    );
    return probe;
}
