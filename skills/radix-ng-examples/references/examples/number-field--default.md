# Number Field — Default

> One example from the [Number Field](../components/number-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

A field with stepper buttons and a `min` of `0`. Drag the label to adjust the amount.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    LucideDynamicIcon,
    LucideMinus as Minus,
    LucideMoveHorizontal as Move,
    LucidePlus as Plus
} from '@lucide/angular';
import { injectId } from '@radix-ng/primitives/core';
import {
    RdxNumberFieldDecrement,
    RdxNumberFieldGroup,
    RdxNumberFieldIncrement,
    RdxNumberFieldInput,
    RdxNumberFieldRoot,
    RdxNumberFieldScrubArea,
    RdxNumberFieldScrubAreaCursor
} from '@radix-ng/primitives/number-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'number-field-default-example',
    imports: [
        LucideDynamicIcon,
        RdxNumberFieldRoot,
        RdxNumberFieldGroup,
        RdxNumberFieldInput,
        RdxNumberFieldIncrement,
        RdxNumberFieldDecrement,
        RdxNumberFieldScrubArea,
        RdxNumberFieldScrubAreaCursor
    ],
    template: `
        <div class="flex flex-col items-start gap-1" [id]="inputId" [defaultValue]="100" [min]="0" rdxNumberFieldRoot>
            <span class="cursor-ew-resize select-none" rdxNumberFieldScrubArea>
                <label class="demo-label cursor-ew-resize" [attr.for]="inputId">Amount</label>
                <span class="demo-number-field-scrub-cursor" rdxNumberFieldScrubAreaCursor>
                    <svg class="block" [lucideIcon]="Move" size="24" aria-hidden="true" />
                </span>
            </span>
            <div class="flex h-8" rdxNumberFieldGroup>
                <button class="demo-number-field-stepper h-full w-8 border-e-0" rdxNumberFieldDecrement>
                    <svg class="block" [lucideIcon]="Minus" size="16" aria-hidden="true" />
                </button>
                <input
                    class="demo-input h-full w-[7ch] px-2 text-start font-normal tabular-nums focus:z-1"
                    rdxNumberFieldInput
                />
                <button class="demo-number-field-stepper h-full w-8 border-s-0" rdxNumberFieldIncrement>
                    <svg class="block" [lucideIcon]="Plus" size="16" aria-hidden="true" />
                </button>
            </div>
        </div>
    `
})
export class NumberFieldDefaultExample {
    protected readonly inputId = injectId('number-field-');
    protected readonly Minus = Minus;
    protected readonly Plus = Plus;
    protected readonly Move = Move;
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` for the example icons. The shared [styling setup](../guides/styling.md#copy-an-example-into-your-app) includes the Number Field stepper recipe.
