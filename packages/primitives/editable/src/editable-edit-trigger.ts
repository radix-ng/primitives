import { DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { injectEditableRootContext } from './editable-root';

@Directive({
    selector: 'button[rdxEditableEditTrigger]',
    host: {
        type: 'button',
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.data-disabled]': '!rootContext.canEdit() ? "" : undefined',
        '[disabled]': '!rootContext.canEdit()',
        '[hidden]': 'rootContext.isEditing()',
        '(click)': 'rootContext.edit($event)'
    }
})
export class RdxEditableEditTrigger {
    protected readonly rootContext = injectEditableRootContext();
    /** Accessible label for an icon-only trigger. */
    readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });

    constructor() {
        const element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
        inject(DestroyRef).onDestroy(this.rootContext.registerFocusTarget('trigger', element));
    }
}
