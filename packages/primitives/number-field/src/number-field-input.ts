import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { getActiveElement } from '@radix-ng/primitives/core';
import { injectNumberFieldRootContext } from './number-field-context';

/**
 * The native text input that displays the formatted value and accepts typed input.
 *
 * @see https://base-ui.com/react/components/number-field
 */
@Directive({
    selector: 'input[rdxNumberFieldInput]',
    exportAs: 'rdxNumberFieldInput',
    host: {
        type: 'text',
        autocomplete: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
        'aria-roledescription': 'Number field',
        '[id]': 'rootContext.id()',
        '[value]': 'rootContext.inputValue()',
        '[attr.inputmode]': 'rootContext.inputMode()',
        // Follows the field's tri-state `displayValid` (neutral → no aria-invalid); the required-empty a11y
        // hint only fires standalone (where `displayValid` is `true`, never neutral inside a gated Field).
        '[attr.aria-invalid]':
            'rootContext.displayValid() === false || (rootContext.displayValid() === true && rootContext.required() && rootContext.currentValue() === null) ? "true" : undefined',
        '[disabled]': 'rootContext.isDisabled()',
        '[attr.readonly]': 'rootContext.readonly() ? "" : undefined',
        '[required]': 'rootContext.required()',
        '[attr.form]': 'rootContext.form()',
        '[attr.data-disabled]': 'rootContext.isDisabled() ? "" : undefined',
        '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
        '[attr.data-required]': 'rootContext.required() ? "" : undefined',
        '[attr.data-invalid]': 'rootContext.displayValid() === false ? "" : undefined',
        '[attr.data-valid]': 'rootContext.displayValid() === true ? "" : undefined',
        '[attr.data-touched]': 'rootContext.touchedState() ? "" : undefined',
        '[attr.data-dirty]': 'rootContext.dirtyState() ? "" : undefined',
        '(focusout)': 'onBlur($event)',
        '(input)': 'onInput($event)',
        '(beforeinput)': 'onBeforeInput($event)',
        '(keydown)': 'onKeydown($event)',
        '(paste)': 'onPaste($event)',
        '(wheel)': 'onWheel($event)'
    }
})
export class RdxNumberFieldInput {
    private readonly elementRef = inject<ElementRef<HTMLInputElement>>(ElementRef);
    protected readonly rootContext = injectNumberFieldRootContext();

    constructor() {
        const input = this.elementRef.nativeElement;
        this.rootContext.registerInput(input);
        inject(DestroyRef).onDestroy(() => {
            if (this.rootContext.inputEl() === input) this.rootContext.registerInput(undefined);
        });
    }

    onBeforeInput(event: InputEvent): void {
        // Only validate insertions; deletions and composition have `data === null`.
        if (event.defaultPrevented || event.isComposing || event.data == null) {
            return;
        }
        const target = event.target as HTMLInputElement;
        const nextValue =
            target.value.slice(0, target.selectionStart ?? undefined) +
            event.data +
            target.value.slice(target.selectionEnd ?? undefined);

        if (!this.rootContext.isValidPartial(nextValue)) {
            event.preventDefault();
        }
    }

    onInput(event: Event): void {
        const root = this.rootContext;
        if (event.defaultPrevented || root.isDisabled() || root.readonly()) return;
        const targetValue = (event.target as HTMLInputElement).value;

        root.allowInputSync = false;

        if (targetValue.trim() === '') {
            root.setInputValue(targetValue);
            root.setValue(null, 'input-clear', event);
            return;
        }

        const parsedValue = root.parseNumber(targetValue);
        root.setInputValue(targetValue);

        if (parsedValue !== null) {
            root.setValue(parsedValue, 'input-change', event);
        }
    }

    onKeydown(event: KeyboardEvent): void {
        const root = this.rootContext;
        const isStep = event.key === 'ArrowUp' || event.key === 'ArrowDown';
        if (
            event.defaultPrevented ||
            root.readonly() ||
            root.isDisabled() ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.ctrlKey ||
            event.metaKey ||
            (event.altKey && !isStep)
        ) {
            return;
        }

        const boundary = event.key === 'Home' ? root.min() : event.key === 'End' ? root.max() : undefined;
        if (!isStep && boundary === undefined) return;

        event.preventDefault();
        event.stopPropagation();
        const draftValue = isStep && !root.allowInputSync ? root.parseNumber(root.inputValue()) : null;
        root.allowInputSync = true;
        const changed =
            boundary !== undefined
                ? root.setValue(boundary, 'keyboard', event)
                : root.incrementValue(root.getStepAmount(event), {
                      direction: event.key === 'ArrowUp' ? 1 : -1,
                      currentValue: draftValue,
                      event,
                      reason: 'keyboard'
                  });
        if (changed) root.commitValue(root.lastChangedValue, 'keyboard', event);
    }

    onPaste(event: ClipboardEvent): void {
        const root = this.rootContext;
        if (event.defaultPrevented || root.readonly() || root.isDisabled()) {
            return;
        }

        let pastedData: string;
        try {
            pastedData = event.clipboardData?.getData('text/plain') ?? '';
        } catch {
            return;
        }
        // Prevent the subsequent `input` event from also handling the paste.
        event.preventDefault();

        const input = this.elementRef.nativeElement;
        const start = input.selectionStart ?? input.value.length;
        const end = input.selectionEnd ?? start;
        const text = input.value.slice(0, start) + pastedData + input.value.slice(end);
        const parsedValue = root.parseNumber(text);
        if (parsedValue !== null) {
            root.allowInputSync = false;
            root.setValue(parsedValue, 'input-paste', event);
            input.setRangeText(pastedData, start, end, 'end');
            root.setInputValue(text);
        }
    }

    onBlur(event: FocusEvent): void {
        const root = this.rootContext;
        if (event.defaultPrevented || root.isDisabled()) {
            return;
        }

        root.markAsTouched();
        if (!root.readonly()) root.commitInput(event);
    }

    onWheel(event: WheelEvent): void {
        const root = this.rootContext;
        if (event.defaultPrevented || !root.allowWheelScrub() || root.isDisabled() || root.readonly()) {
            return;
        }
        // Allow pinch-zoom and only scrub while focused.
        const input = this.elementRef.nativeElement;
        if (event.ctrlKey || getActiveElement(input.ownerDocument) !== input) {
            return;
        }

        const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
        const delta = event.shiftKey && horizontal ? event.deltaX : event.deltaY;
        if (delta === 0 || (horizontal && !event.shiftKey)) return;

        event.preventDefault();
        root.allowInputSync = true;
        const changed = root.incrementValue(root.getStepAmount(event), {
            direction: delta > 0 ? -1 : 1,
            event,
            reason: 'wheel'
        });
        if (changed) root.commitValue(root.lastChangedValue, 'wheel', event);
    }
}
