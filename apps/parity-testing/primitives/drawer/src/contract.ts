export const mode = new URLSearchParams(location.search).get('case');
export const controlled = mode !== 'late-default';
export const startingPoint = mode === 'null' ? null : '280px';
export const points = ['160px', '280px', 1];
export const viewportClass = 'fixed inset-0 flex items-end justify-center touch-none';
export const popupClass = 'bg-background text-foreground relative w-80 h-[400px] border p-3 touch-none';

export function installProbe() {
    const probe = {
        reference: __PARITY_REFERENCE__,
        requests: [] as { value: number | string | null; reason: string }[],
        accept: false,
        veto: false
    };
    window.drawerParity = probe;
    return probe;
}

declare global {
    const __PARITY_REFERENCE__: { commit: string; packageVersion: string; digest: string };
    interface Window {
        drawerParity: ReturnType<typeof installProbe>;
    }
}
