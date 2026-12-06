import { expect, Page, test } from '@playwright/test';
import { pauseClockBeforeInteraction } from '../helpers/clock';

/**
 * Behavioral checks for submenu hover — the "safe polygon" traversal. These drive a *real* mouse
 * (velocity matters to the algorithm) against the built Storybook, so they live here next to the
 * Playwright visual suite rather than in the jsdom unit tests.
 *
 * The nested menu story stacks two adjacent submenu triggers ("Find" above "Spelling and Grammar").
 * Opening "Find" pops its submenu to the right; moving the cursor diagonally toward that submenu
 * necessarily passes over "Spelling and Grammar". Without a safe polygon the sibling would steal the
 * open submenu mid-traversal.
 */
async function gotoStory(page: Page, storyId: string): Promise<void> {
    await page.goto(`/iframe.html?id=${storyId}&viewMode=story`);
    await page.waitForSelector('#storybook-root', { state: 'attached' });
}

const findTrigger = '[rdxMenuSubTrigger]:has-text("Find")';
const spellingTrigger = '[rdxMenuSubTrigger]:has-text("Spelling")';
// Submenu popups open to the right (`side="right"`); the root popup is `data-side="bottom"`. Scope
// by `data-side="right"` so `:has-text` doesn't also match the enclosing root popup.
const findSubmenu = '[rdxMenuPopup][data-side="right"]:has-text("Search Web")';
const spellingSubmenu = '[rdxMenuPopup][data-side="right"]:has-text("Show Spelling and Grammar")';

async function openEditMenu(page: Page): Promise<void> {
    await gotoStory(page, 'primitives-menu--nested');
    await page.locator('[rdxMenuTrigger]').first().click();
    await expect(page.locator('[rdxMenuPopup]').first()).toBeVisible();
}

async function openFindSubmenu(page: Page): Promise<void> {
    await page.locator(findTrigger).hover();
    await expect(page.locator(findSubmenu)).toBeVisible();
}

for (const { theme, rtl } of [
    { theme: 'light', rtl: false },
    { theme: 'dark', rtl: true }
]) {
    test(`submenu overlaps its parent and highlights the current item in ${theme}`, async ({ page }) => {
        await gotoStory(page, `primitives-menu--nested${rtl ? '-rtl' : ''}&globals=theme:${theme}`);
        await page.locator('[rdxMenuTrigger]').first().click();

        const trigger = page.getByRole('menuitem', { name: rtl ? 'بحث' : 'Find', exact: true });
        const child = page.getByRole('menuitem', { name: rtl ? 'بحث في الويب…' : 'Search Web…', exact: true });
        const popup = child.locator('xpath=..');
        await trigger.hover();
        await expect(child).toBeVisible();
        await expect(trigger).toHaveAttribute('data-highlighted', '');
        await expect(trigger).toHaveAttribute('data-popup-open', '');
        await expect(trigger).toHaveCSS('outline-style', 'none');

        await expect
            .poll(async () => {
                const anchor = (await trigger.boundingBox())!;
                const submenu = (await popup.boundingBox())!;
                const overlap = rtl ? submenu.x + submenu.width - anchor.x : anchor.x + anchor.width - submenu.x;
                return [Math.round(overlap), Math.round(anchor.y - submenu.y)];
            })
            .toEqual([4, 4]);

        const popupId = await popup.getAttribute('id');
        expect(
            await trigger.evaluate(
                (element, { rtl, popupId }) => {
                    const anchor = element.getBoundingClientRect();
                    const x = rtl ? anchor.left + 2 : anchor.right - 2;
                    return (
                        document.elementFromPoint(x, anchor.y + anchor.height / 2)?.closest('[rdxMenuPopup]')?.id ===
                        popupId
                    );
                },
                { rtl, popupId }
            )
        ).toBe(true);

        const itemFill = (element: Element) => getComputedStyle(element, '::before').backgroundColor;
        const highlight = await trigger.evaluate(itemFill);
        await child.hover();
        await expect(child).toHaveAttribute('data-highlighted', '');
        await expect(trigger).not.toHaveAttribute('data-highlighted');
        await expect(trigger).toHaveAttribute('data-popup-open', '');
        expect(await child.evaluate(itemFill)).toBe(highlight);
        const openFill = await trigger.evaluate(itemFill);
        expect(openFill).not.toBe(highlight);
        expect(openFill).not.toBe('rgba(0, 0, 0, 0)');
    });
}

async function traverseGraceArea(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
    // Test a continuous 60Hz gesture. CI protocol latency must not turn a ten-step traversal into
    // a deliberate pause beyond the native hover intent's 40ms rest budget. Mouse events/positions
    // stay native; only the clock advances by a defined frame between their delivery.
    // Install before navigation, so existing hover timers use this clock too. Keep it paused
    // through the assertions: protocol round trips are not part of the user's gesture.
    await pauseClockBeforeInteraction(page);
    await page.mouse.move(from.x, from.y);
    for (let step = 1; step <= 10; step++) {
        await page.clock.runFor(16);
        await page.mouse.move(from.x + ((to.x - from.x) * step) / 10, from.y + ((to.y - from.y) * step) / 10);
    }
    // Landing must cancel the 40ms grace timer, rather than merely postponing it.
    await page.clock.runFor(100);
}

test('diagonal traversal keeps the open submenu and does not steal to the sibling', async ({ page }) => {
    await page.clock.install();
    await openEditMenu(page);
    await openFindSubmenu(page);

    const find = await page.locator(findTrigger).boundingBox();
    const submenu = await page.locator(findSubmenu).boundingBox();
    if (!find || !submenu) throw new Error('missing layout boxes');

    // Start at the right edge of "Find" (the cursor's natural exit point toward the submenu) and
    // move to the lower-left corner of the Find submenu — a diagonal that crosses "Spelling".
    await traverseGraceArea(
        page,
        { x: find.x + find.width - 4, y: find.y + find.height / 2 },
        { x: submenu.x + 8, y: submenu.y + submenu.height - 8 }
    );

    // The Find submenu stays open; the sibling never opened.
    await expect(page.locator(findSubmenu)).toBeVisible();
    await expect(page.locator(spellingSubmenu)).toHaveCount(0);
});

for (const fractional of [false, true])
    test(
        fractional
            ? 'RTL: fractional popup dimensions preserve diagonal traversal'
            : 'RTL: diagonal traversal toward a left-placed submenu keeps it open',
        async ({ page }) => {
            await page.clock.install();
            // Regression guard for the once-captured `data-side` bug: submenus here open to the LEFT
            // (`side="left"`), so a right-side-only polygon would close them mid-traversal.
            const findRtl = '[rdxMenuSubTrigger]:has-text("بحث")';
            const findRtlSubmenu = '[rdxMenuPopup][data-side="left"]:has-text("بحث في الويب")';
            const spellingRtlSubmenu = '[rdxMenuPopup][data-side="left"]:has-text("عرض التدقيق")';

            await gotoStory(page, 'primitives-menu--nested-rtl');
            await page.locator('[rdxMenuTrigger]').first().click();
            await expect(page.locator('[rdxMenuPopup]').first()).toBeVisible();

            await page.locator(findRtl).hover();
            await expect(page.locator(findRtlSubmenu)).toBeVisible();

            if (fractional) {
                // Real layout sizing from the failed Linux CI trace; no primitive state is changed.
                await page
                    .locator('[rdxMenuPopup]')
                    .first()
                    .evaluate((element: HTMLElement) => {
                        element.style.width = '179.546875px';
                    });
                await page.locator(findRtlSubmenu).evaluate((element: HTMLElement) => {
                    element.style.width = '158.71875px';
                });
                await expect
                    .poll(async () => {
                        const trigger = (await page.locator(findRtl).boundingBox())!;
                        const child = (await page.locator(findRtlSubmenu).boundingBox())!;
                        return Math.abs(child.x + child.width - (trigger.x + 4));
                    })
                    .toBeLessThan(1);
            }

            const find = await page.locator(findRtl).boundingBox();
            const submenu = await page.locator(findRtlSubmenu).boundingBox();
            if (!find || !submenu) throw new Error('missing layout boxes');

            // Exit from the LEFT edge of "بحث" into the left-placed submenu's near (right) lower edge. Mirror
            // the LTR diagonal in the opposite direction so we still cross the sibling row while staying on a
            // realistic path toward the popup, regardless of the popup's measured height.
            await traverseGraceArea(
                page,
                { x: find.x + 4, y: find.y + find.height / 2 },
                { x: submenu.x + submenu.width - 8, y: submenu.y + submenu.height - 8 }
            );
            await expect(page.locator(findRtlSubmenu)).toBeVisible();
            await expect(page.locator(spellingRtlSubmenu)).toHaveCount(0);
        }
    );

test('RTL: ArrowLeft opens a submenu trigger and ArrowRight closes it', async ({ page }) => {
    const findRtl = '[rdxMenuSubTrigger]:has-text("بحث")';
    const findRtlSubmenu = '[rdxMenuPopup][data-side="left"]:has-text("بحث في الويب")';

    await gotoStory(page, 'primitives-menu--nested-rtl');

    const trigger = page.locator('[rdxMenuTrigger]').first();
    const rootItems = page.locator('[rdxMenuPopup]').first().locator('[rdxMenuItem], [rdxMenuSubTrigger]');

    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(rootItems.first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator(findRtl)).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(page.locator(findRtlSubmenu)).toBeVisible();
    await expect(page.locator(findRtlSubmenu).locator('[rdxMenuItem]').first()).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(page.locator(findRtlSubmenu)).toHaveCount(0);
    await expect(page.locator(findRtl)).toBeFocused();
});

test('Escape closes only the deepest submenu, keeping the parent menu open (tree deepest-first)', async ({ page }) => {
    await openEditMenu(page);
    await openFindSubmenu(page);

    // The Find submenu is the deepest open layer. Escape (a document-level dismissal) closes only it —
    // the parent Edit menu stays open because the open submenu node blocks the parent's Escape.
    await page.keyboard.press('Escape');
    await expect(page.locator(findSubmenu)).toHaveCount(0);
    await expect(page.locator('[rdxMenuPopup]').first()).toBeVisible();

    // A second Escape now closes the parent.
    await page.keyboard.press('Escape');
    await expect(page.locator('[rdxMenuPopup]')).toHaveCount(0);
});

test('Enter on a focused submenu trigger moves focus into the nested popup', async ({ page }) => {
    await gotoStory(page, 'primitives-menu--nested');

    const trigger = page.locator('[rdxMenuTrigger]').first();
    const rootItems = page.locator('[rdxMenuPopup]').first().locator('[rdxMenuItem], [rdxMenuSubTrigger]');
    const nestedItems = page.locator(findSubmenu).locator('[rdxMenuItem]');

    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(rootItems.first()).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(page.locator(findTrigger)).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.locator(findSubmenu)).toBeVisible();
    await expect(nestedItems.first()).toBeFocused();
});

test('a submenu renders no internal backdrop (only the root modal menu does, finding #1)', async ({ page }) => {
    await openEditMenu(page); // root menu opened by click → modal → one internal backdrop
    await expect(page.locator('[data-rdx-menu-internal-backdrop]')).toHaveCount(1);

    await openFindSubmenu(page); // submenu (parent.type === 'menu') → adds no backdrop of its own
    await expect(page.locator('[data-rdx-menu-internal-backdrop]')).toHaveCount(1);
});

test('an outside press closes the whole open menu chain (tree containment)', async ({ page }) => {
    await openEditMenu(page);
    await openFindSubmenu(page);
    await expect(page.locator('[rdxMenuPopup]')).toHaveCount(2);

    // A press far outside both popups closes the entire stack — the submenu is logically "inside" the
    // parent via the shared floating tree, so neither survives.
    await page.mouse.click(5, 5);
    await expect(page.locator('[rdxMenuPopup]')).toHaveCount(0);
});

test('a mouse click on a hover-opened submenu trigger does not close it (no flicker)', async ({ page }) => {
    await openEditMenu(page);
    await openFindSubmenu(page); // hover opens the Find submenu
    await expect(page.locator(findSubmenu)).toBeVisible();

    // A real mouse click on the (hover-driven) sub-trigger is ignored, so the submenu stays open instead
    // of toggling shut (Base UI `ignoreMouse: openOnHover`).
    await page.locator(findTrigger).click();
    await page.waitForTimeout(60);
    await expect(page.locator(findSubmenu)).toBeVisible();
});

test('selecting an item inside a submenu closes the whole menu chain, not just the submenu', async ({ page }) => {
    await openEditMenu(page);
    await openFindSubmenu(page);
    await expect(page.locator('[rdxMenuPopup]')).toHaveCount(2);

    // Click an item in the Find submenu — selecting an item dismisses the entire menu (root + submenu),
    // not just the innermost popup.
    await page.locator(findSubmenu).locator('[rdxMenuItem]').first().click();
    await expect(page.locator('[rdxMenuPopup]')).toHaveCount(0);
});

test('moving straight down to the sibling switches submenus', async ({ page }) => {
    await openEditMenu(page);
    await openFindSubmenu(page);

    const spelling = await page.locator(spellingTrigger).boundingBox();
    if (!spelling) throw new Error('missing layout box');

    // Move straight down onto "Spelling" (away from the Find submenu's safe polygon). Find closes;
    // a continued nudge over Spelling (after the pointer-events tunnel lifts) opens its submenu.
    await page.mouse.move(spelling.x + spelling.width / 2, spelling.y - 20);
    await page.mouse.move(spelling.x + spelling.width / 2, spelling.y + spelling.height / 2, { steps: 6 });
    await expect(page.locator(findSubmenu)).toHaveCount(0);

    await page.locator(spellingTrigger).hover();
    await page.mouse.move(spelling.x + spelling.width / 2 + 4, spelling.y + spelling.height / 2 + 2);
    await expect(page.locator(spellingSubmenu)).toBeVisible();
});
