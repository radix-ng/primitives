import { NumberField } from '@base-ui/react/number-field';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { config, installProbe } from './contract';
import { ReactNumberFieldWithField } from './field.react';

const settings = config();
const probe = installProbe();

function ReactNumberField() {
    const bound = settings.value !== undefined;
    const [value, setValue] = useState<number | null | undefined>(settings.value);
    const [defaultValue, setDefaultValue] = useState<number | undefined>(settings.defaultValue);
    const [showScrub, setShowScrub] = useState(true);
    const [formOwner, setFormOwner] = useState(settings.form);

    return (
        <>
            <form id="external" />
            <form id="local">
                <NumberField.Root
                    name="amount"
                    value={value}
                    defaultValue={defaultValue}
                    format={settings.format}
                    locale={settings.locale ?? 'en'}
                    min={settings.min}
                    max={settings.max}
                    step={settings.step}
                    form={formOwner}
                    disabled={settings.disabled}
                    allowOutOfRange={settings.allowOutOfRange}
                    snapOnStep={settings.snapOnStep}
                    allowWheelScrub={settings.allowWheelScrub}
                    readOnly={settings.readOnly}
                    required={settings.required}
                    data-root
                    onValueChange={(next, details) => {
                        probe.changes.push({ value: next, reason: details.reason });
                        probe.nativeEvents.push({ type: details.event.type, trusted: details.event.isTrusted });
                        if (details.reason === settings.cancelReason) details.cancel();
                        if (bound && !details.isCanceled) setValue(next);
                    }}
                    onValueCommitted={(next, { reason, event }) =>
                        probe.commits.push({ value: next, reason, type: event.type, trusted: event.isTrusted })
                    }
                >
                    <NumberField.Input aria-label="Amount" />
                    <NumberField.Decrement>−</NumberField.Decrement>
                    <NumberField.Increment>+</NumberField.Increment>
                    {showScrub && <NumberField.ScrubArea data-scrub>Scrub amount</NumberField.ScrubArea>}
                </NumberField.Root>
            </form>
            <button type="button" onClick={() => setDefaultValue((previous) => (previous ?? 0) + 40)}>
                Change default
            </button>
            {bound && (
                <button type="button" onClick={() => setValue(8)}>
                    Write value
                </button>
            )}
            <button type="button" onClick={() => setShowScrub(false)}>
                Remove scrub area
            </button>
            {settings.form && (
                <>
                    <button type="button" onClick={() => setFormOwner(undefined)}>
                        Use local form
                    </button>
                    <button type="button" onClick={() => setFormOwner('')}>
                        Unset form owner
                    </button>
                    <button type="button" onClick={() => setFormOwner('external')}>
                        Use external form
                    </button>
                </>
            )}
        </>
    );
}

createRoot(document.getElementById('root')!).render(
    settings.fieldValidationMode ? <ReactNumberFieldWithField /> : <ReactNumberField />
);
