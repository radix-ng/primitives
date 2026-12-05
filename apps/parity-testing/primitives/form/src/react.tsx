import { Field } from '@base-ui/react/field';
import { Form } from '@base-ui/react/form';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { formAction, installProbe, mode, submitterAction } from './contract';

function ReactForm() {
    const [submitted, setSubmitted] = useState('');
    return (
        <>
            <Form
                action={formAction}
                onFormSubmit={mode === 'spa-action' ? (values) => setSubmitted(String(values.email)) : undefined}
            >
                <Field.Root name="email">
                    <Field.Control type="email" aria-label="Email" required />
                </Field.Root>
                <button formAction={submitterAction} type="submit" name="intent" value="send">
                    Send
                </button>
            </Form>
            <output data-testid="submitted">{submitted}</output>
        </>
    );
}

installProbe();
createRoot(document.getElementById('root')!).render(<ReactForm />);
