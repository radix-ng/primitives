# Date Field — Invalid

> One example from the [Date Field](../components/date-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DateValue } from '@internationalized/date';
import { injectId } from '@radix-ng/primitives/core';
import { RdxDateFieldInputDirective, RdxDateFieldRootDirective } from '@radix-ng/primitives/date-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-date-field-invalid',
    imports: [RdxDateFieldRootDirective, RdxDateFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-1">
            <span class="demo-label" [id]="labelId">Appointment (unavailable on 19th)</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxDateFieldRoot"
                [attr.aria-labelledby]="labelId"
                [attr.aria-describedby]="root.isInvalid() ? errorId : null"
                [isDateUnavailable]="isDateUnavailable"
                granularity="day"
                rdxDateFieldRoot
            >
                @for (item of root.segmentContents(); track $index) {
                    @if (item.part === 'literal') {
                        <div
                            class="text-muted-foreground shrink-0 whitespace-pre"
                            [part]="item.part"
                            [textContent]="item.value"
                            rdxDateFieldInput
                        ></div>
                    } @else {
                        <div class="demo-field-segment min-w-[3ch] px-1" [part]="item.part" rdxDateFieldInput>
                            {{ item.value }}
                        </div>
                    }
                }
            </div>
            @if (root.isInvalid()) {
                <p class="text-destructive text-sm" [id]="errorId">Choose a different day.</p>
            }
        </div>
    `
})
export class DateFieldInvalid {
    protected readonly labelId = injectId('date-field-invalid-label-');
    protected readonly errorId = this.labelId + '-error';
    isDateUnavailable(date: DateValue): boolean {
        return date.day === 19;
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
