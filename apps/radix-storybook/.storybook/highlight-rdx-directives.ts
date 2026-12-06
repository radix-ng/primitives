const RDX_RE = /\brdx[A-Z][A-Za-z0-9_]*\b/g;

export function installRdxDirectiveHighlight(doc = document) {
    const view = doc.defaultView;
    if (!view?.CSS.highlights || !view.Highlight) return;

    let frame = 0;
    const schedule = () => {
        view.cancelAnimationFrame(frame);
        frame = view.requestAnimationFrame(() => {
            // Storybook owns the source text nodes and reconciles them when the story changes.
            const highlight = new view.Highlight();
            for (const pre of doc.querySelectorAll('pre')) {
                const walker = doc.createTreeWalker(pre, NodeFilter.SHOW_TEXT);
                while (walker.nextNode()) {
                    const node = walker.currentNode as Text;
                    for (const match of node.data.matchAll(RDX_RE)) {
                        const range = doc.createRange();
                        range.setStart(node, match.index);
                        range.setEnd(node, match.index + match[0].length);
                        highlight.add(range);
                    }
                }
            }
            view.CSS.highlights.set('rdx-directive', highlight);
        });
    };
    new view.MutationObserver(schedule).observe(doc.body, { childList: true, characterData: true, subtree: true });
    schedule();
}
