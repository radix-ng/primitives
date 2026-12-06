# Time Field — Readonly

> One example from the [Time Field](../components/time-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

A readonly field can be focused and navigated but not edited.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Time } from '@internationalized/date';
import { injectId } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-readonly-example',
    imports: [RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-1">
            <span class="demo-label" [id]="labelId">Time</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxTimeFieldRoot"
                [value]="value"
                [attr.aria-labelledby]="labelId"
                granularity="second"
                readonly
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
        </div>
    `
})
export class TimeFieldReadonlyExample {
    protected readonly labelId = injectId('time-field-readonly-label-');
    protected readonly value = new Time(9, 15, 0);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
