import { Directive } from '@angular/core';
import { injectEditableRootContext } from './editable-root';

@Directive({
    selector: '[rdxEditableArea]',
    host: {
        '[attr.data-placeholder-shown]': 'rootContext.placeholderShown() ? "" : undefined',
        '[attr.data-editing]': 'rootContext.isEditing() ? "" : undefined',
        '[attr.data-empty]': 'rootContext.isEmpty() ? "" : undefined',
        '[attr.data-readonly]': 'rootContext.readonly() ? "" : undefined',
        '[attr.data-disabled]': 'rootContext.disabled() ? "" : undefined',
        '[attr.data-invalid]': 'rootContext.displayValid() === false ? "" : undefined',
        '[attr.data-valid]': 'rootContext.displayValid() === true ? "" : undefined',
        '[attr.data-touched]': 'rootContext.touchedState() ? "" : undefined',
        '[attr.data-dirty]': 'rootContext.dirtyState() ? "" : undefined',
        '[attr.data-auto-resize]': 'rootContext.autoResize() ? "" : undefined',
        // The preview sizes the area and the input overlays it during editing.
        '[style.display]': 'rootContext.autoResize() ? "inline-grid" : undefined',
        '[style.position]': 'rootContext.autoResize() ? "relative" : undefined'
    }
})
export class RdxEditableArea {
    protected readonly rootContext = injectEditableRootContext();
}
