import { computed, Directive, input } from '@angular/core';
import { injectAutocompleteRootContext } from './autocomplete-root';

/**
 * Renders the current input value as text. Includes a temporary inline completion when one is displayed.
 * Read `slotText()` in the template. Exposes `data-placeholder` while the value is empty.
 *
 * @example
 * <span #value="rdxAutocompleteValue" rdxAutocompleteValue placeholder="Empty">{{ value.slotText() }}</span>
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompleteValue]',
    exportAs: 'rdxAutocompleteValue',
    host: {
        '[attr.data-placeholder]': 'isEmpty() ? "" : undefined'
    }
})
export class RdxAutocompleteValue {
    private readonly root = injectAutocompleteRootContext();

    /** Text shown when the value is empty. */
    readonly placeholder = input<string>();

    readonly isEmpty = computed(() => !this.root.displayValue());

    /** The current input value, or the `placeholder` when empty. */
    readonly slotText = computed(() => this.root.displayValue() || (this.placeholder() ?? ''));
}
