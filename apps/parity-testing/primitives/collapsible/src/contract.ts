export const mode = new URLSearchParams(location.search).get('case');
export const options = { keepMounted: mode === 'retained', hiddenUntilFound: mode === 'findable' };
export const panelClass =
    'opacity-100 transition-opacity duration-500 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0';

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        collapsibleParity: { reference: typeof __PARITY_REFERENCE__; changes: boolean[] };
    }
}

export function installProbe() {
    const probe = { reference: __PARITY_REFERENCE__, changes: [] as boolean[] };
    window.collapsibleParity = probe;
    return probe;
}
