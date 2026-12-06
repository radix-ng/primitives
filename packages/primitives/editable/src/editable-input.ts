import { afterRenderEffect, Directive, ElementRef, inject, input, untracked } from '@angular/core';
import { injectEditableRootContext } from './editable-root';

@Directive({
    selector: 'input[rdxEditableInput]',
    host: {
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.aria-invalid]': 'rootContext.displayValid() === false ? "true" : undefined',
        '[attr.data-disabled]': 'rootContext.disabled() ? "" : undefined',
        '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
        '[readonly]': 'rootContext.readonly()',
        '[required]': 'rootContext.required()',
        '[disabled]': 'rootContext.disabled()',
        '[attr.maxlength]': 'rootContext.maxLength()',
        '[value]': 'rootContext.inputValue()',
        '[attr.placeholder]': 'rootContext.placeholder()',
        '[attr.data-auto-resize]': 'rootContext.autoResize() ? "" : undefined',
        '[hidden]': '!rootContext.autoResize() && !rootContext.isEditing()',

        // The preview sizes the track. Position the input independently of its intrinsic width.
        '[style.position]': 'rootContext.autoResize() ? "absolute" : undefined',
        '[style.inset]': 'rootContext.autoResize() ? "0" : undefined',
        '[style.width]': 'rootContext.autoResize() ? "100%" : undefined',
        '[style.height]': 'rootContext.autoResize() ? "100%" : undefined',
        '[style.box-sizing]': 'rootContext.autoResize() ? "border-box" : undefined',
        '[style.visibility]': 'rootContext.autoResize() && !rootContext.isEditing() ? "hidden" : undefined',

        '(input)': 'handleInput()',
        '(keydown)': 'handleEnter($event)'
    }
})
export class RdxEditableInput {
    private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
    protected readonly rootContext = injectEditableRootContext();

    /** Accessible label when the input is not associated with a native label. */
    readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

    constructor() {
        afterRenderEffect(() => {
            if (!this.rootContext.isEditing()) return;
            this.element.focus({ preventScroll: true });
            if (untracked(this.rootContext.selectOnFocus)) this.element.select();
        });
    }

    protected handleInput(): void {
        this.rootContext.setDraft(this.element.value);
    }

    protected handleEnter(event: KeyboardEvent): void {
        if (
            event.key !== 'Enter' ||
            !this.rootContext.isEditing() ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.shiftKey ||
            event.metaKey ||
            event.ctrlKey ||
            event.altKey
        )
            return;
        const mode = this.rootContext.submitMode();
        if (mode === 'enter' || mode === 'both') this.rootContext.submit(event);
        // Enter belongs to the active editor, including when a submit request was canceled.
        event.preventDefault();
        event.stopPropagation();
    }
}
