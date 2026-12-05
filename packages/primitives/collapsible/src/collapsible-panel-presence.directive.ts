import { computed, Directive, inject, input } from '@angular/core';
import { providePresenceTargetContext } from '@radix-ng/primitives/presence';
import { provideCollapsiblePanelOwnerContext, useCollapsiblePanelPresence } from './collapsible-panel-owner-context';
import { injectCollapsibleRootContext } from './collapsible-root.directive';

/** Overrides for retaining a closed panel and exposing it to browser find. */
export interface RdxCollapsiblePanelOptions {
    keepMounted?: boolean;
    hiddenUntilFound?: boolean;
}

/**
 * Owns the Angular view for the complete Collapsible Panel. Apply it as
 * `*rdxCollapsiblePanelPresence` to the element with `rdxCollapsiblePanel`.
 *
 * @group Components
 */
@Directive({
    selector: 'ng-template[rdxCollapsiblePanelPresence]',
    providers: [
        provideCollapsiblePanelOwnerContext(() => inject(RdxCollapsiblePanelPresenceDirective).context),
        providePresenceTargetContext(() => inject(RdxCollapsiblePanelPresenceDirective).context.root.renderLifecycle)
    ]
})
export class RdxCollapsiblePanelPresenceDirective {
    private readonly root = injectCollapsibleRootContext();

    /**
     * Retain the view while closed with `keepMounted`, or expose it to browser find with
     * `hiddenUntilFound`. Both default to false.
     */
    readonly rdxCollapsiblePanelPresence = input<
        RdxCollapsiblePanelOptions | undefined,
        RdxCollapsiblePanelOptions | '' | undefined
    >(undefined, { transform: (options) => options || undefined });

    /** @ignore Shared only with the native Panel rendered by this template. */
    readonly context = useCollapsiblePanelPresence(
        this.root,
        this.root.open,
        this.root.mounted,
        computed(() => this.rdxCollapsiblePanelPresence()?.keepMounted ?? this.root.keepMounted()),
        computed(() => this.rdxCollapsiblePanelPresence()?.hiddenUntilFound ?? this.root.hiddenUntilFound())
    );
}
