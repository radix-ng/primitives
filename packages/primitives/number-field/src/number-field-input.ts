import { afterNextRender, computed, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { getActiveElement, watch } from '@radix-ng/primitives/core';
import { fieldDescribedBy } from '@radix-ng/primitives/field';
import { injectNumberFieldRootContext, numberFieldStateAttributes } from './number-field-context';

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
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-labelledby]': 'labelledBy()',
        '[attr.aria-describedby]': 'describedBy()',
        '[attr.aria-invalid]': 'ariaInvalid() ? "true" : undefined',
        '[disabled]': 'rootContext.isDisabled()',
        '[attr.readonly]': 'rootContext.readonly() ? "" : undefined',
        '[required]': 'rootContext.requiredState()',
        '[attr.form]': 'rootContext.form()',
        '[attr.data-disabled]': 'rootContext.isDisabled() ? "" : undefined',
        ...numberFieldStateAttributes,
        '(focus)': 'onFocus()',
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

    /** Accessible name for the visible input. */
    readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
    /** Explicit label IDs for the visible input. */
    readonly ariaLabelledBy = input<string | null>(undefined, { alias: 'aria-labelledby' });
    /** Additional description IDs, followed by Field descriptions and visible errors. */
    readonly ariaDescribedBy = input<string>(undefined, { alias: 'aria-describedby' });

    protected readonly labelledBy = computed(() => {
        const explicit = this.ariaLabelledBy();
        if (explicit !== undefined) return explicit ?? undefined;
        return this.ariaLabel() === undefined ? this.rootContext.field?.labelId() : undefined;
    });
    protected readonly describedBy = computed(() => fieldDescribedBy(this.ariaDescribedBy(), this.rootContext.field));
    protected readonly ariaInvalid = computed(() => {
        const root = this.rootContext;
        return (
            !root.isDisabled() &&
            (root.displayValid() === false ||
                (!root.field && root.displayValid() === true && root.requiredState() && root.currentValue() === null))
        );
    });

    constructor() {
        const element = this.elementRef.nativeElement;
        const root = this.rootContext;
        const field = root.field;
        root.registerInput(element);
        if (field) {
            watch([root.id], ([id], onCleanup) => onCleanup(field.registerControlId(id)));
            watch([root.isDisabled], ([disabled]) => {
                if (disabled) field.setFocused(false, element);
            });
            afterNextRender(() => {
                if (getActiveElement(element.ownerDocument) === element) this.onFocus();
            });
        }
        inject(DestroyRef).onDestroy(() => {
            field?.setFocused(false, element);
            if (root.inputEl() === element) root.registerInput(undefined);
        });
    }

    protected onFocus(): void {
        if (!this.rootContext.isDisabled()) this.rootContext.field?.setFocused(true, this.elementRef.nativeElement);
    }

    onBeforeInput(event: InputEvent): void {
        // Validate ordinary insertions here. Composition candidates are checked after the edit.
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
        const input = this.elementRef.nativeElement;
        const text = input.value;
        const empty = text.trim() === '';
        const value = empty ? null : root.parseNumber(text);

        // IME edits can bypass beforeinput validation. Restore the last accepted text in the DOM.
        if (!empty && value === null && !root.isValidPartial(text)) {
            input.value = root.inputValue();
            return;
        }

        root.allowInputSync = false;
        root.setInputValue(text);
        if (empty || value !== null) {
            root.setValue(value, empty ? 'input-clear' : 'input-change', event);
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
        root.field?.setFocused(false, this.elementRef.nativeElement);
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
