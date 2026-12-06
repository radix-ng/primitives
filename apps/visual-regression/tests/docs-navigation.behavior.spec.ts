import { expect, type Page, test } from '@playwright/test';
import { docsHeading } from './docs-heading';

async function selectDocs(page: Page) {
    await page.goto('/iframe.html?id=primitives-select--docs&viewMode=docs', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.toc-wrapper a').first()).toBeAttached();
}

async function expectNoOverflow(page: Page) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        await page.evaluate(() => window.innerWidth)
    );
}

test('Menu positioning ArgTypes show binding aliases and effective defaults', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-menu--docs&viewMode=docs', { waitUntil: 'domcontentloaded' });
    const heading = docsHeading(page, 'RdxMenuPositioner');
    const table = heading.locator('xpath=following::table[1]');
    // The conditional owner table precedes ArgTypes; the latter owns the documented inputs.
    const args = heading.locator('xpath=following::table[2]');
    await expect(table).toContainText('Vertical Menubar');
    for (const [name, value] of [
        ['side', 'bottom'],
        ['align', 'center'],
        ['arrowPadding', '5'],
        ['collisionBoundary', 'clipping-ancestors'],
        ['positionMethod', 'absolute'],
        ['sticky', 'false']
    ]) {
        const row = args
            .getByRole('row')
            .filter({ has: page.locator('td:first-child').filter({ hasText: new RegExp(`^${name}$`) }) });
        await expect(row).toHaveCount(1);
        await expect(row.locator('td').last()).toContainText(value);
        await expect(args.getByText(`${name}Input`, { exact: true })).toHaveCount(0);
    }
    await expect(args.getByText('positionStrategy', { exact: true })).toHaveCount(0);
});

test('Menu Portal ArgTypes publish shared destination inputs', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-menu--docs&viewMode=docs', { waitUntil: 'domcontentloaded' });
    const heading = docsHeading(page, 'RdxMenuPortal');
    const table = heading.locator('xpath=following::table[1]');
    for (const name of ['container', 'keepMounted'])
        await expect(
            table
                .getByRole('row')
                .filter({ has: page.locator('td:first-child').filter({ hasText: new RegExp(`^${name}$`) }) })
        ).toHaveCount(1);
    await expect(table).toContainText('ShadowRoot');
    const popupTable = docsHeading(page, 'RdxMenuPopup').locator('xpath=following::table[1]');
    await expect(popupTable.getByText('finalFocus', { exact: true })).toHaveCount(1);
    await expect(popupTable.getByText('returnFocus', { exact: true })).toHaveCount(0);
    const labelTable = docsHeading(page, 'RdxMenuGroupLabel').locator('xpath=following::table[1]');
    await expect(labelTable.getByText('id', { exact: true })).toHaveCount(1);
});

test('Editable docs display the equality operator without ligatures', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-editable--docs&viewMode=docs');
    const example = page.locator('pre.prismjs').filter({ hasText: 'change.value.trim()' });
    await expect(example).toContainText("change.value.trim() === ''");
    const operator = example.getByText('===', { exact: true });
    await expect(operator).toHaveCSS('font-variant-ligatures', 'none');
});

test('changing stories after opening Navigation Menu updates the Code panel and Canvas', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
        if (message.type() === 'error' && /NG0205|Error rendering story|removeChild/.test(message.text())) {
            errors.push(message.text());
        }
    });

    await page.goto('/?path=/story/primitives-navigation-menu--default');
    const canvas = page.frameLocator('#storybook-preview-iframe');
    const overview = canvas.getByRole('button', { name: 'Overview', exact: true });
    await expect(overview).toBeVisible();
    await page.getByRole('tab', { name: /^Code/ }).click();
    const source = page.locator('pre').filter({ hasText: 'rdxNavigationMenuRoot' });
    await expect(source).toContainText('RdxNavigationMenuDefaultComponent');
    await expect(source).toHaveCSS('font-variant-ligatures', 'none');
    if (await page.evaluate(() => Boolean(window.Highlight && CSS.highlights))) {
        await expect
            .poll(() =>
                page.evaluate(() =>
                    [...(CSS.highlights.get('rdx-directive') ?? [])].some(
                        (range) => range.toString() === 'rdxNavigationMenuRoot'
                    )
                )
            )
            .toBe(true);
    }
    await expect(source.locator('mark[data-rdx-directive]')).toHaveCount(0);

    await overview.hover();
    await expect(canvas.getByRole('link', { name: /^Quick Start/ })).toBeVisible();
    const popup = canvas.locator('[rdxNavigationMenuPopup]');
    await popup.evaluate((element) => {
        element.animate([{ opacity: 1 }, { opacity: 1 }], 30_000);
    });
    await overview.press('Escape');
    await expect(popup).toHaveAttribute('data-ending-style', '');
    await page.getByRole('link', { name: 'Vertical', exact: true }).click();

    await expect(source).toContainText('RdxNavigationMenuVerticalComponent');
    const account = canvas.getByRole('button', { name: 'Account', exact: true });
    await expect(account).toBeVisible();
    await account.hover();
    await expect(canvas.getByRole('link', { name: 'Profile', exact: true })).toBeVisible();
    expect(errors).toEqual([]);
});

test('desktop TOC preserves anchors and expands only the active section', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await selectDocs(page);
    const toc = page.getByRole('navigation', { name: 'On this page' });
    await expect(toc).toBeVisible();
    await expect(page.getByRole('button', { name: 'On this page' })).toBeHidden();
    await expect(toc.getByRole('link', { name: 'RdxSelectRoot', exact: true })).toBeHidden();

    await toc.getByRole('link', { name: 'Anatomy', exact: true }).click();
    await expect(toc.getByRole('link', { name: 'Popper', exact: true })).toBeVisible();
    await expect(toc.getByRole('link', { name: 'RdxSelectRoot', exact: true })).toBeHidden();
    await toc.getByRole('link', { name: 'Examples', exact: true }).click();
    const events = toc.getByRole('link', { name: 'Events', exact: true });
    await expect(events).toBeVisible();
    await expect(events).toHaveAttribute('href', '#change-details-and-interaction-state');
    await expect(docsHeading(page, 'Change details and interaction state')).toHaveAttribute(
        'id',
        'change-details-and-interaction-state'
    );
    await expect(toc.getByRole('link', { name: 'Popper', exact: true })).toBeHidden();

    await expect
        .poll(() => docsHeading(page, 'Examples').evaluate((el) => el.getBoundingClientRect().top))
        .toBeLessThan(66);
    await docsHeading(page, 'Item-aligned with scroll').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const lastExample = toc.getByRole('link', { name: 'Item alignment + scroll', exact: true });
    await expect(lastExample).toHaveClass(/is-active-link/);
    await expect(lastExample).toBeInViewport();

    // Long API names remain readable and contained, even when no curated short label exists.
    await toc.getByRole('link', { name: 'API Reference', exact: true }).click();
    const longName = toc.getByRole('link', { name: 'RdxSelectScrollDownButton', exact: true });
    await expect(longName).toBeVisible();
    const [linkBounds, tocBounds] = await Promise.all([longName.boundingBox(), toc.boundingBox()]);
    expect(linkBounds!.x + linkBounds!.width).toBeLessThanOrEqual(tocBounds!.x + tocBounds!.width);
    await expectNoOverflow(page);
});

for (const width of [1000, 390]) {
    test(`compact TOC is a keyboard disclosure at ${width}px`, async ({ page, browserName }) => {
        await page.setViewportSize({ width, height: 844 });
        await selectDocs(page);
        const toggle = page.getByRole('button', { name: 'On this page' });
        const firstLink = page.locator('.toc-wrapper a').first();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(firstLink).toBeHidden();
        await toggle.focus();
        // macOS Safari's native full-link keyboard navigation uses Option+Tab.
        const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
        await page.keyboard.press(tab);
        expect(await page.locator('.toc-wrapper').evaluate((el) => el.contains(document.activeElement))).toBe(false);
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(firstLink).toBeVisible();
        await page.keyboard.press(tab);
        await expect(firstLink).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(toggle).toBeFocused();
        await expect(firstLink).toBeHidden();
        await page.keyboard.press('Space');
        await expect(firstLink).toBeVisible();
        await firstLink.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expectNoOverflow(page);

        // A collapsed narrow-screen state must not hide the desktop navigation after resizing.
        await page.setViewportSize({ width: 1280, height: 900 });
        await expect(toggle).toBeHidden();
        await expect(firstLink).toBeVisible();
    });
}

test('navigation fits beside the manager sidebar on a laptop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/?path=/docs/primitives-select--docs', { waitUntil: 'domcontentloaded' });
    const preview = page.frameLocator('#storybook-preview-iframe');
    const toggle = preview.getByRole('button', { name: 'On this page' });
    await expect(toggle).toBeVisible();
    await toggle.click();
    await preview
        .getByRole('navigation', { name: 'On this page' })
        .getByRole('link', { name: 'Anatomy', exact: true })
        .click();
    await expect(page).toHaveURL(/#anatomy$/);
    expect(
        await preview.locator('html').evaluate((el) => el.scrollWidth - el.ownerDocument.defaultView!.innerWidth)
    ).toBeLessThanOrEqual(0);
});

test('example setup opens the shared Styling guide from primitive docs', async ({ page }) => {
    await page.goto('/?path=/docs/primitives-select--docs', { waitUntil: 'domcontentloaded' });
    const preview = page.frameLocator('#storybook-preview-iframe');
    await expect(docsHeading(preview, './select-typed-control.ts')).toBeVisible();
    await expect(docsHeading(preview, 'Setup and shared files')).toHaveCount(0);

    await preview.getByRole('link', { name: 'Example setup', exact: true }).click();
    await expect(page).toHaveURL(/path=\/docs\/guides-styling--docs#copy-an-example-into-your-app$/);
    await expect(docsHeading(preview, 'Copy an example into your app')).toBeInViewport();
    const stylesheet = preview.locator('details', { hasText: 'demo-styles.css' });
    await stylesheet.locator('summary').click();
    await expect(stylesheet).toContainText('@theme');
});
