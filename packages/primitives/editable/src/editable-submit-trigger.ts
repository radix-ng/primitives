import { Directive, input } from '@angular/core';
import { injectEditableRootContext } from './editable-root';

@Directive({
    selector: 'button[rdxEditableSubmitTrigger]',
    host: {
        type: 'button',
        '[attr.aria-label]': 'ariaLabel()',
        '[attr.data-disabled]': '!rootContext.canEdit() ? "" : undefined',
        '[disabled]': '!rootContext.canEdit()',
        '[hidden]': '!rootContext.isEditing()',
        '(click)': 'rootContext.submit($event)'
    }
})
export class RdxEditableSubmitTrigger {
    protected readonly rootContext = injectEditableRootContext();

    /** Accessible label for an icon-only trigger. */
    readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
}
