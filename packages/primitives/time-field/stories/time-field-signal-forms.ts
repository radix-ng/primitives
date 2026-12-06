import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { injectId, TimeValue } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-signal-forms-example',
    imports: [FormField, RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col items-start gap-3">
            <span class="demo-label" [id]="labelId">Appointment time</span>
            <div
                class="demo-segmented-field h-8 max-w-full px-2"
                #root="rdxTimeFieldRoot"
                [formField]="timeForm.time"
                [hourCycle]="24"
                [attr.aria-labelledby]="labelId"
                locale="en-US"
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
                        <span class="demo-field-segment min-w-[3ch] px-1" [part]="item.part" rdxTimeFieldInput>
                            {{ item.value }}
                        </span>
                    }
                }
            </div>
            <output class="text-muted-foreground text-sm">
                <span class="sr-only">Selected time:</span>
                {{ model().time?.toString() ?? 'No time selected' }}
            </output>
            <button
                class="demo-button demo-button-outline h-8 px-3"
                (click)="timeForm().reset({ time: null })"
                type="button"
            >
                Reset
            </button>
        </div>
    `
})
export class TimeFieldSignalFormsExample {
    protected readonly labelId = injectId('time-field-signal-forms-label-');
    readonly model = signal<{ time: TimeValue | null }>({ time: null });
    readonly timeForm = form(this.model);
}
