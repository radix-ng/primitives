# Time Field — Validation

> One example from the [Time Field](../components/time-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

`minValue` / `maxValue` mark out-of-range values with `data-invalid` on the root and each segment.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Time } from '@internationalized/date';
import { injectId } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-validation-example',
    imports: [RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-1">
            <span class="demo-label" [id]="labelId">Office hours (09:00–17:00)</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxTimeFieldRoot"
                [value]="value"
                [minValue]="minValue"
                [maxValue]="maxValue"
                [attr.aria-labelledby]="labelId"
                [attr.aria-describedby]="root.isInvalid() ? errorId : null"
                rdxTimeFieldRoot
            >
                @for (item of root.segmentContents(); track $index) {
                    @if (item.part === 'literal') {
                        <span
                            class="text-muted-foreground shrink-0 whitespace-pre"
                            [part]="item.part"
                            [textContent]="item.value"
                            rdxTimeFieldInput
                        ></span>
                    } @else {
                        <div class="demo-field-segment min-w-[3ch] px-1" [part]="item.part" rdxTimeFieldInput>
                            {{ item.value }}
                        </div>
                    }
                }
            </div>
            @if (root.isInvalid()) {
                <p class="text-destructive text-sm" [id]="errorId">Please pick a time between 09:00 and 17:00.</p>
            }
        </div>
    `
})
export class TimeFieldValidationExample {
    protected readonly labelId = injectId('time-field-validation-label-');
    protected readonly errorId = this.labelId + '-error';
    protected readonly value = new Time(18, 30);
    protected readonly minValue = new Time(9, 0);
    protected readonly maxValue = new Time(17, 0);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
