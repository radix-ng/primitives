import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare.ts';
import { createParityRunner } from '../../../shared/run-scenario.ts';
import type {} from '../src/contract';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements: unknown[] = [];
    metadata?: Window['navigationMenuParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    async goto(name: string) {
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        await expect(this.button('Products')).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.navigationMenuParity.reference);
    }
    button(name: string) {
        return this.page.getByRole('button', { name, exact: true });
    }
    async action(name: string) {
        await this.button(name).evaluate((button: HTMLButtonElement) => button.click());
    }
    async state(name: string, active: string | null) {
        const read = () =>
            this.page.evaluate(() => ({
                active: document.querySelector('nav button[aria-expanded=true]')?.textContent?.trim() ?? null,
                panels: [...document.querySelectorAll<HTMLElement>('[data-panel]')]
                    .filter(
                        (element) =>
                            element.getClientRects().length && getComputedStyle(element).visibility === 'visible'
                    )
                    .map((element) => element.textContent!.trim())
            }));
        await expect.poll(read, { message: name }).toEqual({
            active,
            panels: active ? [active + ' destination'] : []
        });
        this.checkpoints.push({ name, state: await read() });
    }
    async request(value: string | null, reason: string, previous: string | null) {
        const read = () => this.page.evaluate(() => window.navigationMenuParity.requests.at(-1));
        await expect.poll(read).toEqual(expect.objectContaining({ value, reason, previous }));
        this.checkpoints.push({ name: reason + ': ' + value, state: { value, reason, previous } });
    }
}

const scenarios = [
    {
        name: 'controlled',
        async run(d: Driver) {
            await d.state('explicit null keeps the menu closed', null);
            await d.button('Products').press('Enter');
            await d.request('Products', 'trigger-press', null);
            await d.state('ignored click leaves the menu closed', null);
            await d.action('Open Products from parent');
            await d.state('parent activates products', 'Products');
            await d.button('Resources').hover();
            await d.request('Resources', 'trigger-hover', 'Products');
            await d.state('ignored hover retains the current panel', 'Products');
            await d.page.evaluate(() => {
                window.navigationMenuParity.accept = true;
            });
            await d.button('Resources').press('ArrowDown');
            await d.request('Resources', 'list-navigation', 'Products');
            await d.state('accepted keyboard request switches the panel', 'Resources');
            await d.page.evaluate(() => {
                window.navigationMenuParity.veto = true;
            });
            await d.button('Resources').press('Escape');
            await d.request(null, 'escape-key', 'Resources');
            await d.state('canceled Escape retains the panel', 'Resources');
        }
    },
    {
        name: 'late-default',
        async run(d: Driver) {
            await d.state('uncontrolled omission starts closed', null);
            await d.action('Replace default');
            await d.state('late default does not activate a panel', null);
            await d.button('Products').press('Enter');
            await d.request('Products', 'trigger-press', null);
            await d.state('uncontrolled click activates a panel', 'Products');
        }
    }
];
const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.navigationMenuParity?.requests)
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
