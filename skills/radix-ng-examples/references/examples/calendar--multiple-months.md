# Calendar — Multiple months

> One example from the [Calendar](../components/calendar.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Set `numberOfMonths` to render several months at once. Arrow-key navigation flows across the page
boundary between months, and (without `pagedNavigation`) the prev/next buttons shift the view by one month.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CalendarDate, DateValue } from '@internationalized/date';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
import {
    RdxCalendarCellDirective,
    RdxCalendarCellTriggerDirective,
    RdxCalendarGridBodyDirective,
    RdxCalendarGridDirective,
    RdxCalendarGridHeadDirective,
    RdxCalendarHeadCellDirective,
    RdxCalendarHeaderDirective,
    RdxCalendarHeadingDirective,
    RdxCalendarNextDirective,
    RdxCalendarPrevDirective,
    RdxCalendarRootDirective
} from '@radix-ng/primitives/calendar';

@Component({
    host: { class: 'min-w-0 max-w-full' },
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-calendar-number-of-months',
    imports: [
        RdxCalendarRootDirective,
        RdxCalendarHeaderDirective,
        RdxCalendarGridDirective,
        RdxCalendarGridHeadDirective,
        RdxCalendarGridBodyDirective,
        RdxCalendarCellTriggerDirective,
        RdxCalendarCellDirective,
        RdxCalendarHeadCellDirective,
        RdxCalendarHeadingDirective,
        RdxCalendarNextDirective,
        RdxCalendarPrevDirective,
        LucideChevronLeft,
        LucideChevronRight
    ],
    template: `
        <div
            class="demo-surface w-[35rem] max-w-full rounded-none p-3 shadow-none"
            #root="rdxCalendarRoot"
            [defaultValue]="date"
            [numberOfMonths]="2"
            rdxCalendarRoot
            fixedWeeks
        >
            <div class="flex items-center justify-between gap-2 text-center" rdxCalendarHeader>
                <button class="demo-button demo-button-outline size-8" type="button" rdxCalendarPrev>
                    <svg class="rtl:rotate-180" lucideChevronLeft size="16" aria-hidden="true" />
                </button>
                <div class="demo-label" #head="rdxCalendarHeading" rdxCalendarHeading>{{ head.headingValue() }}</div>
                <button class="demo-button demo-button-outline size-8" type="button" rdxCalendarNext>
                    <svg class="rtl:rotate-180" lucideChevronRight size="16" aria-hidden="true" />
                </button>
            </div>

            <div
                class="mt-3 grid max-h-96 grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-4 overflow-auto"
            >
                @for (month of root.months(); track $index) {
                    <table class="w-full border-collapse select-none" rdxCalendarGrid>
                        <thead rdxCalendarGridHead>
                            <tr class="grid w-full grid-cols-7">
                                @for (day of root.weekDays(); track $index) {
                                    <th class="demo-calendar-head-cell" rdxCalendarHeadCell>{{ day }}</th>
                                }
                            </tr>
                        </thead>
                        <tbody class="grid" rdxCalendarGridBody>
                            @for (weekDates of month.weeks; track $index) {
                                <tr class="grid grid-cols-7">
                                    @for (weekDate of weekDates; track $index) {
                                        <td class="text-center" [date]="weekDate" rdxCalendarCell>
                                            <button
                                                class="demo-calendar-day mx-auto grid h-8 w-full max-w-8 place-items-center"
                                                #cell="rdxCalendarCellTrigger"
                                                [day]="weekDate"
                                                [month]="month.value"
                                                rdxCalendarCellTrigger
                                            >
                                                {{ cell.dayValue() }}
                                            </button>
                                        </td>
                                    }
                                </tr>
                            }
                        </tbody>
                    </table>
                }
            </div>
        </div>
    `
})
export class CalendarNumberOfMonths {
    date: DateValue = new CalendarDate(2024, 10, 3);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@internationalized/date`, `@lucide/angular` when an example imports them.
