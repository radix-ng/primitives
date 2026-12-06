# Date Field — Default

> One example from the [Date Field](../components/date-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

The same component is used in the locale examples below with `locale` and `granularity` inputs.

```typescript
import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { DateValue } from '@internationalized/date';
import { Granularity, injectId } from '@radix-ng/primitives/core';
import { RdxDateFieldInputDirective, RdxDateFieldRootDirective } from '@radix-ng/primitives/date-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-date-field',
    imports: [RdxDateFieldRootDirective, RdxDateFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-1">
            <span class="demo-label" [id]="labelId">Date</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxDateFieldRoot"
                [(value)]="value"
                [locale]="locale()"
                [granularity]="granularity()"
                [attr.aria-labelledby]="labelId"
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
        </div>
    `
})
export class DateFieldComponent {
    protected readonly labelId = injectId('date-field-component-label-');
    /** Locale used to format and order the segments. */
    readonly locale = input<string>('en');

    /** How much of the date/time to render — `'day'` shows date only, `'second'` adds the time. */
    readonly granularity = input<Granularity>('day');

    readonly value = model<DateValue | null>(null);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
