# Editable — Double-click to edit

> One example from the [Editable](../components/editable.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Use `activationMode="dblclick"` to edit by double-clicking the preview. From the keyboard,
focus the preview and press `Enter` or `Space`.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxEditableArea,
    RdxEditableCancelTrigger,
    RdxEditableInput,
    RdxEditablePreview,
    RdxEditableRoot,
    RdxEditableSubmitTrigger
} from '@radix-ng/primitives/editable';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'editable-double-click-example',
    imports: [
        RdxEditableRoot,
        RdxEditableArea,
        RdxEditablePreview,
        RdxEditableInput,
        RdxEditableSubmitTrigger,
        RdxEditableCancelTrigger
    ],
    template: `
        <div
            class="flex w-64 max-w-full flex-col gap-3"
            rdxEditableRoot
            defaultValue="Double-click to edit"
            placeholder="Enter text…"
            activationMode="dblclick"
            submitMode="both"
        >
            <div rdxEditableArea>
                <span
                    class="demo-input demo-editable-preview block h-8 w-full truncate px-2 leading-[30px]"
                    #preview="rdxEditablePreview"
                    rdxEditablePreview
                >
                    {{ preview.text() }}
                </span>
                <input class="demo-input h-8 w-full px-2" rdxEditableInput aria-label="Inline value" />
            </div>

            <div class="flex h-8 gap-2">
                <button class="demo-button demo-button-primary h-8 px-3" rdxEditableSubmitTrigger>Save</button>
                <button class="demo-button demo-button-outline h-8 px-3" rdxEditableCancelTrigger>Cancel</button>
            </div>
        </div>
    `
})
export class EditableDoubleClickExample {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
