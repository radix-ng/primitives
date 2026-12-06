# Date Field — Signal Forms

> One example from the [Date Field](../components/date-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Bind `[formField]` directly to the root. Segment edits update the date model, and Reset restores its
initial value. No extra input is needed for Signal Forms.

```typescript
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DateValue } from '@internationalized/date';
import { injectId } from '@radix-ng/primitives/core';
import { RdxDateFieldInputDirective, RdxDateFieldRootDirective } from '@radix-ng/primitives/date-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'date-field-signal-forms-example',
    imports: [FormField, RdxDateFieldRootDirective, RdxDateFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-3">
            <span class="demo-label" [id]="labelId">Appointment date</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxDateFieldRoot"
                [formField]="dateForm.date"
                [attr.aria-labelledby]="labelId"
                locale="en-US"
                rdxDateFieldRoot
            >
                @for (item of root.segmentContents(); track $index) {
                    @if (item.part === 'literal') {
                        <span
                            class="text-muted-foreground shrink-0 whitespace-pre"
                            [part]="item.part"
                            [textContent]="item.value"
                            rdxDateFieldInput
                        ></span>
                    } @else {
                        <span class="demo-field-segment min-w-[3ch] px-1" [part]="item.part" rdxDateFieldInput>
                            {{ item.value }}
                        </span>
                    }
                }
            </div>
            <output class="text-muted-foreground text-sm">
                <span class="sr-only">Selected date:</span>
                {{ model().date?.toString() ?? 'No date selected' }}
            </output>
            <button
                class="demo-button demo-button-outline h-8 px-3"
                (click)="dateForm().reset({ date: null })"
                type="button"
            >
                Reset
            </button>
        </div>
    `
})
export class DateFieldSignalFormsExample {
    protected readonly labelId = injectId('date-field-signal-forms-label-');
    readonly model = signal<{ date: DateValue | null }>({ date: null });
    readonly dateForm = form(this.model);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
