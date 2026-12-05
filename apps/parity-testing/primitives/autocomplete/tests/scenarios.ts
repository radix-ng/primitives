import { expect } from '@playwright/test';
import { initialCases as cases, type Settings } from '../src/contract';
import type { AutocompleteDriver } from './driver';
import { navigationScenarios } from './navigation.scenarios';
import { readOnlyScenarios } from './read-only.scenarios';
import { valueScenarios } from './value.scenarios';
const initialScenarios = (Object.keys(cases) as (keyof typeof cases)[]).map((name) => ({
    name,
    async run(d: AutocompleteDriver) {
        const p: Settings = cases[name];
        const value = p.value ?? p.defaultValue ?? '';
        const open = p.open ?? p.defaultOpen ?? false;
        await d.checkpoint('initial state', value, open, []);
        if (p.groupedAnchor) {
            await d.page.getByTestId('input').press('ArrowDown');
            await d.checkpoint('opened from the input', value, true);
            await expect
                .poll(() =>
                    d.page
                        .getByTestId('positioner')
                        .evaluate((node) =>
                            Number.parseFloat(getComputedStyle(node).getPropertyValue('--anchor-width'))
                        )
                )
                .toBe(256);
            await d.page.getByTestId('input-group').click({ position: { x: 240, y: 8 } });
            await d.checkpoint('group padding keeps popup open', value, true);
            await d.page.mouse.click(5, 5);
            await d.checkpoint('press outside the group dismisses', value, false);
        }
        if (p.ignoreOpen) {
            await d.page.getByTestId('trigger').click();
            const openRequest = [{ kind: 'open' as const, value: true, canceled: false }];
            await d.checkpoint('parent ignores the trigger request', value, false, openRequest);
            await d.page.keyboard.press('F3');
            await d.checkpoint('parent opens directly', 'External', true, openRequest);
            await d.page.getByTestId('input').press('Escape');
            await d.checkpoint('parent ignores the Escape request', 'External', true, [
                ...openRequest,
                { kind: 'open', value: false, canceled: false }
            ]);
        }
        if (['initial-late-defaults', 'initial-changed-defaults', 'initial-remount-defaults'].includes(name)) {
            await d.page.keyboard.press('F2');
            await expect(d.page.getByTestId('default-value')).toHaveText('Later');
            await expect(d.page.getByTestId('default-open')).toHaveText('true');
            await d.checkpoint('defaults changed after initialization', value, open, []);
            if (name === 'initial-remount-defaults') {
                await d.page.keyboard.press('F5');
                await expect(d.page.getByTestId('input')).toHaveCount(0);
                await d.page.keyboard.press('F6');
                await d.checkpoint('fresh root reads fresh defaults', 'Later', true, []);
            }
        }
        if (name === 'initial-clear-then-defaults') {
            await d.page.getByTestId('clear').click();
            await d.checkpoint('user cleared default', '', true, [{ kind: 'value', value: '', canceled: false }]);
            await d.page.keyboard.press('F2');
            await expect(d.page.getByTestId('default-value')).toHaveText('Later');
            await d.checkpoint('late default does not refill cleared input', '', true, [
                { kind: 'value', value: '', canceled: false }
            ]);
        }
        if (name === 'initial-close-then-defaults') {
            await d.page.getByTestId('input').press('Escape');
            const requests = [{ kind: 'open' as const, value: false, canceled: false }];
            await d.checkpoint('user closed initial popup', value, false, requests);
            await d.page.keyboard.press('F2');
            await expect(d.page.getByTestId('default-open')).toHaveText('false');
            await d.page.keyboard.press('F2');
            await expect(d.page.getByTestId('default-open')).toHaveText('true');
            await d.checkpoint('late default does not reopen popup', value, false, requests);
        }
        if (name === 'initial-external-updates') {
            await d.page.keyboard.press('F3');
            await d.checkpoint('external values update', 'External', true, []);
            await d.page.keyboard.press('F4');
            await d.checkpoint('external falsy values update', '', false, []);
            await d.page.keyboard.press('F2');
            await expect(d.page.getByTestId('default-value')).toHaveText('Later');
            await d.checkpoint('defaults do not replace external values', '', false, []);
        }
    }
}));

const collectionScenario = {
    name: 'collections' as const,
    async run(d: AutocompleteDriver) {
        const input = d.page.getByTestId('input');
        const read = () =>
            d.page.evaluate(() => ({
                groups: [...document.querySelectorAll('[data-group]')].map((node) => node.textContent!.trim()),
                items: [...document.querySelectorAll('[role="option"]')].map((node) => node.textContent!.trim())
            }));
        async function checkpoint(name: string, value: string, groups: string[], items: string[]) {
            await d.checkpoint(name, value, true);
            await expect.poll(read).toEqual({ groups, items });
            d.checkpoints.push({ name: name + ' collection', state: await read() });
        }
        const setResults = (name: string) =>
            d.page.getByTestId(name).evaluate((button: HTMLButtonElement) => button.click());

        await input.fill('a');
        await checkpoint('limit spans groups', 'a', ['Fruit', 'Vegetables'], ['Apple', 'Pear', 'Carrot']);
        await input.fill('pear');
        await checkpoint('local filtering drops empty groups', 'pear', ['Fruit'], ['Pear']);
        await setResults('server-results');
        await checkpoint(
            'external groups bypass the query and limit',
            'pear',
            ['Remote'],
            ['Zebra', 'Fennel', 'Root', 'Spring']
        );
        await setResults('empty-results');
        await checkpoint('empty external data stays empty', 'pear', [], []);
        await setResults('local-results');
        await checkpoint('local filtering resumes', 'pear', ['Fruit'], ['Pear']);
    }
};
export const scenarios = [
    collectionScenario,
    ...initialScenarios,
    ...navigationScenarios,
    ...readOnlyScenarios,
    ...valueScenarios
];
