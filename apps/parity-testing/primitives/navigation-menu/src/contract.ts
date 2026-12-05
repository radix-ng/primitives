export const mode = new URLSearchParams(location.search).get('case');
export const controlled = mode !== 'late-default';
export const panelClass = 'bg-background text-foreground w-40 border p-3';
export const triggerClass = 'border p-2';

export function installProbe() {
    const probe = {
        reference: __PARITY_REFERENCE__,
        requests: [] as {
            value: string | null;
            reason: string;
            previous: string | null;
            type: string;
        }[],
        accept: false,
        veto: false
    };
    window.navigationMenuParity = probe;
    return probe;
}

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        navigationMenuParity: ReturnType<typeof installProbe>;
    }
}
