import { signal, Signal } from '@angular/core';
import { createContext, watch } from '@radix-ng/primitives/core';
import { usePresence } from '@radix-ng/primitives/presence';
import type { CollapsibleRootContext } from './collapsible-root.directive';

/** @internal A structural composition owns the complete Panel view and its mounting policy. */
export interface RdxCollapsiblePanelOwnerContext {
    readonly root: CollapsibleRootContext;
    readonly keepMounted: Signal<boolean>;
    readonly hiddenUntilFound: Signal<boolean>;
    readonly preventInitialOpenAnimation: Signal<boolean>;
}

export const [injectCollapsiblePanelOwnerContext, provideCollapsiblePanelOwnerContext] =
    createContext<RdxCollapsiblePanelOwnerContext>('CollapsiblePanelOwnerContext', 'components/collapsible');

/** @internal Let the template own the view while the Root continues to own motion. */
export function useCollapsiblePanelPresence(
    root: CollapsibleRootContext,
    open: Signal<boolean>,
    present: Signal<boolean>,
    keepMounted: Signal<boolean>,
    hiddenUntilFound: Signal<boolean>
): RdxCollapsiblePanelOwnerContext {
    const preventInitialOpenAnimation = signal(false);
    let initialized = false;
    watch([open], ([expanded]) => {
        if (!initialized) {
            initialized = true;
            preventInitialOpenAnimation.set(expanded);
        } else if (!expanded) {
            preventInitialOpenAnimation.set(false);
        }
    });
    usePresence(
        { present, renderLifecycle: root.renderLifecycle },
        { keepMounted: () => keepMounted() || hiddenUntilFound() }
    );
    return {
        root,
        keepMounted,
        hiddenUntilFound,
        preventInitialOpenAnimation: preventInitialOpenAnimation.asReadonly()
    };
}
