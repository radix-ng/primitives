import { createContext } from '@radix-ng/primitives/core';
import type { RdxNumberFieldRoot } from './number-field-root';

/** State shared by the visible parts of a Number Field. */
export const numberFieldStateAttributes = {
    '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
    '[attr.data-required]': 'rootContext.requiredState() ? "" : undefined',
    '[attr.data-invalid]': 'rootContext.displayValid() === false ? "" : undefined',
    '[attr.data-valid]': 'rootContext.displayValid() === true ? "" : undefined',
    '[attr.data-touched]': 'rootContext.touchedState() ? "" : undefined',
    '[attr.data-dirty]': 'rootContext.dirtyState() ? "" : undefined',
    '[attr.data-filled]': 'rootContext.filledState() ? "" : undefined',
    '[attr.data-focused]': 'rootContext.focusedState() ? "" : undefined',
    '[attr.data-scrubbing]': 'rootContext.isScrubbing() ? "" : undefined'
};

/**
 * The Number Field context exposes the root directive instance to every child part.
 * The root owns all state, parsing/formatting and value-change logic; parts read
 * signals and call methods off it.
 *
 * @see https://base-ui.com/react/components/number-field
 */
export const [injectNumberFieldRootContext, provideNumberFieldRootContext] = createContext<RdxNumberFieldRoot>(
    'RdxNumberFieldRootContext',
    'components/number-field'
);
