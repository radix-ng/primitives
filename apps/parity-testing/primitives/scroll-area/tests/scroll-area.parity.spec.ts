import { expect, test, type Locator, type Page } from '@playwright/test';
import type { Checkpoint } from '../../../shared/compare.ts';
import { createParityRunner } from '../../../shared/run-scenario.ts';

class ScrollAreaDriver {
    readonly checkpoints: Checkpoint[] = [];
    readonly measurements: unknown[] = [];
    readonly errors: string[] = [];
    metadata?: Window['scrollAreaReference'];

    constructor(
        readonly page: Page,
        readonly framework: 'angular' | 'react'
    ) {
        page.on('pageerror', (error) => this.errors.push(error.message));
    }

    get viewport() {
        return this.page.getByTestId('viewport');
    }

    get verticalTrack() {
        return this.page.getByTestId('vertical-track');
    }

    get verticalThumb() {
        return this.page.getByTestId('vertical-thumb');
    }

    async goto(name: string) {
        await this.page.goto('/' + this.framework + '.html?case=' + name);
        if (name === 'resize') {
            await expect(this.page.getByTestId('horizontal-thumb')).toBeVisible();
        } else {
            await expect(this.verticalThumb).toBeVisible();
        }
        this.metadata = await this.page.evaluate(() => window.scrollAreaReference);
    }

    async check<T>(name: string, read: () => Promise<T>, state: T) {
        await expect.poll(read, name).toEqual(state);
        this.checkpoints.push({ name, state: await read() });
    }

    async pointAt(target: Locator, x = 0.5, y = 0.5) {
        const bounds = (await target.boundingBox())!;
        const point = { x: bounds.x + bounds.width * x, y: bounds.y + bounds.height * y };
        await this.page.mouse.move(point.x, point.y);
        return point;
    }

    snapState() {
        return this.viewport.evaluate((viewport) => ({
            snap: getComputedStyle(viewport).scrollSnapType,
            focused: document.activeElement === viewport,
            betweenSnapPoints: viewport.scrollTop > 0 && viewport.scrollTop % 160 !== 0
        }));
    }

    verticalPosition() {
        return this.viewport.evaluate((viewport) => viewport.scrollTop);
    }

    async setVerticalPosition(position: number) {
        await this.viewport.evaluate((viewport, top) => (viewport.scrollTop = top), position);
        await expect.poll(() => this.verticalPosition()).toBe(position);
    }
}

const scenarios: { name: string; run(driver: ScrollAreaDriver): Promise<void> }[] = [
    {
        name: 'focus',
        async run(driver) {
            const { page, viewport, verticalTrack, verticalThumb } = driver;
            await page.getByRole('textbox', { name: 'Before' }).focus();
            await page.keyboard.press('Tab');
            await driver.check(
                'the native viewport owns focus and the scrollbar is decorative',
                async () => ({
                    focused: await viewport.evaluate((el) => el === document.activeElement),
                    role: await viewport.getAttribute('role'),
                    scrollbarHidden: await verticalTrack.getAttribute('aria-hidden')
                }),
                { focused: true, role: null, scrollbarHidden: 'true' }
            );

            const before = await driver.verticalPosition();
            await page.keyboard.press('ArrowDown');
            await driver.check(
                'the focused viewport still scrolls by keyboard',
                async () => (await driver.verticalPosition()) > before,
                true
            );
            await driver.pointAt(verticalThumb);
            await page.mouse.down();
            await page.mouse.up();
            await expect(viewport).toBeFocused();
            await driver.pointAt(verticalTrack, 0.5, 0.6);
            await page.mouse.down();
            await page.mouse.up();
            await expect(viewport).toBeFocused();
            await page.keyboard.press('Tab');
            await expect(page.getByRole('textbox', { name: 'After' })).toBeFocused();
        }
    },
    {
        name: 'snap',
        async run(driver) {
            const { page, viewport, verticalTrack, verticalThumb } = driver;
            await viewport.focus();

            const thumbPoint = await driver.pointAt(verticalThumb);
            await page.mouse.down();
            await page.mouse.move(thumbPoint.x, thumbPoint.y + 13);
            await driver.check('thumb drag moves freely between snap points', () => driver.snapState(), {
                snap: 'none',
                focused: true,
                betweenSnapPoints: true
            });
            await page.mouse.up();
            await expect.poll(() => viewport.evaluate((el) => getComputedStyle(el).scrollSnapType)).toBe('y mandatory');

            await driver.setVerticalPosition(0);
            const trackPoint = await driver.pointAt(verticalTrack, 0.5, 0.58);
            await page.mouse.down();
            await driver.check('track press suspends snap before jumping', () => driver.snapState(), {
                snap: 'none',
                focused: true,
                betweenSnapPoints: true
            });
            const afterJump = await driver.verticalPosition();
            await page.mouse.move(trackPoint.x, trackPoint.y + 15);
            await driver.check(
                'track press continues as a drag',
                async () => (await driver.verticalPosition()) > afterJump,
                true
            );
            await page.mouse.up();
            await driver.setVerticalPosition(160);
            await driver.check('release restores authored snapping', () => driver.snapState(), {
                snap: 'y mandatory',
                focused: true,
                betweenSnapPoints: false
            });
        }
    },
    ...['pointer-cancel', 'missed-release'].map((name) => ({
        name,
        async run(driver: ScrollAreaDriver) {
            const { page, viewport, verticalThumb } = driver;
            await viewport.evaluate((el) => (el.style.scrollSnapType = 'y mandatory'));
            await verticalThumb.evaluate((el) =>
                el.addEventListener('pointerdown', (event) => (el.dataset.pointerId = String(event.pointerId)), {
                    once: true
                })
            );
            const point = await driver.pointAt(verticalThumb);
            await page.mouse.down();
            await page.mouse.move(point.x, point.y + 13);
            const pointerId = Number(await verticalThumb.getAttribute('data-pointer-id'));
            await driver.check(
                'the thumb captures the active pointer',
                () => verticalThumb.evaluate((el, id) => el.hasPointerCapture(id), pointerId),
                true
            );
            await expect.poll(() => driver.verticalPosition()).toBeGreaterThan(0);

            const position = await driver.verticalPosition();
            const otherPointer = {
                pointerId: pointerId + 1,
                pointerType: 'touch',
                clientY: point.y + 80,
                bubbles: true
            };
            await verticalThumb.dispatchEvent('pointerdown', { ...otherPointer, button: 0, buttons: 1 });
            await verticalThumb.dispatchEvent('pointermove', { ...otherPointer, buttons: 1 });
            await verticalThumb.dispatchEvent('pointercancel', otherPointer);
            await driver.check(
                'another pointer cannot move or cancel the drag',
                async () => ({
                    samePosition: (await driver.verticalPosition()) === position,
                    captured: await verticalThumb.evaluate((el, id) => el.hasPointerCapture(id), pointerId)
                }),
                { samePosition: true, captured: true }
            );

            await verticalThumb.dispatchEvent(name === 'pointer-cancel' ? 'pointercancel' : 'pointermove', {
                bubbles: true,
                pointerId,
                pointerType: 'mouse',
                buttons: 0,
                clientY: point.y + 70
            });
            await driver.check(
                'the active pointer ends the drag and restores inline snap',
                () =>
                    viewport.evaluate((el) => ({
                        snap: el.style.scrollSnapType,
                        scrolledByLostRelease: el.scrollTop > 160
                    })),
                { snap: 'y mandatory', scrolledByLostRelease: false }
            );
            await expect
                .poll(() => verticalThumb.evaluate((el, id) => el.hasPointerCapture(id), pointerId))
                .toBe(false);
            await page.mouse.up();
        }
    })),
    {
        name: 'short-track',
        async run(driver) {
            const { page, verticalTrack, verticalThumb } = driver;
            await driver.setVerticalPosition(250);
            const point = await driver.pointAt(verticalThumb);
            await page.mouse.down();
            await page.mouse.move(point.x, point.y + 4);
            await driver.check(
                'drag with nonpositive travel preserves the scroll offset',
                () => driver.verticalPosition(),
                250
            );
            await page.mouse.up();

            // Leave a hit area on the track beside its oversized thumb.
            await verticalThumb.evaluate((el) => (el.style.width = '4px'));
            await driver.pointAt(verticalTrack, 0.85);
            await page.mouse.down();
            await driver.check(
                'track press with nonpositive travel preserves the offset',
                () => driver.verticalPosition(),
                250
            );
            await page.mouse.up();
        }
    },
    {
        name: 'rtl-horizontal',
        async run(driver) {
            const { page, viewport } = driver;
            const track = page.getByTestId('horizontal-track');
            const corner = page.getByTestId('corner');
            await expect(track).toBeVisible();
            await expect(corner).toBeVisible();
            await driver.check(
                'the corner joins both tracks and is decorative',
                () =>
                    corner.evaluate((el) => ({
                        width: el.offsetWidth,
                        height: el.offsetHeight,
                        hidden: el.getAttribute('aria-hidden')
                    })),
                { width: 12, height: 12, hidden: 'true' }
            );

            const point = await driver.pointAt(track, 0.5);
            await page.mouse.down();
            const read = () => viewport.evaluate((el) => el.scrollLeft);
            await driver.check('track press scrolls towards the RTL end', async () => (await read()) < 0, true);
            const initial = await read();
            await page.mouse.move(point.x - 28, point.y);
            await driver.check(
                'dragging left continues towards the RTL end',
                async () => (await read()) < initial,
                true
            );
            await page.mouse.up();
        }
    },
    {
        name: 'wheel',
        async run(driver) {
            const { page, viewport, verticalTrack } = driver;
            const pagePosition = () => page.evaluate(() => window.scrollY);
            await driver.pointAt(verticalTrack, 0.5, 0.4);
            await page.mouse.wheel(0, 70);
            await driver.check(
                'wheel scrolls the viewport through the track',
                async () => ({
                    viewport: await driver.verticalPosition(),
                    page: await pagePosition()
                }),
                { viewport: 70, page: 0 }
            );

            const limit = await viewport.evaluate((el) => el.scrollHeight - el.clientHeight);
            await driver.setVerticalPosition(limit);
            await page.mouse.wheel(0, 70);
            await driver.check(
                'wheel chains to the page at the viewport edge',
                async () => ({
                    reachedLimit: (await driver.verticalPosition()) === limit,
                    pageScrolled: (await pagePosition()) > 0
                }),
                { reachedLimit: true, pageScrolled: true }
            );
        }
    },
    {
        name: 'resize',
        async run(driver) {
            const { page, viewport, verticalTrack } = driver;
            const horizontalTrack = page.getByTestId('horizontal-track');
            const corner = page.getByTestId('corner');
            const keptTrack = await horizontalTrack.elementHandle();
            const size = page.getByRole('button', { name: 'Toggle content size' });
            const width = page.getByRole('button', { name: 'Toggle viewport width' });
            const state = async () => ({
                ...(await viewport.evaluate((node) => ({
                    x: node.hasAttribute('data-has-overflow-x'),
                    y: node.hasAttribute('data-has-overflow-y'),
                    tabIndex: node.tabIndex,
                    position: [node.scrollLeft, node.scrollTop]
                }))),
                vertical: await verticalTrack.isVisible(),
                horizontal: await horizontalTrack.isVisible(),
                corner: await corner.isVisible()
            });
            const fits = {
                x: false,
                y: false,
                tabIndex: -1,
                position: [0, 0],
                vertical: false,
                horizontal: true,
                corner: false
            };
            await driver.check(
                'fitting content hides unused tracks and removes the viewport from tab order',
                state,
                fits
            );
            driver.checkpoints.push({
                name: 'DOM lifetime while content fits',
                state: { verticalTrack: (await verticalTrack.count()) > 0, corner: (await corner.count()) > 0 }
            });

            await size.click();
            const overflowing = {
                x: true,
                y: true,
                tabIndex: 0,
                position: [0, 0],
                vertical: true,
                horizontal: true,
                corner: true
            };
            await driver.check('resized content gains tracks, corner and tab stop', state, overflowing);

            await viewport.evaluate((node) => node.scrollTo(90, 120));
            await driver.check('native scrolling sets both offsets', state, { ...overflowing, position: [90, 120] });
            await width.click();
            await driver.check('wider viewport preserves vertical scroll and clamps the fitting axis', state, {
                ...overflowing,
                x: false,
                position: [0, 120],
                corner: false
            });

            await size.click();
            await driver.check('smaller content returns to its fitting state', state, fits);
            await driver.check(
                'keepMounted preserves the original track',
                () => horizontalTrack.evaluate((node, original) => node === original, keptTrack),
                true
            );
        }
    },
    {
        name: 'overflow-css',
        async run(driver) {
            const { page, viewport } = driver;
            const start = '--scroll-area-overflow-y-start';
            const distance = (testId: string, name: string) =>
                page
                    .getByTestId(testId)
                    .evaluate((node, name) => getComputedStyle(node).getPropertyValue(name).trim(), name);
            await viewport.evaluate((node) => node.scrollTo(90, 120));
            await driver.check(
                'overflow values belong to the viewport and explicit inheritance works',
                async () => ({
                    distances: await viewport.evaluate((node) =>
                        ['x-start', 'x-end', 'y-start', 'y-end'].map((edge) =>
                            getComputedStyle(node)
                                .getPropertyValue('--scroll-area-overflow-' + edge)
                                .trim()
                        )
                    ),
                    explicit: await distance('explicit-distance', start),
                    alias: await distance('default-distance', '--audit-overflow'),
                    descendant: await distance('default-distance', start)
                }),
                {
                    distances: ['90px', '510px', '120px', '520px'],
                    explicit: '120px',
                    alias: '120px',
                    descendant: page.context().browser()?.browserType().name() === 'webkit' ? '120px' : '0px'
                }
            );
        }
    },
    {
        name: 'overscroll',
        async run(driver) {
            const { page, viewport, verticalTrack, verticalThumb } = driver;
            const horizontalThumb = page.getByTestId('horizontal-thumb');
            const horizontalTrack = page.getByTestId('horizontal-track');
            const size = (thumb: Locator, axis: 'width' | 'height') =>
                thumb.evaluate((el, property) => el.getBoundingClientRect()[property], axis);
            await expect(horizontalThumb).toBeVisible();
            await expect.poll(() => size(verticalThumb, 'height')).toBeCloseTo(148 / 5, 1);
            await expect.poll(() => size(horizontalThumb, 'width')).toBeCloseTo(188 / 4, 1);
            const initialHeight = await size(verticalThumb, 'height');
            const initialWidth = await size(horizontalThumb, 'width');
            const setOverscroll = (edge: 'start' | 'end' | 'rest') =>
                viewport.evaluate((el, edge) => {
                    const maxY = el.scrollHeight - el.clientHeight;
                    const maxX = el.scrollWidth - el.clientWidth;
                    if (edge === 'rest') {
                        Reflect.deleteProperty(el, 'scrollTop');
                        Reflect.deleteProperty(el, 'scrollLeft');
                    } else {
                        Object.defineProperties(el, {
                            scrollTop: { configurable: true, value: edge === 'start' ? -400 : maxY + 400 },
                            scrollLeft: { configurable: true, value: edge === 'start' ? 400 : -maxX - 400 }
                        });
                    }
                    el.dispatchEvent(new Event('scroll'));
                }, edge);
            for (const edge of ['start', 'end'] as const) {
                await setOverscroll(edge);
                await driver.check(
                    `compressed thumbs stay pinned at the ${edge} edge`,
                    async () => {
                        const [vThumb, vTrack, hThumb, hTrack] = await Promise.all([
                            verticalThumb.boundingBox(),
                            verticalTrack.boundingBox(),
                            horizontalThumb.boundingBox(),
                            horizontalTrack.boundingBox()
                        ]);
                        const yEdge =
                            edge === 'start'
                                ? vThumb!.y - vTrack!.y
                                : vThumb!.y + vThumb!.height - vTrack!.y - vTrack!.height;
                        const xEdge =
                            edge === 'start'
                                ? hThumb!.x + hThumb!.width - hTrack!.x - hTrack!.width
                                : hThumb!.x - hTrack!.x;
                        return {
                            yPinned: Math.abs(yEdge) < 1,
                            xPinned: Math.abs(xEdge) < 1,
                            shorter: vThumb!.height < initialHeight,
                            narrower: hThumb!.width < initialWidth
                        };
                    },
                    { yPinned: true, xPinned: true, shorter: true, narrower: true }
                );
            }
            await setOverscroll('rest');
            await driver.check(
                'resting sizes return when overscroll ends',
                async () => ({
                    height: (await size(verticalThumb, 'height')) === initialHeight,
                    width: (await size(horizontalThumb, 'width')) === initialWidth
                }),
                { height: true, width: true }
            );
        }
    }
];

const run = createParityRunner({
    differences: new URL('../expected-differences.json', import.meta.url),
    scenarios,
    createDriver: (page, framework) => new ScrollAreaDriver(page, framework),
    readNativeEvents: () => Promise.resolve([])
});

for (const scenario of scenarios) {
    test(scenario.name, ({ browser, baseURL }, info) =>
        run(
            {
                ...scenario,
                async run(driver) {
                    await scenario.run(driver);
                    expect(driver.errors).toEqual([]);
                }
            },
            { browser, baseURL },
            info
        )
    );
}

test('Angular restores snapping when the active thumb is removed', async ({ page }) => {
    const driver = new ScrollAreaDriver(page, 'angular');
    await driver.goto('remove-thumb');
    const { viewport, verticalThumb } = driver;
    await viewport.evaluate((el) => el.style.setProperty('scroll-snap-type', 'y mandatory', 'important'));
    await driver.pointAt(verticalThumb);
    await page.mouse.down();
    await expect.poll(() => viewport.evaluate((el) => getComputedStyle(el).scrollSnapType)).toBe('none');

    const position = await driver.verticalPosition();
    await driver.verticalTrack.dispatchEvent('pointerdown', {
        pointerId: 99,
        pointerType: 'touch',
        button: 0,
        buttons: 1,
        clientY: 120,
        bubbles: true
    });
    expect(await driver.verticalPosition()).toBe(position);

    await page.getByRole('button', { name: 'Remove thumb' }).evaluate((button) => button.click());
    await expect(verticalThumb).toHaveCount(0);
    await expect
        .poll(() =>
            viewport.evaluate((el) => [el.style.scrollSnapType, el.style.getPropertyPriority('scroll-snap-type')])
        )
        .toEqual(['y mandatory', 'important']);
    await page.mouse.up();
    expect(driver.errors).toEqual([]);
});
