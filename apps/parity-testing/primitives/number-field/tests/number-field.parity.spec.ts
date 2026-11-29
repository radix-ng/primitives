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

    async goto(name: string) {
        if (name.startsWith('scrub-')) {
            await this.page.addInitScript(() => {
                Element.prototype.requestPointerLock = () =>
                    Promise.reject(new Error('Pointer lock denied in fixture'));
            });
        }
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        await expect(this.input).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.numberFieldParity.reference);
    }

    async type(text: string) {
        await this.input.focus();
        await this.input.fill(text);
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

    async checkpoint(name: string, expected: FieldState) {
        const read = () =>
            this.input.evaluate((input: HTMLInputElement) => ({
                text: input.value,
                submitted: new FormData(input.closest('form')!).getAll('amount'),
                changes: window.numberFieldParity.changes,
                commits: window.numberFieldParity.commits
            }));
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

const scenarios = [...defaults, ...editing, ...interactions];

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new NumberFieldDriver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.numberFieldParity.nativeEvents)
});

for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
