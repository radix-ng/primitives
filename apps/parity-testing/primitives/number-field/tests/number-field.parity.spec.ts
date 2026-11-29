import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare.ts';
import { createParityRunner } from '../../../shared/run-scenario.ts';
import { cases, type Probe } from '../src/contract';

interface FieldState {
    text: string;
    submitted: FormDataEntryValue[];
    changes: Probe['changes'];
    commits: Probe['commits'];
}

const fieldAttributes = ['valid', 'invalid', 'touched', 'dirty', 'filled', 'focused'] as const;
type FieldAttribute = (typeof fieldAttributes)[number];

interface FieldCompositionState {
    states: readonly FieldAttribute[];
    text: string;
    entries: FormDataEntryValue[];
    ariaInvalid: string | null;
    describedBy: string[];
    errorVisible: boolean;
}

function compositionState(states: readonly FieldAttribute[], text: string): FieldCompositionState {
    const errorVisible = states.includes('invalid');
    return {
        states,
        text,
        entries: [text],
        ariaInvalid: errorVisible ? 'true' : null,
        describedBy: ['amount-hint', 'amount-description', ...(errorVisible ? ['amount-error'] : [])],
        errorVisible
    };
}

function commit(value: number | null, reason: string, type: string): Probe['commits'][number] {
    return { value, reason, type, trusted: true };
}

function fieldState(
    value: number | null,
    text = String(value ?? ''),
    changes: Probe['changes'] = [],
    commits: Probe['commits'] = []
): FieldState {
    return { text, submitted: [String(value ?? '')], changes, commits };
}

class NumberFieldDriver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements: unknown[] = [];
    readonly errors: string[] = [];
    metadata?: Probe['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {
        page.on('pageerror', (error) => this.errors.push(error.message));
    }

    get input() {
        return this.page.getByRole('textbox', { name: 'Amount' });
    }

    get root() {
        return this.page.locator('[data-root]');
    }

    get nativeInput() {
        return this.page.locator('input[type=number]');
    }

    async goto(name: string) {
        if (name.startsWith('scrub-')) {
            await this.page.addInitScript(() => {
                Element.prototype.requestPointerLock = () =>
                    Promise.reject(new Error('Pointer lock denied in fixture'));
            });
        }
        if (name === 'field-blur') {
            // Exercise the cursor's portaled host without bringing up a browser permission prompt.
            await this.page.addInitScript(() => {
                Element.prototype.requestPointerLock = () => Promise.resolve();
            });
        }
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        await expect(this.input).toBeVisible();
        await expect(this.nativeInput).toHaveCount(1);
        this.metadata = await this.page.evaluate(() => window.numberFieldParity.reference);
    }

    async type(text: string) {
        await this.input.focus();
        await this.input.fill(text);
    }

    async expectCaret(position: number) {
        await expect(this.input).toBeFocused();
        await expect
            .poll(() => this.input.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd]))
            .toEqual([position, position]);
    }

    async paste(text: string, start: number, end = start) {
        await this.input.focus();
        await this.input.evaluate(
            (input: HTMLInputElement, selection) => {
                input.setSelectionRange(selection.start, selection.end);
                const clipboardData = new DataTransfer();
                clipboardData.setData('text/plain', selection.text);
                const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
                // Firefox filters constructor clipboard data on synthetic paste events.
                Object.defineProperty(event, 'clipboardData', { value: clipboardData });
                input.dispatchEvent(event);
            },
            { text, start, end }
        );
    }

    async startScrub() {
        const scrub = this.page.locator('[data-scrub]');
        const box = await scrub.boundingBox();
        if (!box) throw new Error('Scrub area is unavailable');
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await this.page.mouse.move(x, y);
        await this.page.mouse.down();
        await expect(this.root).toHaveAttribute('data-scrubbing', '');
        return { x, y };
    }

    async blur() {
        await this.input.press('Tab');
        await expect(this.input).not.toBeFocused();
    }

    async submit(form = 'local') {
        await this.page.locator(`#${form}`).evaluate((element: HTMLFormElement) => element.requestSubmit());
    }

    async expectSubmissions(expected: Probe['submissions']) {
        await expect.poll(() => this.page.evaluate(() => window.numberFieldParity.submissions)).toEqual(expected);
    }

    async compositionCheckpoint(name: string, expected: FieldCompositionState) {
        const read = () =>
            this.input.evaluate((input: HTMLInputElement, attributes) => {
                const field = input.closest('[data-field]')!;
                const form = field.closest('form')!;
                const data = new FormData(form);
                const state = (element: Element) => attributes.filter((attr) => element.hasAttribute(`data-${attr}`));
                const error = field.querySelector('#amount-error');
                return {
                    states: state(field),
                    partStates: [...field.querySelectorAll('[data-root], [data-part]')].map(state),
                    text: input.value,
                    entries: data.getAll('amount'),
                    ariaInvalid: input.getAttribute('aria-invalid'),
                    describedBy: input.getAttribute('aria-describedby')?.split(/\s+/) ?? [],
                    errorVisible: Boolean(error && !error.hasAttribute('hidden'))
                };
            }, fieldAttributes);
        await expect.poll(read, { message: name }).toEqual({
            ...expected,
            partStates: Array.from({ length: 6 }, () => expected.states)
        });
        const { partStates, ...state } = await read();
        expect(partStates).toHaveLength(6);
        this.checkpoints.push({ name, state });
        expect(this.errors).toEqual([]);
    }

    async checkpoint(name: string, expected: FieldState) {
        const read = () =>
            this.input.evaluate((input: HTMLInputElement) => {
                const form = input.ownerDocument.querySelector<HTMLInputElement>('input[type=number]')?.form;
                return {
                    text: input.value,
                    submitted: form ? new FormData(form).getAll('amount') : [],
                    changes: window.numberFieldParity.changes,
                    commits: window.numberFieldParity.commits
                };
            });
        await expect.poll(read, { message: name }).toEqual(expected);
        this.checkpoints.push({ name, state: await read() });
        expect(this.errors).toEqual([]);
    }
}

const defaults = Object.entries(cases).map(([name, options]) => ({
    name,
    async run(driver: NumberFieldDriver) {
        const bound = options.value !== undefined;
        const initial = options.value === undefined ? (options.defaultValue ?? null) : options.value;
        await driver.checkpoint('initialized', fieldState(initial));
        await driver.page.getByRole('button', { name: 'Change default' }).click();
        await driver.checkpoint('late default preserves the initial value', fieldState(initial));
        if (bound) {
            await driver.page.getByRole('button', { name: 'Write value' }).click();
            await driver.checkpoint('external write is silent', fieldState(8));
        }

        await driver.input.press('ArrowUp');
        const edited = bound ? 9 : initial === null ? 0 : initial + 1;
        const editedState = fieldState(
            edited,
            String(edited),
            [{ value: edited, reason: 'keyboard' }],
            [commit(edited, 'keyboard', 'keydown')]
        );
        await driver.checkpoint('accepted edit follows the effective value', editedState);
        await driver.page.getByRole('button', { name: 'Change default' }).click();
        await driver.checkpoint('late default preserves the edited value', editedState);
    }
}));

const editing = [
    {
        name: 'blur-empty',
        async run(d: NumberFieldDriver) {
            await d.input.focus();
            await d.blur();
            await d.checkpoint('untouched empty value stays silent', fieldState(null));
        }
    },
    {
        name: 'blur-precision',
        async run(d: NumberFieldDriver) {
            const value = 1.234567890123456;
            const changes = [{ value, reason: 'input-change' }];
            await d.type(String(value));
            await d.checkpoint('the live value retains all digits', fieldState(value, String(value), changes));
            await d.blur();
            const committed = fieldState(value, '1.235', changes, [commit(value, 'input-blur', 'focusout')]);
            await d.checkpoint('blur formats the display and commits the exact value', committed);
            await d.input.focus();
            await d.blur();
            await d.checkpoint('a second blur leaves precision and commit count intact', committed);
        }
    },
    {
        name: 'blur-compact-value',
        async run(d: NumberFieldDriver) {
            await d.input.focus();
            await d.blur();
            await d.checkpoint(
                'compact display leaves the supplied numeric value intact',
                fieldState(1234.56789, '1.2K')
            );
        }
    },
    {
        name: 'blur-typed-rounding',
        async run(d: NumberFieldDriver) {
            const changes = [{ value: 1.24, reason: 'input-change' }];
            await d.type('1.239');
            await d.checkpoint(
                'explicit rounding applies to the live numeric value',
                fieldState(1.24, '1.239', changes)
            );
            await d.blur();
            await d.checkpoint(
                'blur formats the draft and commits once',
                fieldState(1.24, '1.24', changes, [commit(1.24, 'input-blur', 'focusout')])
            );
        }
    },
    ...(['blur-external-rounding', 'blur-canceled-rounding'] as const).map((name) => ({
        name,
        async run(d: NumberFieldDriver) {
            const canceled = name === 'blur-canceled-rounding';
            await d.checkpoint('formatted external value is initially untouched', fieldState(1.239, '1.24'));
            await d.input.focus();
            await d.blur();
            await d.checkpoint(
                'commit follows acceptance of explicit rounding',
                fieldState(
                    canceled ? 1.239 : 1.24,
                    '1.24',
                    [{ value: 1.24, reason: 'input-blur' }],
                    canceled ? [] : [commit(1.24, 'input-blur', 'focusout')]
                )
            );
        }
    })),
    ...(['blur-clear', 'blur-canceled-clear'] as const).map((name) => ({
        name,
        async run(d: NumberFieldDriver) {
            const canceled = name === 'blur-canceled-clear';
            const changes = [{ value: null, reason: 'input-clear' }];
            await d.type('');
            await d.checkpoint('clearing updates the draft before blur', fieldState(canceled ? 6 : null, '', changes));
            await d.blur();
            await d.checkpoint(
                'blur commits an accepted clear only',
                fieldState(
                    canceled ? 6 : null,
                    '',
                    canceled ? [...changes, ...changes] : changes,
                    canceled ? [] : [commit(null, 'input-clear', 'focusout')]
                )
            );
        }
    })),
    {
        name: 'blur-partial-draft',
        async run(d: NumberFieldDriver) {
            await d.type('-');
            await d.blur();
            await d.checkpoint('partial draft neither overwrites nor commits a number', fieldState(6, '-'));
        }
    }
];

const drafts = [
    {
        name: 'draft-external-sign',
        async run(d: NumberFieldDriver) {
            await d.input.selectText();
            await d.input.pressSequentially('-');
            await d.checkpoint('a lone sign is a draft', fieldState(6, '-'));
            await d.page
                .getByRole('button', { name: 'Write value' })
                .evaluate((button: HTMLButtonElement) => button.click());
            await d.checkpoint('external write updates submission while the sign stays visible', fieldState(8, '-'));
            await d.expectCaret(1);
            await d.blur();
            await d.checkpoint(
                'blurring a lone sign does not overwrite or commit the external value',
                fieldState(8, '-')
            );
        }
    },
    {
        name: 'draft-external-decimal',
        async run(d: NumberFieldDriver) {
            await d.input.selectText();
            await d.input.pressSequentially('1,');
            const changes = [
                { value: 1, reason: 'input-change' },
                { value: 1, reason: 'input-change' }
            ];
            await d.checkpoint('a trailing decimal retains the editable text', fieldState(1, '1,', changes));
            await d.input.press('ArrowLeft');
            await d.page
                .getByRole('button', { name: 'Write value' })
                .evaluate((button: HTMLButtonElement) => button.click());
            await d.checkpoint(
                'external value is submitted while the draft remains visible',
                fieldState(8, '1,', changes)
            );
            await d.expectCaret(1);
            await d.blur();
            await d.checkpoint(
                'blur normalizes and commits the parseable draft',
                fieldState(
                    1,
                    '1',
                    [...changes, { value: 1, reason: 'input-blur' }],
                    [commit(1, 'input-blur', 'focusout')]
                )
            );
        }
    }
];

const ime = [
    {
        name: 'ime-confirm',
        async run(d: NumberFieldDriver) {
            const session = await d.page.context().newCDPSession(d.page);
            try {
                await d.input.selectText();
                await session.send('Input.imeSetComposition', { text: '1,', selectionStart: 2, selectionEnd: 2 });
                const candidate = [{ value: 1, reason: 'input-change' }];
                await d.checkpoint('numeric candidate is live, with no commit', fieldState(1, '1,', candidate));
                await d.expectCaret(2);
                await session.send('Input.insertText', { text: '1,5' });
                const changes = [...candidate, { value: 1.5, reason: 'input-change' }];
                await d.checkpoint('confirmation applies the final decimal once', fieldState(1.5, '1,5', changes));
                await d.expectCaret(3);
                await d.blur();
                await d.checkpoint(
                    'blur commits the final numeric value',
                    fieldState(1.5, '1,5', changes, [commit(1.5, 'input-blur', 'focusout')])
                );
            } finally {
                await session.detach();
            }
        }
    },
    {
        name: 'ime-cancel',
        async run(d: NumberFieldDriver) {
            const session = await d.page.context().newCDPSession(d.page);
            try {
                await d.input.focus();
                await d.input.press('End');
                await session.send('Input.imeSetComposition', { text: '2', selectionStart: 1, selectionEnd: 1 });
                const candidate = [{ value: 62, reason: 'input-change' }];
                await d.checkpoint('an appended candidate updates the live value', fieldState(62, '62', candidate));
                await session.send('Input.imeSetComposition', { text: '', selectionStart: 0, selectionEnd: 0 });
                const changes = [...candidate, { value: 6, reason: 'input-change' }];
                await d.checkpoint(
                    'cancellation restores the original number without a commit',
                    fieldState(6, '6', changes)
                );
                await d.expectCaret(1);
                await d.blur();
                await d.checkpoint(
                    'blur commits the restored number once',
                    fieldState(6, '6', changes, [commit(6, 'input-blur', 'focusout')])
                );
            } finally {
                await session.detach();
            }
        }
    },
    {
        name: 'ime-reject',
        async run(d: NumberFieldDriver) {
            const session = await d.page.context().newCDPSession(d.page);
            try {
                await d.input.focus();
                await d.input.press('End');
                await session.send('Input.imeSetComposition', { text: 'n', selectionStart: 1, selectionEnd: 1 });
                await d.checkpoint('a nonnumeric candidate leaves the original value intact', fieldState(6));
                await session.send('Input.insertText', { text: 'に' });
                await d.checkpoint('confirmed nonnumeric text leaves the original value intact', fieldState(6));
                await d.blur();
                await d.checkpoint('rejected composition has no change or commit', fieldState(6));
            } finally {
                await session.detach();
            }
        }
    }
];

const interactions = [
    {
        name: 'paste-selection',
        async run(d: NumberFieldDriver) {
            await d.paste('5', 1, 2);
            await d.checkpoint(
                'only the selection is replaced',
                fieldState(153, '153', [{ value: 153, reason: 'input-paste' }])
            );
            await expect
                .poll(() => d.input.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd]))
                .toEqual([2, 2]);
        }
    },
    {
        name: 'paste-localized',
        async run(d: NumberFieldDriver) {
            await d.paste('1 234,5', 0);
            await d.checkpoint(
                'localized paste records a plain native number',
                fieldState(1234.5, '1 234,5', [{ value: 1234.5, reason: 'input-paste' }])
            );
        }
    },
    {
        name: 'stepper-precision',
        async run(d: NumberFieldDriver) {
            await d.checkpoint('formatted display retains the exact form value', fieldState(1.23456, '1.235'));
            await d.page.getByRole('button', { name: 'Increase' }).click();
            await d.checkpoint(
                'pointer step preserves precision and commits once',
                fieldState(
                    2.23456,
                    '2.235',
                    [{ value: 2.23456, reason: 'increment-press' }],
                    [commit(2.23456, 'increment-press', 'pointerup')]
                )
            );
            await expect(d.input).toBeFocused();
        }
    },
    {
        name: 'stepper-hold',
        async run(d: NumberFieldDriver) {
            const stepper = d.page.getByRole('button', { name: 'Increase' });
            await stepper.hover();
            await d.page.mouse.down();
            await d.checkpoint(
                'press changes the value before release',
                fieldState(6, '6', [{ value: 6, reason: 'increment-press' }])
            );
            const changes = [6, 7].map((value) => ({ value, reason: 'increment-press' }));
            await d.checkpoint('hold repeats up to the bound without committing', fieldState(7, '7', changes));
            await d.page.mouse.up();
            await d.checkpoint(
                'release commits the final value once at the bound',
                fieldState(7, '7', changes, [commit(7, 'increment-press', 'pointerup')])
            );
        }
    },
    ...(['keyboard-canceled', 'keyboard-prevented', 'keyboard-boundary'] as const).map((name) => ({
        name,
        async run(d: NumberFieldDriver) {
            if (name === 'keyboard-prevented') {
                await d.input.evaluate((input) =>
                    input.addEventListener('keydown', (event) => event.preventDefault(), { capture: true, once: true })
                );
            }
            await d.input.press('ArrowUp');
            if (name === 'keyboard-boundary') await d.input.press('End');
            const changes = name === 'keyboard-canceled' ? [{ value: 7, reason: 'keyboard' }] : [];
            await d.checkpoint('no accepted keyboard step means no commit', fieldState(6, '6', changes));
        }
    })),
    {
        name: 'keyboard-empty-boundary',
        async run(d: NumberFieldDriver) {
            await d.input.press('ArrowDown');
            await d.checkpoint(
                'an empty negative range starts at the bound nearest zero',
                fieldState(-1, '-1', [{ value: -1, reason: 'keyboard' }], [commit(-1, 'keyboard', 'keydown')])
            );
        }
    },
    {
        name: 'wheel-focused',
        async run(d: NumberFieldDriver) {
            await d.input.focus();
            await d.input.hover();
            await d.page.mouse.wheel(80, 0);
            await d.page.evaluate(
                () =>
                    new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
            );
            await d.checkpoint('horizontal wheel leaves the value unchanged', fieldState(6));
            await d.page.mouse.wheel(0, -80);
            const changed = fieldState(7, '7', [{ value: 7, reason: 'wheel' }], [commit(7, 'wheel', 'wheel')]);
            await d.checkpoint('vertical wheel commits before blur', changed);
            await d.blur();
            await d.checkpoint('blur does not repeat a wheel commit', changed);
        }
    },
    {
        name: 'readonly-required',
        async run(d: NumberFieldDriver) {
            const native = d.page.locator('input[type=number]');
            await expect(native).toHaveJSProperty('readOnly', true);
            await expect(native).toHaveJSProperty('willValidate', false);
            await expect.poll(() => d.root.evaluate((root) => root.closest('form')!.checkValidity())).toBe(true);
            await d.checkpoint('readonly empty value can be serialized', fieldState(null));
        }
    },
    ...(['scrub-release', 'scrub-click', 'scrub-unmount'] as const).map((name) => ({
        name,
        async run(d: NumberFieldDriver) {
            const area = d.page.locator('[data-scrub]');
            if (name === 'scrub-click') {
                await area.click();
                await d.checkpoint(
                    'a fast release commits once',
                    fieldState(6, '6', [], [commit(6, 'scrub', 'pointerup')])
                );
                await expect.poll(() => d.page.evaluate(() => window.numberFieldParity.scrubClicks)).toBe(1);
            } else {
                const { x, y } = await d.startScrub();
                if (name === 'scrub-unmount') {
                    await d.page
                        .getByRole('button', { name: 'Remove scrub area' })
                        .evaluate((button: HTMLButtonElement) => button.click());
                    await expect(area).toHaveCount(0);
                    await d.page.mouse.up();
                    await d.checkpoint('unmount ends the gesture silently', fieldState(6));
                } else {
                    await d.page.mouse.move(x + 12, y);
                    const changes = [{ value: 18, reason: 'scrub' }];
                    await d.checkpoint('movement changes but does not commit', fieldState(18, '18', changes));
                    await d.page.mouse.up();
                    await d.checkpoint(
                        'release commits the scrubbed value once',
                        fieldState(18, '18', changes, [commit(18, 'scrub', 'pointerup')])
                    );
                }
            }
            await expect(d.root).not.toHaveAttribute('data-scrubbing');
        }
    }))
];

const forms = [
    {
        name: 'form-step-any',
        async run(d: NumberFieldDriver) {
            await expect(d.nativeInput).toHaveAttribute('step', 'any');
            await d.checkpoint('fractional value is serialized', fieldState(1.25));
            await d.submit();
            await d.expectSubmissions([{ form: 'local', values: ['1.25'] }]);
            await d.input.press('ArrowUp');
            await d.input.press('Alt+ArrowUp');
            await d.checkpoint(
                'any uses the unit step and preserves the small step',
                fieldState(
                    2.35,
                    '2.35',
                    [2.25, 2.35].map((value) => ({ value, reason: 'keyboard' })),
                    [commit(2.25, 'keyboard', 'keydown'), commit(2.35, 'keyboard', 'keydown')]
                )
            );
        }
    },
    {
        name: 'form-step-mismatch',
        async run(d: NumberFieldDriver) {
            await expect
                .poll(() => d.nativeInput.evaluate((input: HTMLInputElement) => input.validity.stepMismatch))
                .toBe(true);
            await d.submit();
            await d.expectSubmissions([]);
            await expect(d.input).toBeFocused();
            await d.input.press('Home');
            await d.checkpoint(
                'the minimum is a valid step',
                fieldState(0, '0', [{ value: 0, reason: 'keyboard' }], [commit(0, 'keyboard', 'keydown')])
            );
            await d.submit();
            await d.expectSubmissions([{ form: 'local', values: ['0'] }]);
        }
    },
    {
        name: 'form-out-of-range',
        async run(d: NumberFieldDriver) {
            await d.input.selectText();
            await d.input.pressSequentially('-2');
            const changes = [{ value: -2, reason: 'input-change' }];
            await d.checkpoint('the draft can go below the minimum', fieldState(-2, '-2', changes));
            await d.blur();
            const blurCommit = commit(-2, 'input-blur', 'focusout');
            await d.checkpoint('blur preserves the out-of-range value', fieldState(-2, '-2', changes, [blurCommit]));
            await expect
                .poll(() => d.nativeInput.evaluate((input: HTMLInputElement) => input.validity.rangeUnderflow))
                .toBe(true);
            await d.submit();
            await d.expectSubmissions([]);
            await d.input.press('ArrowUp');
            await d.checkpoint(
                'stepping still clamps to the native minimum',
                fieldState(
                    0,
                    '0',
                    [...changes, { value: 0, reason: 'keyboard' }],
                    [blurCommit, commit(0, 'keyboard', 'keydown')]
                )
            );
            await d.submit();
            await d.expectSubmissions([{ form: 'local', values: ['0'] }]);
        }
    },
    {
        name: 'form-external-owner',
        async run(d: NumberFieldDriver) {
            await expect(d.nativeInput).toHaveAttribute('form', 'external');
            await d.checkpoint('the external owner receives the only entry', fieldState(5));
            await d.submit();
            await d.submit('external');
            const submissions = [
                { form: 'local', values: [] },
                { form: 'external', values: ['5'] }
            ];
            await d.expectSubmissions(submissions);
            await d.page.getByRole('button', { name: 'Use local form' }).click();
            await expect(d.nativeInput).not.toHaveAttribute('form');
            await d.checkpoint('removing the external id restores the ancestor owner', fieldState(5));
            await d.submit();
            await d.page.getByRole('button', { name: 'Unset form owner' }).click();
            await d.checkpoint('an empty form id leaves the numeric input unowned', {
                ...fieldState(5),
                submitted: []
            });
            // Restoring an explicit owner also works after a blank form id in Firefox.
            await d.page.getByRole('button', { name: 'Use external form' }).click();
            await d.checkpoint('a valid form id explicitly assigns a new owner', fieldState(5));
            await d.submit('external');
            await d.expectSubmissions([
                ...submissions,
                { form: 'local', values: ['5'] },
                { form: 'external', values: ['5'] }
            ]);
        }
    },
    {
        name: 'form-external-required',
        async run(d: NumberFieldDriver) {
            await d.checkpoint('the external required control starts empty', fieldState(null));
            await expect
                .poll(() => d.nativeInput.evaluate((input: HTMLInputElement) => input.validity.valueMissing))
                .toBe(true);
            await d.submit('external');
            await d.expectSubmissions([]);
            await expect(d.input).toBeFocused();
            await d.input.press('ArrowUp');
            await d.checkpoint(
                'entering a number satisfies the external constraint',
                fieldState(0, '0', [{ value: 0, reason: 'keyboard' }], [commit(0, 'keyboard', 'keydown')])
            );
            await d.submit('external');
            await d.expectSubmissions([{ form: 'external', values: ['0'] }]);
        }
    },
    {
        name: 'form-external-disabled',
        async run(d: NumberFieldDriver) {
            await expect(d.nativeInput).toBeDisabled();
            await d.checkpoint('disabled numeric input contributes no entry', { ...fieldState(5), submitted: [] });
            await d.submit('external');
            await d.expectSubmissions([{ form: 'external', values: [] }]);
        }
    },
    {
        name: 'form-external-reset',
        async run(d: NumberFieldDriver) {
            await d.checkpoint('the initial default belongs to the external form', fieldState(4));
            await d.input.press('ArrowUp');
            const changes = [{ value: 5, reason: 'keyboard' }];
            const commits = [commit(5, 'keyboard', 'keydown')];
            const edited = fieldState(5, '5', changes, commits);
            await d.page.getByRole('button', { name: 'Change default' }).click();
            await d.page.locator('#local').evaluate(async (form: HTMLFormElement) => {
                form.reset();
                await new Promise<void>((resolve) => setTimeout(resolve, 0));
            });
            await d.checkpoint('reset of the ancestor form leaves the external value alone', edited);

            const owner = d.page.locator('#external');
            await owner.evaluate(async (form: HTMLFormElement) => {
                form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
                form.reset();
                await new Promise<void>((resolve) => setTimeout(resolve, 0));
            });
            await d.checkpoint('canceled reset preserves the edit', edited);
            await owner.evaluate((form: HTMLFormElement) => form.reset());
            await d.checkpoint(
                'owner reset',
                d.framework === 'angular' ? fieldState(4, '4', changes, commits) : edited
            );
        }
    }
];

const fieldComposition = [
    {
        name: 'field-blur',
        async run(d: NumberFieldDriver) {
            await d.compositionCheckpoint('required state starts neutral', compositionState([], ''));
            await expect(d.input).toHaveAttribute('aria-labelledby', 'amount-label');
            await expect(d.nativeInput).toHaveAttribute('name', 'amount');
            await expect(d.page.locator('#amount-label')).toHaveAttribute('for', (await d.input.getAttribute('id'))!);
            await d.page.locator('#amount-label').click();
            await expect(d.input).toBeFocused();
            await d.compositionCheckpoint('label focus reaches all parts', compositionState(['focused'], ''));
            await d.blur();
            await d.compositionCheckpoint(
                'first blur of an unchanged required field',
                compositionState([d.framework === 'angular' ? 'invalid' : 'valid', 'touched'], '')
            );
            await d.type('0');
            await d.compositionCheckpoint(
                'zero is filled and clears the required error',
                compositionState(['valid', 'touched', 'dirty', 'filled', 'focused'], '0')
            );
            if (d.page.context().browser()?.browserType().name() !== 'webkit') {
                const area = await d.page.getByText('Scrub amount', { exact: true }).boundingBox();
                if (!area) throw new Error('Scrub area is unavailable');
                await d.page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
                await d.page.mouse.down();
                const cursor = d.page.locator('body > [data-cursor]');
                await expect(cursor).toHaveAttribute('data-scrubbing', '');
                await expect(cursor).toHaveAttribute('data-filled', '');
                await expect(cursor).toHaveAttribute('data-dirty', '');
                await d.page.mouse.up();
            }
            await d.type('');
            await d.blur();
            await d.compositionCheckpoint(
                'returning to the initial value clears dirty',
                compositionState(['invalid', 'touched'], '')
            );
            await d.input.press('F2');
            await expect(d.input).toBeDisabled();
            await expect(d.nativeInput).toBeDisabled();
            await d.compositionCheckpoint('disabling clears focus and suppresses the error', {
                ...compositionState(['touched'], ''),
                entries: []
            });
        }
    },
    {
        name: 'field-submit',
        async run(d: NumberFieldDriver) {
            const submissions = d.page.locator('[data-submissions]');
            await d.compositionCheckpoint('off-grid value starts neutral', compositionState(['filled'], '1.25'));
            await d.submit();
            await expect(submissions).toHaveText('0');
            await expect(d.input).toBeFocused();
            await d.compositionCheckpoint(
                'submit links the step error and focuses the visible input',
                compositionState(['invalid', 'filled', 'focused'], '1.25')
            );
            await d.type('2');
            await d.compositionCheckpoint(
                'an accepted edit clears the submit error',
                compositionState(['valid', 'dirty', 'filled', 'focused'], '2')
            );
            await d.submit();
            await expect(submissions).toHaveText('1');
            await d.blur();
            await d.page.getByRole('button', { name: 'Reset' }).click();
            await d.compositionCheckpoint(
                'native reset',
                d.framework === 'angular'
                    ? compositionState(['filled'], '1.25')
                    : compositionState(['valid', 'touched', 'dirty', 'filled'], '2')
            );
        }
    }
];

const scenarios = [...defaults, ...editing, ...drafts, ...ime, ...interactions, ...forms, ...fieldComposition];

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new NumberFieldDriver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.numberFieldParity.nativeEvents)
});

for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL, browserName }, info) => {
        test.skip(browserName !== 'chromium' && scenario.name.startsWith('ime-'), 'Native IME injection requires CDP.');
        await run(scenario, { browser, baseURL }, info);
    });
}
