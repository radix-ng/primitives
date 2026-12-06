# Calendar — Calendar with Locale and Calendar System Selection

> One example from the [Calendar](../components/calendar.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

This example showcases some of the available locales and how the calendar systems are displayed.

```typescript
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CalendarIdentifier, createCalendar, getLocalTimeZone, toCalendar, today } from '@internationalized/date';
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
    selector: 'app-calendar-with-locale',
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
        <div class="flex w-72 max-w-full flex-col gap-3">
            <label class="text-foreground flex flex-col gap-1 text-sm font-medium">
                Locale
                <select class="demo-input h-8 w-full px-2" [value]="locale()" (change)="updateLocale($event)">
                    @for (option of preferences; track option.locale) {
                        <option [value]="option.locale">{{ option.label }}</option>
                    }
                </select>
            </label>

            <label class="text-foreground flex flex-col gap-1 text-sm font-medium">
                Calendar
                <select class="demo-input h-8 w-full px-2" [value]="calendar()" (change)="updateCalendar($event)">
                    @for (option of preferredCalendars(); track option!.key) {
                        <option [value]="option!.key">{{ option!.name }}</option>
                    }
                </select>
            </label>

            <div
                class="demo-surface w-72 max-w-full rounded-none p-3 shadow-none"
                #root="rdxCalendarRoot"
                [value]="value()"
                [locale]="locale()"
                rdxCalendarRoot
                fixedWeeks
            >
                <div class="flex items-center justify-between gap-2 text-center" rdxCalendarHeader>
                    <button class="demo-button demo-button-outline size-8" type="button" rdxCalendarPrev>
                        <svg class="rtl:rotate-180" lucideChevronLeft size="16" aria-hidden="true" />
                    </button>
                    <div class="demo-label" #head="rdxCalendarHeading" rdxCalendarHeading>
                        {{ head.headingValue() }}
                    </div>
                    <button class="demo-button demo-button-outline size-8" type="button" rdxCalendarNext>
                        <svg class="rtl:rotate-180" lucideChevronRight size="16" aria-hidden="true" />
                    </button>
                </div>

                <table class="mt-3 w-full border-collapse select-none" rdxCalendarGrid>
                    @for (month of root.months(); track $index) {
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
                                            <div
                                                class="demo-calendar-day mx-auto grid h-8 w-full max-w-8 place-items-center"
                                                #cell="rdxCalendarCellTrigger"
                                                [day]="weekDate"
                                                [month]="month.value"
                                                rdxCalendarCellTrigger
                                            >
                                                {{ cell.dayValue() }}
                                            </div>
                                        </td>
                                    }
                                </tr>
                            }
                        </tbody>
                    }
                </table>
            </div>
        </div>
    `
})
export class CalendarWithLocale {
    readonly preferences = [
        { locale: 'en-US', label: 'Default', ordering: 'gregory' },
        {
            label: 'Arabic (Algeria)',
            locale: 'ar-DZ',
            territories: 'DJ DZ EH ER IQ JO KM LB LY MA MR OM PS SD SY TD TN YE',
            ordering: 'gregory islamic islamic-civil islamic-tbla'
        },
        {
            label: 'Arabic (United Arab Emirates)',
            locale: 'ar-AE',
            territories: 'AE BH KW QA',
            ordering: 'gregory islamic-umalqura islamic islamic-civil islamic-tbla'
        },
        {
            label: 'Arabic (Egypt)',
            locale: 'AR-EG',
            territories: 'EG',
            ordering: 'gregory coptic islamic islamic-civil islamic-tbla'
        },
        {
            label: 'Arabic (Saudi Arabia)',
            locale: 'ar-SA',
            territories: 'SA',
            ordering: 'islamic-umalqura gregory islamic islamic-rgsa'
        },
        {
            label: 'Farsi (Iran)',
            locale: 'fa-IR',
            territories: 'IR',
            ordering: 'persian gregory islamic islamic-civil islamic-tbla'
        },
        {
            label: 'Farsi (Afghanistan)',
            locale: 'fa-AF',
            territories: 'AF IR',
            ordering: 'persian gregory islamic islamic-civil islamic-tbla'
        },
        { label: 'Amharic (Ethiopia)', locale: 'am-ET', territories: 'ET', ordering: 'gregory ethiopic ethioaa' },
        {
            label: 'Hebrew (Israel)',
            locale: 'he-IL',
            territories: 'IL',
            ordering: 'gregory hebrew islamic islamic-civil islamic-tbla'
        },
        { label: 'Hindi (India)', locale: 'hi-IN', territories: 'IN', ordering: 'gregory indian' },
        { label: 'Japanese (Japan)', locale: 'ja-JP', territories: 'JP', ordering: 'gregory japanese' },
        { label: 'Thai (Thailand)', locale: 'th-TH', territories: 'TH', ordering: 'buddhist gregory' },
        { label: 'Chinese (Taiwan)', locale: 'zh-TW', territories: 'TW', ordering: 'gregory roc chinese' }
    ];

    readonly calendars = [
        { key: 'gregory', name: 'Gregorian' },
        { key: 'japanese', name: 'Japanese' },
        { key: 'buddhist', name: 'Buddhist' },
        { key: 'roc', name: 'Taiwan' },
        { key: 'persian', name: 'Persian' },
        { key: 'indian', name: 'Indian' },
        { key: 'islamic-umalqura', name: 'Islamic (Umm al-Qura)' },
        { key: 'islamic-civil', name: 'Islamic Civil' },
        { key: 'islamic-tbla', name: 'Islamic Tabular' },
        { key: 'hebrew', name: 'Hebrew' },
        { key: 'coptic', name: 'Coptic' },
        { key: 'ethiopic', name: 'Ethiopic' },
        { key: 'ethioaa', name: 'Ethiopic (Amete Alem)' }
    ];

    readonly locale = signal(this.preferences[0].locale);
    readonly calendar = signal(this.calendars[0].key);

    readonly pref = computed(() => this.preferences.find((p) => p.locale === this.locale()));

    readonly preferredCalendars = computed(() => {
        const currentPref = this.pref();
        return currentPref
            ? currentPref.ordering
                  .split(' ')
                  .map((p) => this.calendars.find((c) => c.key === p))
                  .filter(Boolean)
            : [this.calendars[0]];
    });

    readonly value = computed(() =>
        toCalendar(today(getLocalTimeZone()), createCalendar(this.calendar() as CalendarIdentifier))
    );

    updateLocale(event: Event) {
        const newLocale = (event.target as HTMLSelectElement).value;

        this.locale.set(newLocale);
        this.calendar.set(this.pref()!.ordering.split(' ')[0]);
    }

    updateCalendar(event: Event) {
        this.calendar.set((event.target as HTMLSelectElement).value);
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@internationalized/date`, `@lucide/angular` when an example imports them.
