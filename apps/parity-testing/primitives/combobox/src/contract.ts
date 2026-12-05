export const fruit = ['Apple', 'Apricot', 'Pear'];
export const groups = [
    { label: 'Fruit', items: fruit },
    { label: 'Vegetables', items: ['Artichoke', 'Carrot'] }
];
export const serverResults = [{ label: 'Vegetables', items: ['Carrot'] }];

export const settings = new URLSearchParams(location.search).get('case');
export const grouped = settings === 'groups';
export const owned = settings === 'ownership';
export const groupedAnchor = settings === 'input-group';
export const ownedQuery = settings === 'query-ownership';
export const queryItems = ['owned', 'edited'];
export const late = settings === 'late-defaults';
export const native = settings === 'native-form';
export const popupLifecycle = settings?.endsWith('-popup-lifecycle')
    ? { autocomplete: settings.startsWith('autocomplete'), retain: settings.startsWith('autocomplete') }
    : undefined;

export const popupClass = 'bg-background text-foreground border p-2 w-48';
export const itemClass = 'px-2 py-1 data-[highlighted]:bg-muted';

export function installProbe() {
    const probe = {
        reference: __PARITY_REFERENCE__,
        selections: [] as Array<{ value: string | null; reason: string }>,
        openings: [] as Array<{ open: boolean; reason: string }>,
        submissions: [] as string[][],
        completions: [] as boolean[],
        initialFocus: [] as (string | null)[],
        finalFocus: [] as (string | null)[]
    };
    document.addEventListener('submit', (event) => {
        event.preventDefault();
        probe.submissions.push(new FormData(event.target as HTMLFormElement).getAll('fruit').map(String));
    });
    window.comboboxParity = probe;
    return probe;
}

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        comboboxParity: ReturnType<typeof installProbe>;
    }
}
