import { computed, inject, Injectable, LOCALE_ID, Signal, signal } from '@angular/core';
import { Direction } from '@radix-ng/primitives/core';

export type RadixNGConfig = {
    /**
     * The global reading direction of your application. This will be inherited by all primitives.
     * @defaultValue 'ltr'
     */
    dir?: Direction;

    /**
     * The global locale for locale-aware primitives. If omitted, primitives use Angular's LOCALE_ID.
     */
    locale?: string;
};

@Injectable({ providedIn: 'root' })
export class RadixNG {
    readonly dir = signal<Direction>('ltr');

    /** The configured locale override. Set to `undefined` to inherit Angular's locale. */
    readonly locale = signal<string | undefined>(undefined);

    setConfig(config: RadixNGConfig): void {
        const { dir, locale } = config || {};

        if (dir) this.dir.set(dir);
        if ('locale' in (config ?? {})) this.locale.set(locale);
    }
}

/** Resolves the locale from a local input, Radix NG configuration, or Angular's LOCALE_ID. */
export function injectLocale(localLocale?: Signal<string | undefined>): Signal<string> {
    const configLocale = inject(RadixNG).locale;
    const angularLocale = inject(LOCALE_ID);

    return computed(() => localLocale?.() ?? configLocale() ?? angularLocale);
}
