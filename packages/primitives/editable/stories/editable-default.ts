import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxEditableArea,
    RdxEditableCancelTrigger,
    RdxEditableEditTrigger,
    RdxEditableInput,
    RdxEditablePreview,
    RdxEditableRoot,
    RdxEditableSubmitTrigger
} from '@radix-ng/primitives/editable';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'editable-default-example',
    imports: [
        RdxEditableRoot,
        RdxEditableArea,
        RdxEditablePreview,
        RdxEditableInput,
        RdxEditableEditTrigger,
        RdxEditableSubmitTrigger,
        RdxEditableCancelTrigger
    ],
    template: `
        <div
            class="flex w-64 max-w-full flex-col gap-3"
            rdxEditableRoot
            defaultValue="Click to edit"
            placeholder="Enter text…"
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

            <div class="flex gap-2">
                <button class="demo-button demo-button-outline h-8 px-3" rdxEditableEditTrigger>Edit</button>
                <button class="demo-button demo-button-primary h-8 px-3" rdxEditableSubmitTrigger>Save</button>
                <button class="demo-button demo-button-outline h-8 px-3" rdxEditableCancelTrigger>Cancel</button>
            </div>
        </div>
    `
})
export class EditableDefaultExample {}
