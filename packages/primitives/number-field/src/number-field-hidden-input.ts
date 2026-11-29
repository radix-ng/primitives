import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { injectNumberFieldRootContext } from './number-field-context';

/**
 * The optional hidden native `input[type=number]` that mirrors the field value for browser constraint
 * validation (min/max/step/required) and autofill. Use it when the input needs to be authored in
 * the template, including server-rendered forms. Otherwise Root creates a numeric input in the browser.
 *
 * @see https://base-ui.com/react/components/number-field
 */
@Directive({
    selector: 'input[rdxNumberFieldHiddenInput]',
    exportAs: 'rdxNumberFieldHiddenInput',
    host: {
        type: 'number',
        tabindex: '-1',
        'aria-hidden': 'true',
        '[attr.name]': 'rootContext.effectiveName()',
        '[attr.form]': 'rootContext.form()',
        '[value]': 'rootContext.currentValue() ?? ""',
        '[attr.min]': 'rootContext.min()',
        '[attr.max]': 'rootContext.max()',
        '[attr.step]': 'rootContext.step()',
        '[disabled]': 'rootContext.isDisabled()',
        '[readOnly]': 'rootContext.readonly()',
        '[attr.required]': 'rootContext.requiredState() ? "" : undefined',
        style: 'transform: translateX(-100%); position: absolute; overflow: hidden; pointer-events: none; opacity: 0; margin: 0;',
        '(focus)': 'onFocus()',
        '(change)': 'onChange($event)',
        '(invalid)': 'rootContext.markAsTouched()'
    }
})
export class RdxNumberFieldHiddenInput {
    protected readonly rootContext = injectNumberFieldRootContext();

    constructor() {
        const input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
        inject(DestroyRef).onDestroy(this.rootContext.registerNativeInput(input));
    }

    /** Move focus to the visible input when the hidden one is focused (e.g. via form validation). */
    onFocus(): void {
        this.rootContext.focusInput();
    }

    /** Handle browser autofill, which writes directly to the hidden numeric input. */
    onChange(event: Event): void {
        const root = this.rootContext;
        const input = event.target as HTMLInputElement;
        root.handleNativeValue(input.value, event);
        input.value = String(root.currentValue() ?? '');
    }
}
