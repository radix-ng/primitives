export const mode = new URLSearchParams(location.search).get('case');
export const initialSrc =
    mode === 'error-then-replacement' ? '/avatar-fixture/broken.svg' : '/avatar-fixture/initial.svg';

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        avatarParity: { reference: typeof __PARITY_REFERENCE__; statuses: string[] };
    }
}

export function installProbe() {
    const probe: Window['avatarParity'] = { reference: __PARITY_REFERENCE__, statuses: [] };
    window.avatarParity = probe;
    return probe;
}
