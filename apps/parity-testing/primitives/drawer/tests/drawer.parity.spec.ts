import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare.ts';
import { createParityRunner } from '../../../shared/run-scenario.ts';
import type {} from '../src/contract';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements: unknown[] = [];
    metadata?: Window['drawerParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    get popup() {
        return this.page.getByRole('dialog', { name: 'Snap drawer' });
    }

    async goto(name: string) {
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        await expect(this.button('Open drawer')).toBeVisible();
        this.metadata = await this.page.evaluate(() => window.drawerParity.reference);
    }

    button(name: string) {
        return this.page.getByRole('button', { name, exact: true });
    }

    async state(name: string, revealed: number) {
        const read = () =>
            this.popup.evaluate((element) => Math.round(window.innerHeight - element.getBoundingClientRect().top));
        await expect.poll(read, { message: name }).toBe(revealed);
        this.checkpoints.push({ name, state: { revealed } });
    }

    async open() {
        await this.button('Open drawer').click();
        await expect(this.popup).toBeVisible();
    }

    async close() {
        await this.button('Close drawer').click();
        await expect(this.popup).toHaveCount(0);
    }

    async drag(distance: number) {
        const handle = this.page.locator('[data-handle]');
        const bounds = await handle.boundingBox();
        if (!bounds) throw new Error('Drag handle unavailable');
        const x = bounds.x + bounds.width / 2;
        const y = bounds.y + bounds.height / 2;
        await this.page.mouse.move(x, y);
        await this.page.mouse.down();
        await this.page.mouse.move(x, y + distance, { steps: 6 });
        await expect(this.popup).toHaveAttribute('data-swiping', '');
        await this.page.mouse.up();
        await expect(this.popup).not.toHaveAttribute('data-swiping');
    }

    async requests(expected: (string | number | null)[]) {
        await expect
            .poll(() => this.page.evaluate(() => window.drawerParity.requests))
            .toEqual(expected.map((value) => ({ value, reason: 'swipe' })));
    }
}

const scenarios = [
    {
        name: 'null',
        async run(d: Driver) {
            await d.open();
            await d.state('explicit null displays the unsnapped drawer', 400);
            await d.close();
            await d.open();
            await d.state('reopening preserves explicit null', 400);
            await expect
                .poll(() => d.page.evaluate(() => window.drawerParity.requests))
                .toEqual([{ value: '280px', reason: 'close-press' }]);
        }
    },
    {
        name: 'controlled',
        async run(d: Driver) {
            await d.open();
            await d.state('controlled initial snap', 280);
            await d.drag(125);
            await d.requests(['160px']);
            await d.state('refused swipe returns to the accepted position', 280);
            await d.button('Accept snaps').click();
            await d.drag(125);
            await d.requests(['160px', '160px']);
            await d.state('accepted swipe moves to the next position', 160);
            await d.button('Veto snaps').click();
            await d.drag(-110);
            await d.requests(['160px', '160px', '280px']);
            await d.state('canceled swipe leaves the current position unchanged', 160);
            await d.close();
            await d.open();
            await d.state('reopen retains the accepted controlled position', 160);
        }
    },
    {
        name: 'late-default',
        async run(d: Driver) {
            await d.button('Replace default').click();
            await d.open();
            await d.state('late default is ignored', 280);
            await d.drag(125);
            await d.requests(['160px']);
            await d.state('uncontrolled swipe settles at the new point', 160);
            await d.close();
            await d.open();
            await d.state('reopen retains the accepted uncontrolled position', 160);
        }
    }
];

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.drawerParity?.requests)
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
