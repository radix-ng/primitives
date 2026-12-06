import { NgTemplateOutlet } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { CalendarDate, Time } from '@internationalized/date';
import type { Direction, SegmentPart } from '@radix-ng/primitives/core';
import { RdxDateFieldInputDirective, RdxDateFieldRootDirective } from '@radix-ng/primitives/date-field';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';
import { SegmentedFieldPartFixture } from './segmented-field-part.fixture';

@Component({
    selector: 'test-segmented-fields',
    imports: [
        NgTemplateOutlet,
        RdxDateFieldInputDirective,
        RdxDateFieldRootDirective,
        RdxTimeFieldInputDirective,
        RdxTimeFieldRootDirective,
        SegmentedFieldPartFixture
    ],
    template: `
        <div class="grid gap-3">
            <div class="flex flex-wrap gap-2">
                <button (click)="reversed.set(true)" type="button">Reverse order</button>
                <button (click)="removed.set(true)" type="button">Remove middle segment</button>
                <button (click)="direction.set('rtl')" type="button">Set RTL</button>
                <button (click)="nested.set(true)" type="button">Nest secondary fields</button>
            </div>

            <ng-template #extraDate>
                <div [value]="date" data-testid="secondary-date" aria-label="Secondary date" rdxDateFieldRoot>
                    <test-segmented-field-part field="date" part="month" text="3" />
                    <test-segmented-field-part field="date" part="day" text="10" />
                </div>
            </ng-template>
            <div
                #dateRoot="rdxDateFieldRoot"
                [dir]="direction()"
                [value]="date"
                [attr.data-segment-count]="dateRoot.segmentElements().length"
                data-testid="date"
                aria-label="Date"
                locale="en-US"
                rdxDateFieldRoot
            >
                <div class="inline-flex" data-testid="date-segments">
                    @for (segment of ordered(dateRoot.segmentContents(), 'day'); track segment.key) {
                        <test-segmented-field-part
                            [part]="segment.part"
                            [text]="segment.value"
                            [projected]="projected()"
                            field="date"
                        >
                            @if (projected()) {
                                <span [part]="segment.part" rdxDateFieldInput>{{ segment.value }}</span>
                            }
                        </test-segmented-field-part>
                    }
                </div>
                @if (nested()) {
                    <ng-container [ngTemplateOutlet]="extraDate" />
                }
            </div>
            @if (!nested()) {
                <ng-container [ngTemplateOutlet]="extraDate" />
            }

            <ng-template #extraTime>
                <div [value]="time" data-testid="secondary-time" aria-label="Secondary time" rdxTimeFieldRoot>
                    <test-segmented-field-part field="time" part="hour" text="16" />
                    <test-segmented-field-part field="time" part="minute" text="20" />
                </div>
            </ng-template>
            <div
                #timeRoot="rdxTimeFieldRoot"
                [hourCycle]="24"
                [dir]="direction()"
                [value]="time"
                [attr.data-segment-count]="timeRoot.segmentElements().length"
                data-testid="time"
                aria-label="Time"
                locale="en-GB"
                granularity="second"
                rdxTimeFieldRoot
            >
                <div class="inline-flex" data-testid="time-segments">
                    @for (segment of ordered(timeRoot.segmentContents(), 'minute'); track segment.key) {
                        <test-segmented-field-part
                            [part]="segment.part"
                            [text]="segment.value"
                            [projected]="projected()"
                            field="time"
                        >
                            @if (projected()) {
                                <span [part]="segment.part" rdxTimeFieldInput>{{ segment.value }}</span>
                            }
                        </test-segmented-field-part>
                    }
                </div>
                @if (nested()) {
                    <ng-container [ngTemplateOutlet]="extraTime" />
                }
            </div>
            @if (!nested()) {
                <ng-container [ngTemplateOutlet]="extraTime" />
            }
        </div>
    `
})
export class SegmentedFieldsFixture {
    readonly projected = input(false);

    protected readonly date = new CalendarDate(2025, 3, 10);
    protected readonly time = new Time(16, 20, 45);
    protected readonly reversed = signal(false);
    protected readonly removed = signal(false);
    protected readonly direction = signal<Direction>('ltr');
    protected readonly nested = signal(false);

    protected ordered(segments: readonly { part: SegmentPart; value: string }[], middle: SegmentPart) {
        const entries = segments.map((segment, index) => ({
            ...segment,
            key: segment.part === 'literal' ? `literal-${index}` : segment.part
        }));
        const visible = this.removed() ? entries.filter(({ part }) => part !== middle) : entries;
        return this.reversed() ? visible.reverse() : visible;
    }
}
