import { createElement, Fragment, useEffect, useRef, useState } from 'react';

// Labels affect navigation only: the prose headings and their existing URL fragments stay intact.
const labels: Record<string, string> = {
    'Popper positioning (Floating UI)': 'Popper',
    'Item-aligned positioning (native-like)': 'Item alignment',
    'Change details and interaction state': 'Events',
    'Deferred unmount and imperative actions': 'Exit lifecycle',
    'Viewport edges and long lists': 'Viewport edges',
    'Sizing and anchored fallback': 'Sizing',
    'Live layout and anchor tracking': 'Live positioning',
    'Native forms and autofill': 'Native forms',
    'Typed application wrapper': 'Typed wrapper',
    'Labels and control ids': 'Labels and IDs',
    'Labels before the popup opens': 'Early labels',
    'Migrating existing Select consumers': 'Migration',
    'Item-aligned with scroll': 'Item alignment + scroll',
    'Controlled mode with multiple triggers': 'Multiple triggers',
    'Close lifecycle and retained content': 'Exit lifecycle',
    'Custom return focus (finalFocus)': 'Return focus',
    'Calendar with Locale and Calendar System Selection': 'Locale and calendar',
    'Placing elements outside the popup': 'Outside elements',
    'Action sheet with separate destructive action': 'Destructive actions',
    'Provider, Indent, and IndentBackground': 'Provider and indentation',
    'Portal, Backdrop, Popup, Title, Description, Close, Viewport': 'Popup parts',
    'Trigger, Portal, Viewport, Backdrop, Content, Title, Description, and Close': 'Drawer parts',
    'List, Item, Icon, Popup, Arrow, and Backdrop': 'Menu parts',
    'Server errors with clear-on-edit': 'Server errors',
    'Two ways to surface field errors': 'Field errors',
    'When validity is displayed (validationMode)': 'Validation timing',
    'Angular-owned submission (rdxSignalSubmit)': 'Submission',
    'Async validation and reset lifecycle': 'Async validation'
};

// Storybook owns the navigation channel. Use the heading's native scroll margin for the preview
// instead of letting Tocbot animate to a position measured before the docs layout settles.
export const docsTocOptions = {
    orderedList: false,
    collapseDepth: 2,
    headingsOffset: 64,
    scrollSmooth: false,
    disableTocScrollSync: true,
    // Tocbot pauses its own sidebar scrolling briefly after a link click. Sync at scroll end
    // so a native jump still reveals the active link even if it finishes during that pause.
    scrollEndCallback: () => {
        const toc = document.querySelector<HTMLElement>('.sbdocs-toc--custom .toc-wrapper');
        const active = toc?.querySelector('.is-active-link');
        if (!toc || !active || toc.scrollHeight <= toc.clientHeight) return;
        const viewport = toc.getBoundingClientRect();
        const link = active.getBoundingClientRect();
        if (link.top < viewport.top) toc.scrollTop += link.top - viewport.top;
        else if (link.bottom > viewport.bottom) toc.scrollTop += link.bottom - viewport.bottom;
    },
    headingLabelCallback: (heading: string) => {
        const label = heading.trim();
        return labels[label] ?? label;
    }
};

// Docs chrome is rendered by Storybook's React renderer, independently of Angular story content.
export function DocsTocTitle() {
    const [expanded, setExpanded] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const nav = toggle.current?.closest('nav');
        if (!nav) return;
        const navigate = (event: MouseEvent) => {
            if (!(event.target instanceof Element)) return;
            const link = event.target.closest<HTMLAnchorElement>('a.toc-link');
            if (!link?.hash) return;
            setExpanded(false);
            const heading = nav.ownerDocument.getElementById(decodeURIComponent(link.hash.slice(1)));
            if (!heading) return;
            heading.scrollIntoView({ block: 'start' });
            heading.tabIndex = -1;
            heading.focus({ preventScroll: true });
        };
        const dismiss = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && toggle.current?.getClientRects().length) {
                event.preventDefault();
                setExpanded(false);
                toggle.current.focus({ preventScroll: true });
            }
        };
        nav.addEventListener('click', navigate);
        nav.addEventListener('keydown', dismiss);
        return () => {
            nav.removeEventListener('click', navigate);
            nav.removeEventListener('keydown', dismiss);
        };
    }, []);
    return createElement(
        Fragment,
        null,
        createElement('span', { className: 'docs-toc-heading' }, 'On this page'),
        createElement(
            'button',
            {
                type: 'button',
                ref: toggle,
                className: 'docs-toc-toggle',
                'aria-expanded': expanded,
                onClick: () => setExpanded((current) => !current)
            },
            'On this page',
            createElement(
                'svg',
                { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true },
                createElement('path', { d: 'm6 9 6 6 6-6', stroke: 'currentColor', strokeWidth: 2 })
            )
        )
    );
}
