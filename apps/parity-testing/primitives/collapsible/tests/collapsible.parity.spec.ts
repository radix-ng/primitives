import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare';
import { createParityRunner } from '../../../shared/run-scenario';
import type {} from '../src/contract';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements = [];
    metadata?: Window['collapsibleParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    async goto(name: string) {
        await this.page.goto(`/${this.framework}.html?case=${name}`);
        await expect(this.page.getByTestId('trigger')).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.collapsibleParity.reference);
    }

    async checkpoint(name: string) {
        const state = await this.page.evaluate(() => {
            const panel = document.querySelector<HTMLElement>('[data-testid="panel"]');
            const trigger = document.querySelector('[data-testid="trigger"]');
            return {
                mounted: !!panel,
                hidden: panel?.getAttribute('hidden') ?? null,
                open: trigger?.getAttribute('aria-expanded') === 'true',
                value: panel?.querySelector('input')?.value ?? null,
                changes: window.collapsibleParity.changes
            };
        });
        this.checkpoints.push({ name, state });
    }
}

const scenarios = ['unmounted', 'retained', 'findable'].map((name) => ({
    name,
    async run(d: Driver) {
        const trigger = d.page.getByTestId('trigger');
        const panel = d.page.getByTestId('panel');
        const input = panel.getByLabel('Draft');
        const retained = name !== 'unmounted';
        const expectedCount = retained ? 1 : 0;
        const assertClosed = async () => {
            await expect(trigger).toHaveAttribute('aria-expanded', 'false');
            await expect(panel).toBeHidden();
            await expect(panel).toHaveCount(expectedCount);
            if (retained) await expect(panel).toHaveAttribute('hidden', name === 'findable' ? 'until-found' : '');
        };

        await assertClosed();
        await d.checkpoint('initially closed');
        await trigger.press('Enter');
        await expect(input).toBeVisible();
        await input.fill('edited');
        await expect(panel).not.toHaveAttribute('data-starting-style');
        await expect(panel).toHaveCSS('opacity', '1');
        await d.checkpoint('open with native edits');

        await trigger.press('Enter');
        await expect(panel).toHaveAttribute('data-ending-style', '');
        await trigger.press('Enter');
        await expect(input).toHaveValue('edited');
        await expect(panel).toBeVisible();
        await expect(panel).not.toHaveAttribute('data-ending-style');
        await expect(panel).not.toHaveAttribute('data-starting-style');
        await expect(panel).toHaveCSS('opacity', '1');
        await d.checkpoint('reopening interrupts the exit and keeps the child');

        await trigger.press('Enter');
        await assertClosed();
        await d.checkpoint('exit finished');
        await trigger.press('Enter');
        await expect(input).toHaveValue(retained ? 'edited' : 'initial');
        await d.checkpoint('reopened after a completed exit');
    }
}));

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.collapsibleParity?.changes)
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
