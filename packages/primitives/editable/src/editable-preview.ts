import { computed, DestroyRef, Directive, ElementRef, inject } from '@angular/core';
import { injectEditableRootContext } from './editable-root';

@Directive({
    selector: 'span[rdxEditablePreview]',
    exportAs: 'rdxEditablePreview',
    host: {
        '[attr.role]': 'interactive() ? "button" : undefined',
        '[attr.tabindex]': 'interactive() && !rootContext.isEditing() ? 0 : undefined',
        '[attr.data-disabled]': 'rootContext.disabled() ? "" : undefined',
        '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
        '[attr.data-placeholder-shown]': 'rootContext.placeholderShown() ? "" : undefined',
        '[attr.data-auto-resize]': 'rootContext.autoResize() ? "" : undefined',
        '[hidden]': '!rootContext.autoResize() && rootContext.isEditing()',
        '[style.grid-area]': 'rootContext.autoResize() ? "1 / 1" : undefined',
        '[style.white-space]': 'rootContext.autoResize() ? "pre" : undefined',
        '[style.visibility]': 'rootContext.autoResize() && rootContext.isEditing() ? "hidden" : undefined',
        '(focus)': 'handleFocus($event)',
        '(click)': 'handleClick($event)',
        '(dblclick)': 'handleDoubleClick($event)',
        '(keydown)': 'handleKeyDown($event)',
        '(keyup)': 'handleKeyUp($event)'
    }
})
export class RdxEditablePreview {
    protected readonly rootContext = injectEditableRootContext();
    protected readonly interactive = computed(
        () => this.rootContext.canEdit() && this.rootContext.activationMode() !== 'none'
    );

    readonly placeholder = this.rootContext.placeholder;
    /** Bind the visible preview and the hidden sizing content to this signal. */
    readonly text = this.rootContext.previewText;

    constructor() {
        const element = inject<ElementRef<HTMLSpanElement>>(ElementRef).nativeElement;
        inject(DestroyRef).onDestroy(this.rootContext.registerFocusTarget('preview', element));
    }

    protected handleFocus(event: FocusEvent): void {
        if (this.rootContext.activationMode() === 'focus' && this.rootContext.canActivateOnFocus()) {
            this.rootContext.edit(event);
        }
    }

    protected handleClick(event: MouseEvent): void {
        if (this.interactive() && (this.rootContext.activationMode() === 'focus' || event.detail === 0)) {
            this.rootContext.edit(event);
        }
    }

    protected handleDoubleClick(event: MouseEvent): void {
        if (this.rootContext.activationMode() === 'dblclick') this.rootContext.edit(event);
    }

    protected handleKeyDown(event: KeyboardEvent): void {
        if (event.key === 'Enter') this.activateWithKey(event);
        if (event.key === ' ' && this.interactive()) event.preventDefault();
    }

    protected handleKeyUp(event: KeyboardEvent): void {
        if (event.key === ' ') this.activateWithKey(event);
    }

    private activateWithKey(event: KeyboardEvent): void {
        if (!this.interactive() || event.defaultPrevented || event.isComposing || event.repeat) return;
        this.rootContext.edit(event);
        event.preventDefault();
        event.stopPropagation();
    }
}
