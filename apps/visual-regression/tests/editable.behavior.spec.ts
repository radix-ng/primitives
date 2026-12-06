import { expect, type Page, test } from '@playwright/test';

async function openExample(page: Page, story: string, theme = 'light'): Promise<void> {
    await page.goto(`/iframe.html?id=primitives-editable--${story}&viewMode=story&globals=theme:${theme}`);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

for (const theme of ['light', 'dark']) {
    test(`Editable shares the input frame, cancels and restores its initiating button in ${theme}`, async ({
        page
    }) => {
        await openExample(page, 'default', theme);
        const preview = page.locator('[rdxEditablePreview]');
        const input = page.getByRole('textbox', { name: 'Inline value' });
        const edit = page.getByRole('button', { name: 'Edit', exact: true });
        const save = page.getByRole('button', { name: 'Save', exact: true });
        const cancel = page.getByRole('button', { name: 'Cancel', exact: true });
        await expect(preview).toHaveCSS('height', '32px');
        await expect(preview).toHaveCSS('border-radius', '0px');
        await expect(preview).not.toHaveAttribute('data-placeholder-shown');
        await expect(save).toBeHidden();
        await expect(cancel).toBeHidden();
        const color = await preview.evaluate((element) => getComputedStyle(element).borderColor);

        await edit.click();
        await expect(input).toBeFocused();
        await expect(input).toHaveCSS('height', '32px');
        await expect(input).toHaveCSS('border-color', color);
        await expect(input).toHaveCSS('outline-width', '2px');
        await expect(input).toHaveCSS('box-shadow', 'none');
        await input.fill('Discard this');
        await cancel.click();
        await expect(preview).toHaveText('Click to edit');
        await expect(edit).toBeFocused();

        await edit.press('Enter');
        await expect(input).toHaveValue('Click to edit');
        await input.fill('Saved text');
        await save.click();
        await expect(preview).toHaveText('Saved text');
        await expect(edit).toBeFocused();
    });
}

test('Editable commits on leaving the editor and preserves the outside focus target', async ({ page }) => {
    await openExample(page, 'default');
    await page.evaluate(() => {
        const outside = document.createElement('input');
        outside.setAttribute('aria-label', 'Outside editor');
        document.querySelector('#storybook-root')!.append(outside);
    });
    const outside = page.getByRole('textbox', { name: 'Outside editor', exact: true });
    const input = page.getByRole('textbox', { name: 'Inline value', exact: true });
    const preview = page.locator('[rdxEditablePreview]');
    await preview.focus();
    await expect(input).toBeFocused();
    await input.fill('New text');
    await outside.click();
    await expect(outside).toBeFocused();
    await expect(preview).toHaveText('New text');
    await expect(outside).toBeFocused();
});

test('Double-click Editable supports keyboard activation and re-entry after Escape', async ({ page }) => {
    await openExample(page, 'double-click');
    const preview = page.getByRole('button', { name: 'Double-click to edit', exact: true });
    const input = page.getByRole('textbox', { name: 'Inline value' });
    await preview.focus();
    await expect(input).toBeHidden();
    await preview.press('Space');
    await expect(input).toBeFocused();
    await input.fill('Discarded');
    await input.press('Escape');
    await expect(preview).toBeFocused();
    await expect(input).toBeHidden();
    await preview.dblclick();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('Double-click to edit');
});

test('Auto-resizing Editable grows and shrinks with the uncommitted draft', async ({ page }) => {
    await openExample(page, 'auto-resize', 'dark');
    const preview = page.getByRole('button', { name: 'Type to grow', exact: true });
    const area = page.locator('[rdxEditableArea]');
    const input = page.getByRole('textbox', { name: 'Inline value' });
    const width = () => area.evaluate((element) => element.getBoundingClientRect().width);
    const initial = await width();
    await preview.focus();
    await expect(input).toBeFocused();
    await input.fill('A considerably longer draft that changes the field width');
    await expect.poll(width).toBeGreaterThan(initial + 40);
    await input.fill('Short');
    await expect.poll(width).toBeLessThan(initial);
    await input.press('Escape');
    await expect(preview).toBeFocused();
    await expect.poll(width).toBeCloseTo(initial);
});
