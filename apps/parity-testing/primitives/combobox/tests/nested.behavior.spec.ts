import { expect, test } from '@playwright/test';

for (const [inner, outer] of [
    ['autocomplete', 'combobox'],
    ['combobox', 'autocomplete'],
    ['combobox', 'combobox']
] as const) {
    test(`nested ${inner} in ${outer} owns its wrapped list, portal and selection`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto(`/angular.html?case=nested-${inner}-in-${outer}`);

        const outerInput = page.getByRole('combobox', { name: 'Outer input' });
        const input = page.getByRole('combobox', { name: 'Inner input' });
        const toggle = page.getByRole('button', { name: 'Inner toggle' });
        const openRequests = page.getByTestId('inner-open-requests');
        const outerList = page.getByTestId('outer-list');
        const innerList = page.getByTestId('inner-list');

        await expect(toggle).toHaveAttribute('aria-haspopup', 'listbox');
        await expect(input).toHaveAttribute('aria-expanded', 'false');
        await expect(outerInput).toHaveValue('Outer choice');
        await expect(outerList.getByRole('option')).toHaveText('Outer choice');

        await input.press('ArrowDown');
        await expect(openRequests).toHaveText('1');
        await expect(input).toHaveAttribute('aria-expanded', 'false');
        await expect(innerList).toHaveCount(0);

        await input.press('ArrowDown');
        await expect(openRequests).toHaveText('2');
        await expect(input).toHaveAttribute('aria-expanded', 'true');
        await expect(innerList.getByRole('option')).toHaveCount(2);
        await expect(input).toHaveAttribute('aria-controls', (await innerList.getAttribute('id'))!);
        await expect(page.getByTestId('outer-popup').getByTestId('inner-list')).toHaveCount(0);
        await expect
            .poll(() =>
                page
                    .getByTestId('inner-positioner')
                    .evaluate((element) => getComputedStyle(element).getPropertyValue('--anchor-width'))
            )
            .toBe('160px');
        await expect(input).toBeFocused();
        if (inner === 'autocomplete') {
            await input.press('ArrowDown');
        }
        await expect(innerList.getByRole('option', { name: 'Inner first' })).toHaveAttribute('data-highlighted', '');

        await input.press('Enter');
        if (inner === 'autocomplete') {
            await expect(input).toHaveValue('Inner first');
            await expect(innerList).toHaveCount(0);
        } else {
            const remove = page.getByRole('button', { name: 'Remove Inner first' });
            await expect(remove).toBeVisible();
            await expect(innerList.getByRole('option', { name: 'Inner first' })).toHaveAttribute(
                'aria-selected',
                'true'
            );
            await remove.click();
            await expect(remove).toHaveCount(0);
            await expect(input).toBeFocused();
            await expect(innerList.getByRole('option', { name: 'Inner first' })).toHaveAttribute(
                'aria-selected',
                'false'
            );
        }

        await expect(outerInput).toHaveValue('Outer choice');
        await expect(outerInput).toHaveAttribute('aria-expanded', 'true');
        await expect(outerList.getByRole('option')).toHaveText('Outer choice');
        expect(errors).toEqual([]);
    });
}
