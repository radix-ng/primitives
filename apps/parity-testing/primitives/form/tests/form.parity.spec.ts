import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare';
import { createParityRunner } from '../../../shared/run-scenario';
import type {} from '../src/contract';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements = [];
    metadata?: Window['formParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    async goto(name: string) {
        await this.page.route('**/received?*', (route) =>
            route.fulfill({ contentType: 'text/plain', body: 'Received' })
        );
        await this.page.goto(`/${this.framework}.html?case=${name}`);
        await expect(this.page.getByRole('button', { name: 'Send' })).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.formParity.reference);
    }
}

const scenarios = ['native-action', 'native-submitter', 'spa-action'].map((name) => ({
    name,
    async run(d: Driver) {
        const { page } = d;
        const email = page.getByRole('textbox', { name: 'Email' });
        const send = page.getByRole('button', { name: 'Send' });
        const submitted = page.getByTestId('submitted');
        const originalUrl = page.url();
        const value = 'ada@example.com';

        await send.click();
        await expect(email).toBeFocused();
        await expect(page).toHaveURL(originalUrl);
        await expect(submitted).toBeEmpty();
        d.checkpoints.push({ name: 'invalid submit', state: { focusedEmail: true, navigated: false, submitted: '' } });

        await email.fill(value);
        await send.click();
        if (name === 'spa-action') {
            await expect(submitted).toHaveText(value);
            await expect(page).toHaveURL(originalUrl);
            d.checkpoints.push({
                name: 'valid submit',
                state: { navigated: false, submitted: await submitted.textContent() }
            });
        } else {
            await expect(page).toHaveURL(/\/received\?/);
            const entries = [...new URL(page.url()).searchParams.entries()];
            expect(entries).toEqual([
                ['email', value],
                ['intent', 'send']
            ]);
            d.checkpoints.push({ name: 'valid submit', state: { navigated: true, entries } });
        }
    }
}));

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: async () => undefined
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
