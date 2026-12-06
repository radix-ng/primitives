import { expect, type Page, test } from '@playwright/test';
import { holdExitAnimations } from '../helpers/exit-animations';

async function story(page: Page, name: string, theme: string) {
    await page.goto(`/iframe.html?id=primitives-${name}&viewMode=story&globals=theme:${theme}`);
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

const motionCases = [
    {
        story: 'popover--default',
        trigger: 'Shipping information',
        popup: '[rdxPopoverPopup]',
        entry: 'transition:scale',
        closing: 'data-ending-style'
    },
    {
        story: 'dialog--default',
        trigger: 'Edit profile',
        popup: '[rdxDialogPopup]',
        entry: 'transition:scale',
        closing: 'data-ending-style'
    },
    {
        story: 'drawer--default',
        trigger: 'Open drawer',
        popup: '[rdxDrawerPopup]',
        entry: 'transition:transform',
        closing: 'data-ending-style'
    },
    {
        story: 'menu--animated',
        trigger: 'Animated',
        popup: '[rdxMenuPopup]',
        entry: 'animation:popover-popup-in',
        closing: 'data-closed'
    }
] as const;

const focusCases = [
    { story: 'accordion--keep-mounted', control: '[rdxAccordionTrigger]', wrapper: '[rdxAccordionItem]' },
    { story: 'autocomplete--auto-highlight', control: '[rdxAutocompleteInput]' },
    { story: 'checkbox--indeterminate', control: '[rdxCheckboxButton]' },
    { story: 'navigation-menu--links', control: '[rdxNavigationMenuLink]' },
    { story: 'otp-field--placeholder', control: '[rdxOtpFieldInput]' },
    { story: 'radio-group--template-driven-forms', control: '[rdxRadioItem]' },
    { story: 'select--live-layout', control: '[rdxSelectTrigger]' },
    { story: 'stepper--default', control: '[rdxStepperTrigger]' },
    { story: 'tabs--animated', control: '[rdxTabsTab]' },
    { story: 'toolbar--with-menu', control: '[rdxMenuTrigger]' }
];

const collapsibleCases = [
    { name: 'default', trigger: 'Recovery keys', keepMounted: false, initiallyOpen: false, property: 'height' },
    {
        name: 'keep-mounted',
        trigger: 'More starred repositories',
        keepMounted: true,
        initiallyOpen: false,
        property: 'grid-template-rows'
    },
    {
        name: 'animation',
        trigger: 'More starred repositories',
        keepMounted: true,
        initiallyOpen: true,
        property: 'height'
    },
    {
        name: 'external-trigger',
        trigger: 'More starred repositories',
        keepMounted: true,
        initiallyOpen: true,
        property: 'height'
    }
];

test('Native checkbox labels activate the button in standalone and grouped stories', async ({ page }) => {
    await story(page, 'checkbox--default', 'light');
    const terms = page.getByRole('checkbox', { name: 'Accept terms and conditions.' });
    await expect(terms).toBeChecked();
    await page.locator('label').filter({ hasText: 'Accept terms and conditions.' }).click();
    await expect(terms).not.toBeChecked();

    await story(page, 'checkbox--group', 'light');
    const bananas = page.getByRole('checkbox', { name: 'Bananas', exact: true });
    await expect(bananas).not.toBeChecked();
    await page.getByText('Bananas', { exact: true }).click();
    await expect(bananas).toBeChecked();
});

test('A wrapping native label selects its radio option', async ({ page }) => {
    await story(page, 'radio-group--default', 'light');
    const comfortable = page.getByRole('radio', { name: 'Comfortable', exact: true });
    await expect(comfortable).not.toBeChecked();
    await page.getByText('Comfortable', { exact: true }).click();
    await expect(comfortable).toBeChecked();
});

test('Checkbox docs labels activate their own examples', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-checkbox--docs&viewMode=docs');
    const retained = page.locator('checkbox-keep-mounted-example').getByRole('checkbox');
    const fun = page.getByRole('checkbox', { name: 'Fun', exact: true });

    await expect(retained).not.toBeChecked();
    await expect(fun).not.toBeChecked();
    await page.locator('label').filter({ hasText: /^Fun$/ }).click();
    await expect(fun).toBeChecked();
    await expect(retained).not.toBeChecked();
});

test('Checkbox keep-mounted fades its indicator and keeps the same element', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await story(page, 'checkbox--keep-mounted', 'light');
    const checkbox = page.getByRole('checkbox');
    const selector = '[rdxCheckboxIndicator]';
    const indicator = checkbox.locator(selector);

    await expect(indicator).toHaveCSS('opacity', '0');
    await checkbox.press('Space');
    await expect(indicator).toHaveCSS('opacity', '1');
    await indicator.evaluate((element) => element.setAttribute('data-test-retained', ''));

    const exit = await holdExitAnimations(page, [selector], 'data-ending-style');
    await checkbox.press('Space');
    await expect.poll(exit.count).toBeGreaterThan(0);
    await exit.finish();
    await expect(indicator).toHaveCSS('opacity', '0');
    await expect(indicator).toHaveAttribute('data-test-retained', '');
});

test('Calendar shows two grids side by side and stacks them in a narrow viewport', async ({ page }) => {
    await story(page, 'calendar--number-of-months', 'light');
    const grids = page.locator('[rdxCalendarGrid]');
    await expect(grids).toHaveCount(2);
    const first = grids.nth(0);
    const second = grids.nth(1);
    const top = (element: Element) => element.getBoundingClientRect().top;
    expect(await first.evaluate(top)).toBe(await second.evaluate(top));

    await page.setViewportSize({ width: 390, height: 640 });
    await expect.poll(async () => (await second.evaluate(top)) - (await first.evaluate(top))).toBeGreaterThan(0);
    const root = page.locator('[rdxCalendarRoot]');
    const bounds = await root.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();
        return { left, right };
    });
    expect(bounds.left).toBeGreaterThanOrEqual(0);
    expect(bounds.right).toBeLessThanOrEqual(390);
});

test('Calendar has one date tab stop and moves focus across the visible page boundary', async ({ page }) => {
    await story(page, 'calendar--number-of-months', 'light');
    const heading = page.locator('[rdxCalendarHeading]');
    const tabStop = page.locator('button[rdxCalendarCellTrigger][tabindex="0"]');
    const lastDay = page.locator('button[data-value="2024-11-30"]:not([data-outside-view])');
    await expect(tabStop).toHaveCount(1);
    await expect(heading).toHaveText('October - November 2024');
    await lastDay.press('ArrowRight');
    await expect(heading).toHaveText('November - December 2024');
    await expect(tabStop).toHaveCount(1);
    await expect(tabStop).toHaveAttribute('data-value', '2024-12-01');
    await expect(tabStop).toBeFocused();
    await tabStop.press('ArrowLeft');
    await expect(lastDay).toBeFocused();
    await expect(heading).toHaveText('November - December 2024');

    await story(page, 'calendar--disabled-dates', 'light');
    await page.locator('button[data-value="2024-10-04"]').press('ArrowRight');
    await expect(tabStop).toHaveAttribute('data-value', '2024-10-07');
    await expect(tabStop).toBeFocused();
});

test('Calendar docs show examples before the API and use Select for locale settings', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-calendar--docs&viewMode=docs');
    const example = page.locator('app-calendar-with-locale');
    const locale = example.getByRole('combobox', { name: 'Locale', exact: true });
    const calendar = example.getByRole('combobox', { name: 'Calendar', exact: true });
    const heading = example.locator('[rdxCalendarHeading]');
    const popup = page.locator('[rdxSelectPopup]');

    await expect(locale).toContainText('Default');
    await expect(calendar).toContainText('Gregorian');
    const sections = await page.locator('h2').evaluateAll((headings) => headings.map((element) => element.id));
    expect(sections.filter((id) => id === 'examples' || id === 'api-reference')).toEqual(['examples', 'api-reference']);

    await locale.click();
    await page.getByRole('option', { name: 'Farsi (Iran)', exact: true }).click();
    await expect(popup).toHaveCount(0);
    await expect(locale).toContainText('Farsi (Iran)');
    await expect(calendar).toContainText('Persian');
    const persianHeading = (await heading.textContent())?.trim();
    expect(persianHeading).toBeTruthy();

    await calendar.press('Enter');
    await expect(popup).toBeFocused();
    await expect(page.getByRole('option', { name: 'Persian', exact: true })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Gregorian', exact: true })).toHaveAttribute('data-highlighted', '');
    await page.keyboard.press('Enter');
    await expect(popup).toHaveCount(0);
    await expect(calendar).toContainText('Gregorian');
    await expect(calendar).toBeFocused();
    await expect(heading).not.toHaveText(persianHeading ?? '');

    await locale.press('Enter');
    await expect(popup).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(popup).toHaveCount(0);
    await expect(locale).toHaveAttribute('aria-expanded', 'false');
    await expect(locale).toBeFocused();
});

for (const theme of ['light', 'dark']) {
    test(`Calendar uses one focus outline and distinguishes day states in ${theme}`, async ({ page, browserName }) => {
        await story(page, 'calendar--default', theme);
        const root = page.locator('[rdxCalendarRoot]');
        const previous = page.getByRole('button', { name: 'Previous page' });
        const selected = root.locator('[data-value="2024-10-03"]');
        const nextDay = root.locator('[data-value="2024-10-04"]');

        await expect(root).toHaveCSS('border-radius', '0px');
        await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
        await expect(previous).toBeFocused();
        await expect(previous).toHaveCSS('outline-width', '2px');
        await expect(previous).toHaveCSS('box-shadow', 'none');
        await expect(selected).toHaveAttribute('data-selected', '');
        const selectedFill = await selected.evaluate((element) => getComputedStyle(element).backgroundColor);
        await expect(nextDay).not.toHaveCSS('background-color', selectedFill);
        await selected.hover();
        await expect(selected).toHaveCSS('background-color', selectedFill);
        await selected.press('ArrowRight');
        await expect(nextDay).toBeFocused();
        await expect(nextDay).toHaveCSS('outline-width', '2px');
        await expect(nextDay).toHaveCSS('box-shadow', 'none');
        await page.getByRole('button', { name: 'Next page' }).press('Enter');
        await expect(page.locator('[rdxCalendarHeading]')).toHaveText('November 2024');

        await story(page, 'calendar--disabled-dates', theme);
        const weekend = page.locator('[data-value="2024-10-05"]');
        await expect(weekend).toBeDisabled();
        await expect(weekend).toHaveCSS('opacity', '0.5');

        await story(page, 'calendar--unavailable-dates', theme);
        const unavailable = page.locator('[data-value="2024-10-10"]');
        await expect(unavailable).toHaveAttribute('data-unavailable', '');
        await expect(unavailable).toHaveCSS('text-decoration-line', 'line-through');
        await unavailable.press('Enter');
        await expect(unavailable).not.toHaveAttribute('data-selected');
    });

    for (const example of collapsibleCases) {
        test(`Collapsible ${example.name} has consistent focus and panel motion in ${theme}`, async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'no-preference' });
            await story(page, `collapsible--${example.name}`, theme);
            const trigger = page.getByRole('button', { name: example.trigger, exact: true });
            const selector = '[rdxCollapsiblePanel]';
            const panel = page.locator(selector);
            const chevron = trigger.locator('svg');

            await expect(trigger).toHaveAttribute('aria-expanded', String(example.initiallyOpen));
            await expect(trigger).toHaveCSS('height', '32px');
            await expect(trigger).toHaveCSS('border-radius', '0px');
            await expect(trigger).toHaveCSS('box-shadow', 'none');
            await page.keyboard.press('Tab');
            await expect(trigger).toBeFocused();
            await expect(trigger).toHaveCSS('outline-width', '2px');
            const triggerTop = await trigger.evaluate((element) => element.getBoundingClientRect().top);

            if (example.initiallyOpen) await trigger.press('Enter');
            await expect(panel).toBeHidden();
            await page.evaluate(
                ({ selector, property }) => {
                    document.addEventListener('transitionrun', (event) => {
                        if (
                            event.target instanceof HTMLElement &&
                            event.target.matches(`${selector}[data-open]`) &&
                            event.propertyName === property
                        ) {
                            event.target.setAttribute('data-test-entered', '');
                        }
                    });
                },
                { selector, property: example.property }
            );

            await trigger.press('Space');
            await expect(panel).toBeVisible();
            await expect(panel).toHaveAttribute('data-test-entered', '');
            await expect(chevron).toHaveCSS('rotate', '90deg');
            await expect(panel).toHaveAttribute('id', /\S/);
            expect(await trigger.getAttribute('aria-controls')).toBe(await panel.getAttribute('id'));
            expect(await trigger.evaluate((element) => element.getBoundingClientRect().top)).toBeCloseTo(triggerTop);
            await panel.evaluate((element) => element.setAttribute('data-test-retained', ''));

            const exit = await holdExitAnimations(page, [selector], 'data-ending-style');
            await trigger.press('Space');
            await expect(panel).toHaveAttribute('data-ending-style', '');
            await expect.poll(exit.count).toBeGreaterThan(0);
            await exit.seek(0.4);
            await exit.dispose();
            await trigger.press('Space');
            await expect(panel).not.toHaveAttribute('data-ending-style');
            await expect(panel).toHaveAttribute('data-test-retained', '');

            const finalExit = await holdExitAnimations(page, [selector], 'data-ending-style');
            await trigger.press('Space');
            await expect.poll(finalExit.count).toBeGreaterThan(0);
            await finalExit.finish();
            if (example.keepMounted) {
                await expect(panel).toHaveAttribute('hidden', '');
            } else {
                await expect(panel).toHaveCount(0);
            }
        });
    }

    test(`Date Field and Time Field share the focus and placeholder styles in ${theme}`, async ({ page }) => {
        for (const [field, part, digits] of [
            ['date-field', 'day', '20'],
            ['time-field', 'hour', '09']
        ] as const) {
            await story(page, `${field}--default`, theme);
            const root = page.getByRole('group');
            const segment = root.locator(`[data-rdx-date-field-segment="${part}"]`);
            const separator = root.locator('[data-rdx-date-field-segment="literal"]').first();
            await expect(root).toHaveCSS('height', '32px');
            await expect(root).toHaveCSS('border-radius', '0px');
            await expect(separator).toHaveJSProperty('textContent', field === 'date-field' ? '/' : ':');
            await expect(segment).toHaveAttribute('data-placeholder', '');
            const placeholderColor = await segment.evaluate((element) => getComputedStyle(element).color);
            await segment.focus();
            await expect(segment).toHaveCSS('outline-style', 'solid');
            await expect(segment).toHaveCSS('outline-width', '2px');
            await expect(root).toHaveCSS('box-shadow', 'none');
            await segment.pressSequentially(digits);
            await expect(segment).not.toHaveAttribute('data-placeholder');
            await expect(segment).not.toHaveCSS('color', placeholderColor);
        }
    });

    test(`Segmented fields show invalid, disabled and readonly states in ${theme}`, async ({ page }) => {
        const group = page.getByRole('group', { includeHidden: true });

        await story(page, 'time-field--disabled', theme);
        const hour = group.locator('[data-rdx-date-field-segment="hour"]');
        await expect(group).toHaveAttribute('aria-disabled', 'true');
        await expect(group).toHaveCSS('opacity', '0.5');
        await expect(hour).toHaveAttribute('contenteditable', 'false');
        await expect(hour).not.toHaveAttribute('tabindex');

        await story(page, 'time-field--readonly', theme);
        await expect(group).toHaveAttribute('data-readonly', '');
        await expect(hour).toHaveAttribute('contenteditable', 'false');
        await hour.focus();
        await expect(hour).toBeFocused();
        await expect(hour).toHaveCSS('outline-width', '2px');
        const before = await hour.innerText();
        await hour.press('ArrowUp');
        await expect(hour).toHaveText(before);

        await story(page, 'time-field--validation', theme);
        await expect(group).toHaveAttribute('aria-invalid', 'true');
        await expect(group).toHaveAccessibleDescription('Please pick a time between 09:00 and 17:00.');
        const errorColor = await group.evaluate((element) => getComputedStyle(element).borderTopColor);
        await hour.focus();
        await expect(hour).toHaveCSS('outline-color', errorColor);

        await story(page, 'date-field--invalid', theme);
        for (const [part, digits] of [
            ['month', '06'],
            ['day', '19'],
            ['year', '2027']
        ]) {
            const segment = group.locator(`[data-rdx-date-field-segment="${part}"]`);
            await segment.focus();
            await segment.pressSequentially(digits);
        }
        await expect(group).toHaveAttribute('aria-invalid', 'true');
        await expect(group).toHaveCSS('border-top-color', errorColor);
        await expect(group).toHaveAccessibleDescription('Choose a different day.');
    });

    test(`Progress demos share the track and respect reduced motion in ${theme}`, async ({ page }) => {
        await page.setViewportSize({ width: 360, height: 720 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto(`/iframe.html?id=primitives-progress--docs&viewMode=docs&globals=theme:${theme}`);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        const upload = page.getByRole('progressbar', { name: 'Upload progress', exact: true }).first();
        const uploadTrack = upload.locator('[rdxProgressTrack]');
        await expect(uploadTrack).toHaveCSS('width', '240px');
        await expect(uploadTrack).toHaveCSS('height', '4px');
        const trackColor = await uploadTrack.evaluate((element) => getComputedStyle(element).backgroundColor);
        const uploadFill = upload.locator('[rdxProgressIndicator]');
        await expect(uploadFill).toHaveCSS('transition-property', 'width');
        await expect(uploadFill).toHaveCSS('transition-duration', '0.5s');

        await story(page, 'progress--custom-range', theme);
        const transfer = page.getByRole('progressbar', { name: 'Transfer', exact: true });
        await expect(transfer.locator('[rdxProgressTrack]')).toHaveCSS('background-color', trackColor);
        await expect(transfer.locator('[rdxProgressValue]')).toHaveText('250 of 500 MB');
        await expect(transfer.locator('[rdxProgressIndicator]')).toHaveCSS('width', '120px');

        await story(page, 'progress--indeterminate', theme);
        const pending = page.getByRole('progressbar', { name: 'Preparing upload', exact: true });
        const pulse = pending.locator('[rdxProgressIndicator]');
        await expect(pending).not.toHaveAttribute('aria-valuenow');
        await expect(pending.locator('[rdxProgressTrack]')).toHaveCSS('height', '4px');
        await expect(pulse).toHaveCSS('margin-left', '80px');
        await expect(pulse).toHaveCSS('animation-name', 'pulse');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect(pulse).toHaveCSS('animation-name', 'none');
        await expect(pulse).toHaveCSS('opacity', '1');

        await story(page, 'progress--circular', theme);
        const circular = page.getByRole('progressbar', { name: 'Storage used', exact: true });
        await expect(circular.locator('circle').first()).toHaveCSS('stroke', trackColor);
        await expect(circular.locator('[rdxProgressValue]')).toHaveText('72%');
    });

    test(`Radio and Checkbox show distinct selection states in ${theme}`, async ({ page }) => {
        await story(page, 'radio-group--disabled', theme);
        const radios = page.getByRole('radio');
        const unchecked = radios.nth(0);
        const checked = radios.nth(1);
        await expect(unchecked).toBeDisabled();
        await expect(unchecked).toHaveCSS('opacity', '0.5');
        await expect(unchecked).toHaveCSS('width', '16px');
        await expect(unchecked.locator('[rdxRadioIndicator]')).toBeHidden();
        await expect(checked).toBeChecked();
        await expect(checked.locator('[rdxRadioIndicator]')).toHaveCSS('width', '8px');

        await story(page, 'checkbox--group', theme);
        const mixed = page.getByRole('checkbox', { name: 'Select all', exact: true });
        const apples = page.getByRole('checkbox', { name: 'Apples', exact: true });
        const bananas = page.getByRole('checkbox', { name: 'Bananas', exact: true });
        await expect(apples).toBeChecked();
        await expect(mixed).toHaveAttribute('aria-checked', 'mixed');
        await expect(mixed).toHaveCSS('width', '16px');
        await expect(mixed.locator('[rdxCheckboxIndicator]')).toBeVisible();
        await expect(bananas.locator('[rdxCheckboxIndicator]')).toHaveCount(0);
        const selectedBackground = await apples.evaluate((element) => getComputedStyle(element).backgroundColor);
        await expect(mixed).toHaveCSS('background-color', selectedBackground);
        await expect(bananas).not.toHaveCSS('background-color', selectedBackground);
    });

    test(`Shared demo styles draw one focus indicator in ${theme}`, async ({ page }) => {
        for (const example of focusCases) {
            await test.step(example.story, async () => {
                await story(page, example.story, theme);
                const control = page.locator(example.control).first();
                await expect(control).toBeVisible();
                const initialShadow = await control.evaluate((element) => getComputedStyle(element).boxShadow);
                await page.keyboard.press('Tab');
                await control.focus();
                await expect(control).toBeFocused();
                await expect(control).toHaveCSS('outline-style', 'solid');
                await expect(control).toHaveCSS('outline-width', '2px');
                await expect(control).toHaveCSS('box-shadow', initialShadow);
                if (example.wrapper)
                    await expect(page.locator(example.wrapper).first()).toHaveCSS('box-shadow', 'none');
            });
        }
    });

    test(`Switch hero toggles with the keyboard and shows focus in ${theme}`, async ({ page, browserName }) => {
        await story(page, 'switch--default', theme);
        const control = page.getByRole('switch', { name: 'Notifications', exact: true });
        const thumb = page.locator('[rdxSwitchThumb]');
        const thumbOffset = () =>
            thumb.evaluate((node) =>
                Math.round(node.getBoundingClientRect().left - node.parentElement!.getBoundingClientRect().left)
            );
        const checkedColor = await control.evaluate((node) => getComputedStyle(node).backgroundColor);

        await expect(control).toHaveCSS('width', '36px');
        await expect(control).toHaveAttribute('aria-checked', 'true');
        await expect.poll(thumbOffset).toBe(19);
        // On macOS, WebKit uses Option+Tab to include switches in the full Tab order.
        await page.keyboard.press(browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
        await expect(control).toBeFocused();
        await expect(control).toHaveCSS('outline-width', '2px');
        await control.press('Space');
        await expect(control).toHaveAttribute('aria-checked', 'false');
        await expect.poll(thumbOffset).toBe(3);
        await expect(control).not.toHaveCSS('background-color', checkedColor);
        await page.getByText('Notifications', { exact: true }).click();
        await expect(control).toHaveAttribute('aria-checked', 'true');
    });

    test(`Accordion hero animates the panel and can reopen during exit in ${theme}`, async ({ page }) => {
        await story(page, 'accordion--default', theme);
        const trigger = page.getByRole('button', { name: 'What is Radix NG?', exact: true });
        const selector = '[rdxAccordionPanel]';
        const panel = page.locator(selector);
        await expect(trigger).toHaveAttribute('aria-expanded', 'false');
        await page.keyboard.press('Tab');
        await expect(trigger).toBeFocused();
        await expect(trigger).toHaveCSS('outline-width', '2px');
        await trigger.press('Enter');
        await expect(panel).toBeVisible();
        const exit = await holdExitAnimations(page, [selector], 'data-ending-style');
        await panel.evaluate((node) => node.setAttribute('data-test-retained', ''));
        await trigger.press('Enter');
        await expect(panel).toHaveAttribute('data-ending-style', '');
        await expect.poll(exit.count).toBeGreaterThan(0);
        await exit.seek(0.4);
        await exit.dispose();
        await trigger.press('Enter');
        await expect(panel).not.toHaveAttribute('data-ending-style');
        await expect(panel).toHaveAttribute('data-test-retained', '');
        const finalExit = await holdExitAnimations(page, [selector], 'data-ending-style');
        await trigger.press('Enter');
        await expect.poll(finalExit.count).toBeGreaterThan(0);
        await finalExit.finish();
        await expect(panel).toHaveCount(0);
    });

    test(`shared controls, utility overrides, focus-visible and disabled in ${theme}`, async ({ page }) => {
        await story(page, 'button--default', theme);
        const button = page.getByRole('button', { name: 'Button', exact: true });
        await expect(button).toHaveCSS('height', '32px');
        const overrides = await button.evaluate((element) => {
            const reference = document.createElement('button');
            reference.className = 'bg-muted border border-transparent shadow-none';
            element.after(reference);
            const read = (element: Element) => {
                const css = getComputedStyle(element);
                return { background: css.backgroundColor, border: css.borderTopColor, shadow: css.boxShadow };
            };
            const expected = read(reference);
            const classes = element.className;
            element.className = `${classes} ${reference.className}`;
            element.getAnimations().forEach((animation) => animation.finish());
            const after = read(element);
            element.className = `${reference.className} ${classes}`;
            element.getAnimations().forEach((animation) => animation.finish());
            const before = read(element);
            element.className = classes;
            element.getAnimations().forEach((animation) => animation.finish());
            reference.remove();
            return { expected, before, after };
        });
        expect(overrides.before).toEqual(overrides.expected);
        expect(overrides.after).toEqual(overrides.expected);
        await page.keyboard.press('Tab');
        await expect(button).toBeFocused();
        expect(await button.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
        await expect(button).toHaveCSS('outline-width', '2px');

        await story(page, 'input--default', theme);
        const input = page.getByRole('textbox', { name: 'Email' });
        await expect(input).toBeVisible();
        await page.keyboard.press('Tab');
        await expect(input).toBeFocused();
        await expect(input).toHaveCSS('height', '32px');
        await expect(input).toHaveCSS('outline-width', '2px');
        await input.fill('Keyboard input');
        await expect(input).toHaveValue('Keyboard input');

        await story(page, 'button--disabled', theme);
        const native = page.getByRole('button', { name: 'Disabled', exact: true });
        const focusable = page.getByRole('button', { name: 'Disabled (focusable)', exact: true });
        await expect(native).toBeDisabled();
        await expect(native).toHaveCSS('opacity', '0.5');
        await expect(focusable).toHaveAttribute('aria-disabled', 'true');
        expect(await focusable.evaluate((element: HTMLButtonElement) => element.disabled)).toBe(false);
        await page.keyboard.press('Tab');
        await expect(focusable).toBeFocused();
        await expect(focusable).toHaveCSS('opacity', '0.5');
        await focusable.press('Enter');
        await expect(focusable).toHaveAttribute('aria-disabled', 'true');

        await story(page, 'input--disabled', theme);
        await expect(page.locator('input')).toBeDisabled();
    });

    for (const example of motionCases) {
        test(`${example.story}: native entry, exit and reopen during exit in ${theme}`, async ({ page }) => {
            const errors: string[] = [];
            page.on('pageerror', (error) => errors.push(error.message));
            await story(page, example.story, theme);
            await page.evaluate(
                ({ selector, expected }) => {
                    const record = (event: AnimationEvent | TransitionEvent, kind: string, name: string) => {
                        if (
                            event.target instanceof HTMLElement &&
                            event.target.matches(selector) &&
                            event.target.hasAttribute('data-open') &&
                            `${kind}:${name}` === expected
                        ) {
                            event.target.dataset['testEntry'] = `${kind}:${name}`;
                        }
                    };
                    document.addEventListener('animationstart', (event) =>
                        record(event, 'animation', event.animationName)
                    );
                    document.addEventListener('transitionrun', (event) =>
                        record(event, 'transition', event.propertyName)
                    );
                },
                { selector: example.popup, expected: example.entry }
            );
            const trigger = page.getByRole('button', { name: example.trigger, exact: true });
            await trigger.click();
            const popup = page.locator(example.popup);
            await expect(popup).toBeVisible();
            await expect(popup).toHaveAttribute('data-test-entry', example.entry);
            const exit = await holdExitAnimations(page, [example.popup], example.closing);
            await popup.evaluate((element) => {
                element.setAttribute('data-test-retained', 'true');
                element.removeAttribute('data-test-entry');
            });
            await page.keyboard.press('Escape');
            await expect(popup).toHaveAttribute(example.closing, '');
            await expect.poll(exit.count).toBeGreaterThan(0);
            await exit.seek(0.4);
            await expect(popup).toBeAttached();
            await exit.dispose();
            await trigger.press('Enter');
            await expect(popup).not.toHaveAttribute(example.closing);
            await expect(popup).toHaveAttribute('data-test-retained', 'true');
            await expect(popup).toHaveAttribute('data-test-entry', example.entry);
            await popup.evaluate(async (element) => {
                await Promise.all(
                    element.getAnimations().map((animation) => animation.finished.catch(() => undefined))
                );
            });
            await expect(popup).toBeVisible();
            await expect(popup).toHaveCSS('opacity', '1');
            const finalExit = await holdExitAnimations(page, [example.popup], example.closing);
            await page.keyboard.press('Escape');
            await expect.poll(finalExit.count).toBeGreaterThan(0);
            await finalExit.finish();
            await expect(popup).toHaveCount(0);
            expect(errors).toEqual([]);
        });
    }
}
