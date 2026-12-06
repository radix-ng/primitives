import { expect, test } from '@playwright/test';
import { holdExitAnimations } from '../helpers/exit-animations';

for (const name of ['default', 'animated']) {
    test(`Tabs ${name} switches inside the same viewport and keeps the Panel on a quick return`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto(`/iframe.html?id=primitives-tabs--${name}&viewMode=story`);
        const viewport = page.locator('.demo-tabs-viewport');
        const overview = page.getByRole('tabpanel', { name: 'Overview', includeHidden: true });
        const projects = page.getByRole('tabpanel', { name: 'Projects', includeHidden: true });
        await expect(overview).toBeVisible();
        await expect(viewport).toHaveCSS('min-height', '128px');
        const initialHeight = await viewport.evaluate((element) => element.getBoundingClientRect().height);
        await overview.evaluate((element) => element.setAttribute('data-test-original', ''));

        const exit = await holdExitAnimations(page, ['[rdxTabsPanel]'], 'data-ending-style');
        await page.getByRole('tab', { name: 'Projects', exact: true }).click();
        await expect(overview).toHaveAttribute('inert', '');
        await expect(overview).toHaveAttribute('data-ending-style', '');
        await expect(projects).toBeVisible();
        await expect.poll(exit.count).toBeGreaterThan(0);
        await exit.seek(0.5);
        const middle = await overview.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            return { opacity: Number(getComputedStyle(element).opacity), x: rect.x };
        });
        expect(middle.opacity).toBeGreaterThan(0);
        expect(middle.opacity).toBeLessThan(1);
        if (name === 'animated') {
            await expect(overview).toHaveAttribute('data-activation-direction', 'right');
            expect(middle.x).toBeLessThan((await viewport.boundingBox())!.x);
        }

        await exit.dispose();
        await page.getByRole('tab', { name: 'Overview', exact: true }).click();
        await expect(overview).toHaveAttribute('data-test-original', '');
        await expect(overview).toHaveCSS('opacity', '1');
        await expect(projects).toBeHidden();
        expect(await viewport.evaluate((element) => element.getBoundingClientRect().height)).toBe(initialHeight);
    });
}

test('Tabs skips panel and indicator motion with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/iframe.html?id=primitives-tabs--animated&viewMode=story&globals=theme:dark');
    await page.getByRole('tab', { name: 'Projects', exact: true }).click();
    const panel = page.getByRole('tabpanel', { name: 'Projects' });
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS('transition-duration', '0s');
    await expect(panel).toHaveCSS('translate', 'none');
    await expect(page.locator('[rdxTabsIndicator]')).toHaveCSS('transition-duration', '0s');
});

test('Tabs two-way controlled binding accepts requests and respects cancellation', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/iframe.html?id=primitives-tabs--controlled&viewMode=story');
    const account = page.getByRole('tab', { name: 'Account' });
    const security = page.getByRole('tab', { name: 'Security' });
    await expect(account).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('checkbox', { name: 'Block changes' }).check();
    await security.press('Enter');
    await expect(account).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('controlled-value')).toHaveText('Selected: account');
    await expect(page.getByTestId('controlled-requests')).toHaveText('Requests: 1');
    await page.getByRole('checkbox', { name: 'Block changes' }).uncheck();
    await security.press('Enter');
    await expect(security).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByTestId('controlled-value')).toHaveText('Selected: security');
    await expect(page.getByTestId('controlled-requests')).toHaveText('Requests: 2');
    // The outgoing Panel remains visible and inert for its first exit frame.
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await expect(page.getByRole('tabpanel')).toHaveText('Update your security preferences.');
    expect(errors).toEqual([]);
});

test('Tabs object values preserve typed application state and whole-Panel presence', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/iframe.html?id=primitives-tabs--object-values&viewMode=story');
    const account = page.getByRole('tab', { name: 'Account' });
    const security = page.getByRole('tab', { name: 'Security' });
    await expect(account).toHaveAttribute('aria-selected', 'true');
    await account.focus();
    await page.keyboard.press('ArrowRight');
    await expect(security).toBeFocused();
    await expect(account).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(security).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('output')).toHaveText('Selected: Security');
    await expect(page.getByRole('tabpanel')).toHaveCount(1);
    await expect(page.getByRole('tabpanel')).toHaveText('Update your security preferences.');
    expect(errors).toEqual([]);
});

test('Tabs public indicator follows the selected Tab through its CSS transition', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/iframe.html?id=primitives-tabs--indicator&viewMode=story');
    const indicator = page.locator('[rdxTabsIndicator]');
    await expect(indicator).toBeVisible();
    await expect(indicator).toHaveAttribute('role', 'presentation');
    for (const name of ['Overview', 'Activity', 'Settings', 'Overview']) {
        const tab = page.getByRole('tab', { name, exact: true });
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect
            .poll(async () => {
                const [active, rendered] = await Promise.all([tab.boundingBox(), indicator.boundingBox()]);
                if (!active || !rendered) return Infinity;
                return Math.max(Math.abs(active.x - rendered.x), Math.abs(active.width - rendered.width));
            })
            .toBeLessThan(0.05);
    }
    expect(errors).toEqual([]);
});

test('Tabs keyframe exit destroys the whole Panel view and recreates it on return', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    await page.goto('/iframe.html?id=primitives-tabs--keyframe-unmount&viewMode=story');
    const first = page.getByRole('tabpanel', { name: 'Account', includeHidden: true });
    const second = page.getByRole('tabpanel', { name: 'Password', includeHidden: true });
    const firstContent = first.locator('div');
    await expect(firstContent).toBeVisible();
    await expect(second).toHaveCount(0);

    // Pause the actual consumer animation before starting it, then finish it through WAAPI.
    await firstContent.evaluate((element) => {
        element.style.animationPlayState = 'paused';
        element.style.animationDuration = '30s';
    });
    await page.getByRole('tab', { name: 'Password', exact: true }).click();
    await expect(first).toHaveAttribute('data-ending-style', '');
    await expect(first).toHaveAttribute('inert', '');
    await expect(first).not.toHaveAttribute('data-hidden');
    await expect(firstContent).toBeVisible();
    await expect
        .poll(() => firstContent.evaluate((element) => getComputedStyle(element).animationName))
        .toBe('tabs-panel-out');
    await firstContent.evaluate((element) => {
        for (const animation of element.getAnimations()) animation.finish();
    });
    await expect(firstContent).toHaveCount(0);
    await expect(first).toHaveCount(0);
    await expect(second).not.toHaveAttribute('inert');

    await page.getByRole('tab', { name: 'Account', exact: true }).click();
    await expect(firstContent).toBeVisible();
    await expect(first).not.toHaveAttribute('inert');
    await expect(second).toHaveCount(0);
    expect(errors).toEqual([]);
});
