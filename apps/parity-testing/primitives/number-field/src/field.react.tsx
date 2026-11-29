import { Field } from '@base-ui/react/field';
import { Form } from '@base-ui/react/form';
import { NumberField } from '@base-ui/react/number-field';
import { useState } from 'react';
import { config } from './contract';

export function ReactNumberFieldWithField() {
    const settings = config();
    const [disabled, setDisabled] = useState(false);
    const [submissions, setSubmissions] = useState(0);

    return (
        <>
            <Form
                id="local"
                onFormSubmit={() => setSubmissions((previous) => previous + 1)}
                onKeyDown={(event) => {
                    if (event.key === 'F2') setDisabled(true);
                }}
            >
                <Field.Root name="amount" validationMode={settings.fieldValidationMode} disabled={disabled} data-field>
                    <Field.Label id="amount-label">Amount</Field.Label>
                    <Field.Description id="amount-description">Enter a measured amount.</Field.Description>
                    <p id="amount-hint">Use the decimal separator for your locale.</p>
                    <NumberField.Root
                        defaultValue={settings.defaultValue}
                        min={settings.min}
                        step={settings.step}
                        required={settings.required}
                        name="fallback"
                        data-root
                    >
                        <NumberField.ScrubArea data-part>
                            Scrub amount
                            <NumberField.ScrubAreaCursor data-cursor />
                        </NumberField.ScrubArea>
                        <NumberField.Group data-part>
                            <NumberField.Input aria-describedby="amount-hint" data-part />
                            <NumberField.Decrement data-part>−</NumberField.Decrement>
                            <NumberField.Increment data-part>+</NumberField.Increment>
                        </NumberField.Group>
                    </NumberField.Root>
                    <Field.Error id="amount-error" match={settings.required ? 'valueMissing' : 'stepMismatch'}>
                        Provide an allowed amount.
                    </Field.Error>
                </Field.Root>
                <button type="submit">Save</button>
                <button type="reset">Reset</button>
                <output data-submissions>{submissions}</output>
            </Form>
            <button type="button" onClick={() => setDisabled(!disabled)}>
                Toggle Field disabled
            </button>
        </>
    );
}
