import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare.ts';
import { createParityRunner } from '../../../shared/run-scenario.ts';
import type {} from '../src/contract';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements: unknown[] = [];
    metadata?: Window['comboboxParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    get input() {
        return this.page.getByRole('combobox', { name: 'Fruit' });
    }

    async goto(name: string) {
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        await expect(this.input).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.comboboxParity.reference);
    }

    async action(name: string) {
        await this.page
            .getByText(name, { exact: true })
            .evaluate((button: HTMLButtonElement) => button.click(), undefined, { timeout: 5000 });
    }

    async step(
        name: string,
        text: string,
        open: boolean,
        options: string[],
        submitted: string[],
        groups: string[] = []
    ) {
        const read = () =>
            this.input.evaluate((input: HTMLInputElement) => {
                const values = (selector: string) =>
                    [...document.querySelectorAll<HTMLElement>(selector)]
                        .filter(
                            (element) =>
                                element.getClientRects().length > 0 &&
                                getComputedStyle(element).visibility === 'visible'
                        )
                        .map((element) => element.textContent!.trim());
                return {
                    text: input.value,
                    open: input.getAttribute('aria-expanded') === 'true',
                    options: values('[role=option]'),
                    submitted: new FormData(document.querySelector<HTMLFormElement>('#owner')!).getAll('fruit'),
                    groups: values('[data-group]')
                };
            });
        await expect.poll(read, { message: name }).toEqual({ text, open, options, submitted, groups });
        this.checkpoints.push({ name, state: await read() });
    }

    async submit() {
        await this.page.locator('#owner').evaluate((form: HTMLFormElement) => form.requestSubmit());
    }
}

const fruits = ['Apple', 'Apricot', 'Pear'];
const scenarios = [
    {
        name: 'ownership',
        async run(d: Driver) {
            await d.step('explicit null and false win over defaults', '', false, [], ['']);
            await d.action('Toggle');
            await expect
                .poll(() => d.page.evaluate(() => window.comboboxParity.openings))
                .toEqual([{ open: true, reason: 'trigger-press' }]);
            await d.step('ignored request leaves the popup closed', '', false, [], ['']);
            await d.action('Open from parent');
            await d.step('parent opens the popup', '', true, fruits, ['']);
            await d.page.getByRole('option', { name: 'Apple', exact: true }).click({ timeout: 5000 });
            await expect
                .poll(() => d.page.evaluate(() => window.comboboxParity.selections))
                .toEqual([{ value: 'Apple', reason: 'item-press' }]);
            await d.step('a veto preserves selection and query', '', true, fruits, ['']);
            await d.action('Select Pear from parent');
            await d.step('external selection displays the label and serializes', 'Pear', true, fruits, ['Pear']);
        }
    },
    {
        name: 'query-ownership',
        async run(d: Driver) {
            await d.step('initial controlled query', 'owned', false, [], ['']);
            await d.input.fill('edited');
            await d.step('parent keeps the native text and filter', 'owned', true, ['owned'], ['']);
            await d.action('Replace query');
            await d.step('parent replacement updates text and filter', 'edited', true, ['edited'], ['']);
        }
    },
    {
        name: 'late-defaults',
        async run(d: Driver) {
            await d.step('omitted defaults start empty and closed', '', false, [], ['']);
            await d.action('Replace defaults');
            await d.step('late defaults leave the initialized state alone', '', false, [], ['']);
            expect(await d.page.evaluate(() => window.comboboxParity.openings)).toEqual([]);
        }
    },
    {
        name: 'groups',
        async run(d: Driver) {
            await d.input.fill('Ap');
            await d.step(
                'search narrows a group and drops empty groups',
                'Ap',
                true,
                ['Apple', 'Apricot'],
                [''],
                ['Fruit']
            );
            await d.action('Server results');
            await d.step(
                'server results replace local matches in their group',
                'Ap',
                true,
                ['Carrot'],
                [''],
                ['Vegetables']
            );
            await d.action('No server results');
            await d.step('an empty server collection remains empty', 'Ap', true, [], ['']);
            await d.action('Server results');
            await expect(d.page.getByRole('option', { name: 'Carrot' })).toBeVisible();
            await d.input.press('ArrowDown');
            await expect(d.input).toHaveAttribute('aria-activedescendant', /.+/);
            await d.input.press('Enter');
            await d.step('keyboard selection commits the external item', 'Carrot', false, [], ['Carrot']);
        }
    },
    {
        name: 'native-form',
        async run(d: Driver) {
            await d.input.fill('Apr');
            await d.step('search is not the committed native value', 'Apr', true, ['Apricot'], ['']);
            await d.submit();
            expect(await d.page.evaluate(() => window.comboboxParity.submissions)).toEqual([]);
            await d.input.fill('Apri');
            await d.step('a new search stays separate from submission', 'Apri', true, ['Apricot'], ['']);
            await d.input.press('ArrowDown');
            await expect(d.input).toHaveAttribute('aria-activedescendant', /.+/);
            await d.input.press('Enter');
            await d.step(
                'selection fills the input and belongs to the external form',
                'Apricot',
                false,
                [],
                ['Apricot']
            );
            expect(
                await d.page.locator('#local').evaluate((form: HTMLFormElement) => new FormData(form).getAll('fruit'))
            ).toEqual([]);
            await d.submit();
            await expect.poll(() => d.page.evaluate(() => window.comboboxParity.submissions)).toEqual([['Apricot']]);
            await d.page.locator('#owner').evaluate((form: HTMLFormElement) => form.reset());
            const reset = d.framework === 'angular' ? '' : 'Apricot';
            await d.step('native reset', reset, false, [], [reset]);
        }
    }
];

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.comboboxParity?.selections)
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
