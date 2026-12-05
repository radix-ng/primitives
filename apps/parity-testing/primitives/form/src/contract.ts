export const mode = new URLSearchParams(location.search).get('case');
export const formAction = mode === 'native-submitter' ? undefined : '/received';
export const submitterAction = mode === 'native-submitter' ? '/received' : undefined;

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        formParity: { reference: typeof __PARITY_REFERENCE__ };
    }
}

export function installProbe() {
    window.formParity = { reference: __PARITY_REFERENCE__ };
}
