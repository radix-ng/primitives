import { expect, Page, test } from '@playwright/test';

/**
 * Behavioral checks for Scroll Area that need a real browser — jsdom has no layout, so overflow
 * metrics, the thumb `translate3d` tracking, the focusable-viewport rule, and the `data-scrolling`
 * toggle can only be exercised here. Drives the built Storybook.
 */
async function gotoStory(page: Page, storyId: string, theme = 'light'): Promise<string[]> {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text());
    });
    await page.goto(`/iframe.html?id=${storyId}&viewMode=story&globals=theme:${theme}`);
    await page.waitForSelector('#storybook-root', { state: 'attached' });
    return errors;
}

const viewport = '[rdxScrollAreaViewport]';
const scrollbar = '[rdxScrollAreaScrollbar]';
const thumb = '[rdxScrollAreaThumb]';

test.describe('Scroll Area behavior', () => {
    test('overflowing content makes the viewport scrollable and focusable', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-scroll-area--default');

        // Real layout: the content overflows the fixed-height viewport.
        const metrics = await page.locator(viewport).evaluate((el) => ({
            client: el.clientHeight,
            scroll: el.scrollHeight
        }));
        expect(metrics.client).toBeGreaterThan(0);
        expect(metrics.client).toBeLessThan(metrics.scroll);

        // The viewport is keyboard-focusable while it overflows.
        await expect(page.locator(viewport)).toHaveAttribute('tabindex', '0');

        // The vertical scrollbar is rendered and visible.
        await expect(page.locator(scrollbar)).toBeVisible();
        await expect(page.locator(scrollbar)).toHaveAttribute('data-orientation', 'vertical');

        expect(errors).toEqual([]);
    });

    test('scrolling moves the thumb', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-scroll-area--default');

        const transformBefore = await page.locator(thumb).evaluate((el) => getComputedStyle(el).transform);

        // Programmatic scroll fires the viewport scroll handler that positions the thumb.
        await page.locator(viewport).evaluate((el) => {
            el.scrollTop = 150;
            el.dispatchEvent(new Event('scroll'));
        });

        // The thumb tracks the scroll position via translate3d — its transform changes.
        await expect
            .poll(() => page.locator(thumb).evaluate((el) => getComputedStyle(el).transform))
            .not.toBe(transformBefore);

        expect(errors).toEqual([]);
    });

    for (const theme of ['light', 'dark']) {
        test(`scrollbars share the hover, thumb and focus styles in ${theme}`, async ({ page }) => {
            for (const story of ['default', 'horizontal', 'both-scrollbars', 'gradient-fade']) {
                await page.mouse.move(0, 0);
                const errors = await gotoStory(page, `primitives-scroll-area--${story}`, theme);
                await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

                const scrollViewport = page.locator(viewport);
                const tracks = page.locator(scrollbar);
                await expect(tracks).toHaveCount(story === 'both-scrollbars' ? 2 : 1);
                for (const track of await tracks.all()) {
                    await expect(track).toHaveCSS('opacity', '0');
                    await expect(track).toHaveCSS('pointer-events', 'none');
                }

                await scrollViewport.focus();
                const focusOutline = story === 'gradient-fade' ? page.locator('[rdxScrollAreaRoot]') : scrollViewport;
                await expect(focusOutline).toHaveCSS('outline-width', '2px');

                await scrollViewport.hover();
                for (const track of await tracks.all()) {
                    await expect(track).toHaveCSS('opacity', '1');
                    await expect(track).toHaveCSS('pointer-events', 'auto');
                    const orientation = await track.getAttribute('data-orientation');
                    await expect(track).toHaveCSS(orientation === 'horizontal' ? 'height' : 'width', '16px');
                    const handle = track.locator(thumb);
                    const foreground = await handle.evaluate((node) => getComputedStyle(node).color);
                    await expect(handle).toHaveCSS('background-color', foreground);
                }
                expect(errors).toEqual([]);
            }
        });
    }

    test('the scrollable Tabs list keeps its role and arrow navigation', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-scroll-area--combining-with-tabs');
        const list = page.getByRole('tablist');
        await expect(list).toHaveAttribute('rdxScrollAreaViewport', '');
        await expect(list).toHaveAttribute('data-has-overflow-x', '');

        const overview = list.getByRole('tab', { name: 'Overview' });
        await overview.focus();
        await page.keyboard.press('ArrowRight');
        await expect(list.getByRole('tab', { name: 'Activity' })).toBeFocused();
        expect(errors).toEqual([]);
    });

    for (const [story, axis] of [
        ['gradient-fade', 'y'],
        ['combining-with-tabs', 'x']
    ] as const) {
        test(`the ${story} mask follows the viewport's scroll distance`, async ({ page }) => {
            const errors = await gotoStory(page, `primitives-scroll-area--${story}`);
            const scrollViewport = page.locator(viewport);
            const mask = () => scrollViewport.evaluate((node) => getComputedStyle(node).maskImage);
            await expect.poll(mask).toMatch(/^linear-gradient/);
            const before = await mask();
            await scrollViewport.evaluate((node, axis) => {
                node.scrollTo(axis === 'x' ? 80 : 0, axis === 'y' ? 80 : 0);
            }, axis);
            await expect.poll(mask).not.toBe(before);
            expect(errors).toEqual([]);
        });
    }
});
