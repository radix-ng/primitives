import { afterRenderEffect, computed, Signal, signal } from '@angular/core';
import { watch } from '../composables/watch';

interface TriggerRegistration {
    element: HTMLElement;
    payload: () => unknown;
}

interface TriggerSelection {
    id: string | null;
    fallback?: { element: HTMLElement | undefined; payload: unknown };
}

/** @internal Resolve the trigger, anchor and payload from one effective selection. */
export function usePopupTriggerSelection(controlledId: Signal<string | null | undefined>, open: Signal<boolean>) {
    const registered = signal<ReadonlyMap<string, TriggerRegistration>>(new Map());
    const local = signal<TriggerSelection>({ id: null });
    const triggerId = computed(() => {
        const selection = local();
        const explicit = controlledId() ?? selection.id;
        if (explicit !== null || selection.fallback || !open()) return explicit;
        const triggers = registered();
        return triggers.size === 1 ? (triggers.keys().next().value ?? null) : null;
    });
    const registration = computed(() => {
        const id = triggerId();
        return id === null ? undefined : registered().get(id);
    });
    const fallback = computed(() => {
        const selection = local();
        return triggerId() === selection.id ? selection.fallback : undefined;
    });
    const trigger = computed(() => registration()?.element ?? fallback()?.element);
    const payload = computed(() => {
        const registeredTrigger = registration();
        const requested = fallback();
        if (requested && (!registeredTrigger || requested.element === registeredTrigger.element)) {
            return requested.payload;
        }
        return registeredTrigger?.payload();
    });
    const triggers = computed(() => [...new Set([...registered().values()].map(({ element }) => element))]);

    const viewports = new Set<(previous: HTMLElement, next: HTMLElement) => void>();
    let previous: HTMLElement | undefined;
    const syncViewport = (next: HTMLElement | undefined) => {
        if (previous && next && previous !== next && open()) {
            for (const notify of viewports) notify(previous, next);
        }
        previous = next;
    };
    watch([trigger], ([next]) => syncViewport(next));
    afterRenderEffect({
        read: () => {
            if (controlledId() != null || local().id !== null) return;
            // Claim a settled lone trigger so an externally opened popup keeps its anchor during exit.
            const id = triggerId();
            if (id !== null) local.set({ id });
        }
    });

    return {
        triggerId,
        trigger,
        triggers,
        payload,
        seed(id: string | null): void {
            local.set({ id });
        },
        requested(trigger: HTMLElement | undefined, payload: unknown, triggerId: string | undefined) {
            if (!trigger && triggerId === undefined && payload === undefined) return undefined;
            const id = triggerId ?? (trigger?.id || null);
            const registeredTrigger = id === null ? undefined : registered().get(id);
            if (
                registeredTrigger &&
                (!trigger || trigger === registeredTrigger.element) &&
                (payload === undefined || payload === registeredTrigger.payload())
            ) {
                return { id };
            }
            return { id, fallback: { element: trigger, payload } };
        },
        commit(selection: TriggerSelection | undefined): void {
            if (!selection) return;
            local.set(selection);
            // Capture the outgoing viewport before Angular renders the accepted payload.
            syncViewport(trigger());
        },
        register(id: string, element: HTMLElement, payload: () => unknown) {
            const entry = { element, payload };
            registered.update((current) => new Map(current).set(id, entry));
            return () => {
                const current = registered();
                if (current.get(id) !== entry) return;
                const remaining = new Map(current);
                remaining.delete(id);
                registered.set(remaining);
                if (controlledId() == null && local().id === id) {
                    const next = remaining.keys().next().value ?? null;
                    local.set({ id: next });
                }
            };
        },
        registerViewport(notify: (previous: HTMLElement, next: HTMLElement) => void) {
            viewports.add(notify);
            return () => viewports.delete(notify);
        }
    };
}
