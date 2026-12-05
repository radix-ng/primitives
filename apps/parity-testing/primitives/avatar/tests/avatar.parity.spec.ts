import { expect, test, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare';
import { createParityRunner } from '../../../shared/run-scenario';
import type {} from '../src/contract';

const imageBody = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32"/></svg>';

class Driver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements = [];
    readonly requests: string[] = [];
    metadata?: Window['avatarParity']['reference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {}

    async goto(name: string) {
        this.page.on('request', (request) => {
            const path = new URL(request.url()).pathname;
            if (path.startsWith('/avatar-fixture/')) this.requests.push(path);
        });
        await this.page.route('**/avatar-fixture/*.svg', (route) => {
            if (route.request().url().endsWith('/broken.svg')) return route.fulfill({ status: 404 });
            return route.fulfill({ contentType: 'image/svg+xml', body: imageBody });
        });
        await this.page.goto(`/${this.framework}.html?case=${name}`);
        await expect(this.page.getByTestId('avatar')).toBeAttached();
        this.metadata = await this.page.evaluate(() => window.avatarParity.reference);
    }

    async checkpoint(name: string, status: 'loading' | 'loaded' | 'error', expectedImage?: string) {
        await expect.poll(() => this.page.evaluate(() => window.avatarParity.statuses.at(-1))).toBe(status);
        const image = this.page.getByRole('img', { name: 'Ada' });
        const fallback = this.page.getByTestId('fallback');
        if (expectedImage) {
            await expect(image).toBeVisible();
            await expect(image).toHaveAttribute('src', expectedImage);
            await expect(fallback).toBeHidden();
            await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(32);
            expect(this.requests.filter((url) => url === expectedImage)).toHaveLength(1);
        } else {
            await expect(image).toHaveCount(0);
            await expect(fallback).toBeVisible();
            expect(this.requests).not.toContain('/avatar-fixture/initial.svg');
        }
        this.checkpoints.push({ name, state: { status, image: expectedImage ?? null, fallback: !expectedImage } });
    }
}

const scenarios = [
    {
        name: 'lazy-scroll',
        async run(d: Driver) {
            const avatar = d.page.getByTestId('avatar');
            await expect
                .poll(() =>
                    d.page
                        .getByRole('img', { name: 'Eager control' })
                        .evaluate((img: HTMLImageElement) => img.naturalWidth)
                )
                .toBe(32);
            expect(await avatar.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThan(10000);
            // Let the browser settle the initial layout and lazy observer before scrolling.
            await d.page.evaluate(
                () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
            );
            await d.checkpoint('offscreen fallback without a request', 'loading');
            await avatar.scrollIntoViewIfNeeded();
            await d.checkpoint('scrolled image loaded', 'loaded', '/avatar-fixture/initial.svg');
        }
    },
    {
        name: 'eager-replacement',
        async run(d: Driver) {
            await d.checkpoint('initial image loaded', 'loaded', '/avatar-fixture/initial.svg');
            await d.page.getByRole('button', { name: 'Replace image' }).click();
            await d.checkpoint('replacement image loaded', 'loaded', '/avatar-fixture/replaced.svg');
        }
    },
    {
        name: 'error-then-replacement',
        async run(d: Driver) {
            await d.checkpoint('failed image keeps the fallback', 'error');
            expect(d.requests).toContain('/avatar-fixture/broken.svg');
            await d.page.getByRole('button', { name: 'Replace image' }).click();
            await d.checkpoint('successful replacement hides the fallback', 'loaded', '/avatar-fixture/replaced.svg');
        }
    }
];
const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new Driver(page, framework),
    readNativeEvents: (driver) => driver.page.evaluate(() => window.avatarParity.statuses)
});
for (const scenario of scenarios) {
    test(scenario.name, async ({ browser, baseURL }, info) => run(scenario, { browser, baseURL }, info));
}
