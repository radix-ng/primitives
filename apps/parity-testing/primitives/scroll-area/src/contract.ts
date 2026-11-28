import './fixture.css';

export const scenario = new URLSearchParams(location.search).get('case');
document.body.classList.toggle('wheel-case', scenario === 'wheel');
export const rtl = scenario === 'rtl-horizontal' || scenario === 'overscroll';
export const measureOverflow = scenario === 'overflow-css';
export const resize = scenario === 'resize';
export const bothAxes = rtl || measureOverflow;
export const items = [1, 2, 3, 4, 5];

type Reference = { commit: string; packageVersion: string; digest: string };

declare global {
    const __PARITY_REFERENCE__: Reference;
    interface Window {
        scrollAreaReference: Reference;
    }
}

window.scrollAreaReference = __PARITY_REFERENCE__;
