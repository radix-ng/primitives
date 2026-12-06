# Calendar — Calendar with Locale and Calendar System Selection

> One example from the [Calendar](../components/calendar.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Choose a locale and a calendar system with Select. Changing the locale also updates the available calendar systems.

```typescript
import { ChangeDetectionStrategy, Component, computed, linkedSignal, signal } from '@angular/core';
import { CalendarIdentifier, createCalendar, getLocalTimeZone, toCalendar, today } from '@internationalized/date';
import { LucideCheck, LucideChevronDown, LucideChevronLeft, LucideChevronRight } from '@lucide/angular';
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
    RdxCalendarRootDirective,
    RdxCalendarValue
} from '@radix-ng/primitives/calendar';
import {
    RdxSelectItem,
    RdxSelectItemIndicator,
    RdxSelectItemText,
    RdxSelectLabel,
    RdxSelectList,
    RdxSelectPopup,
    RdxSelectPortal,
    RdxSelectPositioner,
    RdxSelectRoot,
    RdxSelectTrigger,
    RdxSelectValue
} from '@radix-ng/primitives/select';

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
        RdxSelectRoot,
        RdxSelectLabel,
        RdxSelectTrigger,
        RdxSelectValue,
        RdxSelectPortal,
        RdxSelectPositioner,
        RdxSelectPopup,
        RdxSelectList,
        RdxSelectItem,
        RdxSelectItemText,
        RdxSelectItemIndicator,
        LucideCheck,
        LucideChevronDown,
        LucideChevronLeft,
        LucideChevronRight
    ],
    template: `
        <div class="flex w-72 max-w-full flex-col gap-3">
            @for (field of selectFields(); track field.label) {
                <div
                    class="grid gap-1"
                    [items]="field.items"
                    [multiple]="false"
                    [value]="field.value"
                    (valueChange)="field.update($event)"
                    rdxSelectRoot
                >
                    <label class="demo-label" rdxSelectLabel>{{ field.label }}</label>
                    <button
                        class="demo-button demo-button-outline data-popup-open:bg-muted h-8 w-full justify-between gap-3 ps-2 pe-1 leading-none"
                        type="button"
                        rdxSelectTrigger
                    >
                        <span class="truncate" #selected="rdxSelectedValue" rdxSelectValue>
                            {{ selected.slotText() }}
                        </span>
                        <svg class="size-4 shrink-0" lucideChevronDown size="16" aria-hidden="true" />
                    </button>
                    <div class="z-100" *rdxSelectPortal [sideOffset]="5" rdxSelectPositioner>
                        <div
                            class="demo-popup demo-popup-motion w-(--anchor-width) max-w-(--available-width) outline-none"
                            rdxSelectPopup
                        >
                            <div
                                class="relative max-h-(--available-height) scroll-py-6 overflow-y-auto overscroll-contain py-1"
                                rdxSelectList
                            >
                                @for (option of field.items; track option.value) {
                                    <div
                                        class="demo-option relative flex items-center gap-2 py-1.5 ps-8 pe-4"
                                        [value]="option.value"
                                        rdxSelectItem
                                    >
                                        <span
                                            class="absolute start-2 inline-flex w-4 items-center justify-center"
                                            rdxSelectItemIndicator
                                        >
                                            <svg class="size-4 shrink-0" lucideCheck size="16" aria-hidden="true" />
                                        </span>
                                        <span rdxSelectItemText>{{ option.label }}</span>
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            }

            <div
                class="demo-surface w-72 max-w-full rounded-none p-3 shadow-none"
                #root="rdxCalendarRoot"
                [(value)]="value"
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
        { value: 'gregory', label: 'Gregorian' },
        { value: 'japanese', label: 'Japanese' },
        { value: 'buddhist', label: 'Buddhist' },
        { value: 'roc', label: 'Taiwan' },
        { value: 'persian', label: 'Persian' },
        { value: 'indian', label: 'Indian' },
        { value: 'islamic-umalqura', label: 'Islamic (Umm al-Qura)' },
        { value: 'islamic-civil', label: 'Islamic Civil' },
        { value: 'islamic-tbla', label: 'Islamic Tabular' },
        { value: 'hebrew', label: 'Hebrew' },
        { value: 'coptic', label: 'Coptic' },
        { value: 'ethiopic', label: 'Ethiopic' },
        { value: 'ethioaa', label: 'Ethiopic (Amete Alem)' }
    ] satisfies { value: CalendarIdentifier; label: string }[];

    readonly locale = signal(this.preferences[0].locale);
    readonly calendar = signal<CalendarIdentifier>('gregory');
    readonly value = linkedSignal<RdxCalendarValue>(() =>
        toCalendar(today(getLocalTimeZone()), createCalendar(this.calendar()))
    );

    private readonly locales = this.preferences.map(({ label, locale }) => ({ label, value: locale }));
    private readonly preferredCalendars = computed(() => {
        const ordering = this.preferences.find((option) => option.locale === this.locale())?.ordering ?? 'gregory';
        return ordering
            .split(' ')
            .map((value) => this.calendars.find((option) => option.value === value))
            .filter((option) => option !== undefined);
    });

    private readonly updateLocale = (value: string | null | undefined) => {
        if (value == null || value === this.locale()) return;
        this.locale.set(value);
        this.calendar.set(this.preferredCalendars()[0]?.value ?? 'gregory');
    };

    private readonly updateCalendar = (value: string | null | undefined) => {
        const option = this.preferredCalendars().find((calendar) => calendar.value === value);
        if (option) this.calendar.set(option.value);
    };

    protected readonly selectFields = computed(() => [
        { label: 'Locale', items: this.locales, value: this.locale(), update: this.updateLocale },
        { label: 'Calendar', items: this.preferredCalendars(), value: this.calendar(), update: this.updateCalendar }
    ]);
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@internationalized/date`, `@lucide/angular` when an example imports them.
