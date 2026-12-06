import { computed, DestroyRef, inject, InjectionToken, type Signal } from '@angular/core';
import { useElementRegistry } from '../composables/use-element-registry';
import type { SegmentPart } from './types';

interface DateTimeSegment {
    readonly element: HTMLElement;
    readonly part: Signal<SegmentPart | undefined>;
}

interface DateTimeSegmentRegistry {
    readonly elements: Signal<HTMLElement[]>;
    register(segment: DateTimeSegment): () => void;
}

/** @internal Creates a family-specific registry provider and segment registration hook. */
export function createDateTimeSegmentRegistry(name: string) {
    const token = new InjectionToken<DateTimeSegmentRegistry>(name);

    return {
        provider: {
            provide: token,
            useFactory: (): DateTimeSegmentRegistry => {
                const registry = useElementRegistry<DateTimeSegment>();
                return {
                    register: registry.register,
                    elements: computed(() =>
                        registry
                            .items()
                            .filter(({ part }) => part() !== 'literal')
                            .map(({ element }) => element)
                    )
                };
            }
        },
        injectElements: () => inject(token, { self: true }).elements,
        register(segment: DateTimeSegment): void {
            const registry = inject(token);
            inject(DestroyRef).onDestroy(registry.register(segment));
        }
    };
}
