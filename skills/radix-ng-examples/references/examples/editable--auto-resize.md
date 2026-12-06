# Editable — Auto-resize

> One example from the [Editable](../components/editable.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

With `autoResize`, the input overlays the preview. Render `preview.text()` so the preview
sizes the field from the draft while editing, and from the committed text after closing.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxEditableArea, RdxEditableInput, RdxEditablePreview, RdxEditableRoot } from '@radix-ng/primitives/editable';

@Component({
    host: { class: 'min-w-0 max-w-full' },
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'editable-auto-resize-example',
    imports: [RdxEditableRoot, RdxEditableArea, RdxEditablePreview, RdxEditableInput],
    template: `
        <div rdxEditableRoot defaultValue="Type to grow" placeholder="Enter text…" autoResize submitMode="both">
            <div class="max-w-full min-w-20" rdxEditableArea>
                <span
                    class="demo-input demo-editable-preview h-8 truncate px-2 leading-[30px]"
                    #preview="rdxEditablePreview"
                    rdxEditablePreview
                >
                    {{ preview.text() }}
                </span>
                <input class="demo-input h-8 px-2" rdxEditableInput aria-label="Inline value" />
            </div>
        </div>
    `
})
export class EditableAutoResizeExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
