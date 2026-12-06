# Time Field — Hour cycle

> One example from the [Time Field](../components/time-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

`hourCycle` forces a 12-hour (with a day-period segment) or 24-hour clock regardless of the locale default.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectId } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-hour-cycle-example',
    imports: [RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col gap-4">
            <div class="flex flex-col items-start gap-1">
                <span class="demo-label" [id]="labelId + '12'">12-hour</span>
                <div
                    class="demo-segmented-field h-8 max-w-full px-2"
                    #h12="rdxTimeFieldRoot"
                    [hourCycle]="12"
                    [attr.aria-labelledby]="labelId + '12'"
                    rdxTimeFieldRoot
                >
                    @for (item of h12.segmentContents(); track $index) {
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

            <div class="flex flex-col items-start gap-1">
                <span class="demo-label" [id]="labelId + '24'">24-hour</span>
                <div
                    class="demo-segmented-field h-8 max-w-full px-2"
                    #h24="rdxTimeFieldRoot"
                    [hourCycle]="24"
                    [attr.aria-labelledby]="labelId + '24'"
                    rdxTimeFieldRoot
                >
                    @for (item of h24.segmentContents(); track $index) {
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
        </div>
    `
})
export class TimeFieldHourCycleExample {
    protected readonly labelId = injectId('time-field-hour-cycle-label-');
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
