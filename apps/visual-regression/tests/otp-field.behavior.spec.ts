import { expect, Locator, Page, test } from '@playwright/test';

async function gotoStory(page: Page, storyId: string): Promise<string[]> {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
        // Storybook's static preview has no favicon.ico; ignore only that expected 404.
        const missingFavicon = message.text().includes('404') && message.location().url.endsWith('/favicon.ico');
        if (message.type() === 'error' && !missingFavicon) errors.push(message.text());
    });
    await page.goto(`/iframe.html?id=${storyId}&viewMode=story`);
    await page.waitForSelector('#storybook-root', { state: 'attached' });
    return errors;
}

const slot = '[rdxOtpFieldInput]';
const readCode = (page: Page) =>
    page.locator(slot).evaluateAll((inputs) => inputs.map((input) => (input as HTMLInputElement).value).join(''));

async function pasteText(input: Locator, text: string): Promise<void> {
    await input.evaluate((element, value) => {
        const clipboard = new DataTransfer();
        clipboard.setData('text/plain', value);
        const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true });
        // Firefox discards text from DataTransfer passed through ClipboardEventInit.
        Object.defineProperty(event, 'clipboardData', { value: clipboard });
        element.dispatchEvent(event);
    }, text);
}

test.describe('OTP Field behavior', () => {
    test('registers wrapped slots in DOM order while keeping each root independent', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--wrapped-slots');
        const wrappedSlots = page.getByRole('group', { name: 'Wrapped code' }).locator(slot);
        const directSlots = page.getByRole('group', { name: 'Direct code' }).locator(slot);
        const slotA = page.locator('[data-slot="a"]').locator(slot);
        const slotB = page.locator('[data-slot="b"]').locator(slot);

        await expect(slotA).toHaveValue('4');
        await expect(slotB).toHaveValue('2');
        await expect(directSlots.first()).toHaveValue('7');
        await expect(directSlots.last()).toHaveValue('3');
        const originalA = await slotA.elementHandle();
        const originalB = await slotB.elementHandle();

        await page.getByRole('button', { name: 'Reverse slots' }).click();
        await expect(wrappedSlots.first()).toHaveAttribute('id', 'wrapped-code');
        await expect(slotB).toHaveValue('4');
        await expect(slotA).toHaveValue('2');
        expect(await slotA.evaluate((element, original) => element === original, originalA)).toBe(true);
        expect(await slotB.evaluate((element, original) => element === original, originalB)).toBe(true);

        await slotB.focus();
        await page.keyboard.press('ArrowRight');
        await expect(slotA).toBeFocused();
        await page.keyboard.press('ArrowLeft');
        await expect(slotB).toBeFocused();

        const toggle = page.getByRole('button', { name: 'Toggle second slot' });
        await toggle.click();
        await expect(wrappedSlots).toHaveCount(1);
        await expect(slotA).toHaveValue('4');
        await expect(slotA).toHaveAttribute('id', 'wrapped-code');
        await toggle.click();
        await expect(slotB).toHaveValue('2');
        await expect(slotB).toHaveAttribute('id', 'wrapped-code-2');
        await slotA.focus();
        await page.keyboard.press('ArrowRight');
        await expect(slotB).toBeFocused();
        await page.keyboard.type('8');
        await expect(slotB).toHaveValue('8');

        await expect(directSlots.first()).toHaveValue('7');
        await expect(directSlots.last()).toHaveValue('3');
        await expect(directSlots.first()).toHaveAttribute('id', 'direct-code');
        expect(errors).toEqual([]);
    });

    test('moves focus while typing and rejects characters outside numeric validation', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--default');
        const slots = page.locator(slot);

        await expect(slots).toHaveCount(6);
        await expect(slots.nth(0)).toHaveAttribute('autocomplete', 'one-time-code');
        await expect(slots.nth(1)).toHaveAttribute('autocomplete', 'off');
        await slots.nth(5).focus();
        await expect(slots.nth(0)).toBeFocused();
        await slots.nth(0).focus();
        await page.keyboard.type('123456');
        await expect.poll(() => readCode(page)).toBe('123456');
        await expect(slots.nth(5)).toBeFocused();

        await slots.nth(1).focus();
        await page.keyboard.type('9');
        await expect.poll(() => readCode(page)).toBe('193456');

        await slots.nth(0).fill('x');
        await expect(slots.nth(0)).toHaveValue('1');
        expect(errors).toEqual([]);
    });

    test('keeps the last slot to one character when typing beyond the code length', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--default');
        const slots = page.locator(slot);

        await slots.nth(0).focus();
        await page.keyboard.type('12345678');

        await expect(slots).toHaveCount(6);
        await expect(slots.nth(5)).toHaveValue(/^\d$/);
        await expect.poll(() => readCode(page)).toMatch(/^\d{6}$/);
        expect(errors).toEqual([]);
    });

    test('selects the final character after a complete paste so it can be corrected', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--default');
        const slots = page.locator(slot);

        await pasteText(slots.first(), '123456');
        await expect.poll(() => readCode(page)).toBe('123456');
        await expect(slots.nth(5)).toBeFocused();
        await expect
            .poll(() => slots.nth(5).evaluate((element) => [element.selectionStart, element.selectionEnd]))
            .toEqual([0, 1]);

        await page.keyboard.type('9');
        await expect.poll(() => readCode(page)).toBe('123459');
        expect(errors).toEqual([]);
    });

    test('distributes a paste and navigates across visually grouped slots', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--groups-and-separator');
        const slots = page.locator(slot);

        await expect(slots).toHaveCount(8);
        await expect(page.locator('[rdxOtpFieldSeparator]')).toHaveAttribute('role', 'separator');
        await pasteText(slots.first(), 'AB12-CD34');
        await expect.poll(() => readCode(page)).toBe('AB12CD34');
        await expect(slots.nth(7)).toBeFocused();

        await slots.nth(4).focus();
        await page.keyboard.press('Home');
        await expect(slots.nth(0)).toBeFocused();
        await page.keyboard.press('End');
        await expect(slots.nth(7)).toBeFocused();
        expect(errors).toEqual([]);
    });

    test('submits the Field-owned code after the controlled proposal is applied', async ({ page }) => {
        const errors = await gotoStory(page, 'primitives-otp-field--controlled');
        const slots = page.locator(slot);
        const form = page.locator('form');
        const apply = page.getByRole('button', { name: 'Apply edit' });
        const submitted = page.getByRole('status');

        await slots.first().focus();
        await pasteText(slots.first(), '1234');
        await expect(apply).toBeEnabled();
        await expect.poll(() => readCode(page)).toBe('');
        await expect(slots.first()).toBeFocused();
        await expect(submitted).toHaveCount(0);
        await expect
            .poll(() => form.evaluate((element) => Array.from(new FormData(element as HTMLFormElement))))
            .toEqual([['verificationCode', '']]);

        await apply.click();
        await expect(submitted).toHaveText('Submitted code 1234');
        await expect(slots.last()).toBeFocused();
        await expect.poll(() => readCode(page)).toBe('1234');
        expect(errors).toEqual([]);
    });
});
