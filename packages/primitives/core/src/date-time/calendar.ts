/*
 * Implementation ported from from from https://github.com/melt-ui/melt-ui/blob/develop/src/lib/builders/calendar/create.ts
 */

import { CalendarDate, DateValue, endOfMonth, getDayOfWeek, startOfMonth } from '@internationalized/date';
import { chunk } from '../chunk';
import { getDaysInMonth, getLastFirstDayOfWeek, getNextLastDayOfWeek } from './comparators';
import { Month } from './types';

type DayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export type CreateMonthProps = {
    /**
     * The date object representing the month's date (usually the first day of the month).
     */
    dateObj: DateValue;

    /**
     * The day of the week to start the calendar on (0 for Sunday, 1 for Monday, etc.).
     */
    weekStartsOn: number;

    /**
     * Whether to always render 6 weeks in the calendar, even if the month doesn't
     * span 6 weeks.
     */
    fixedWeeks: boolean;

    /**
     * The locale to use when creating the calendar month.
     */
    locale: string;
};

/**
 * Retrieves an array of date values representing the days between
 * the provided start and end dates.
 */
export function getDaysBetween(start: DateValue, end: DateValue) {
    const days: DateValue[] = [];
    let dCurrent = start.add({ days: 1 });
    const dEnd = end;
    while (dCurrent.compare(dEnd) < 0) {
        days.push(dCurrent);
        dCurrent = dCurrent.add({ days: 1 });
    }
    return days;
}

export function createMonth(props: CreateMonthProps): Month<DateValue> {
    const { dateObj, weekStartsOn, fixedWeeks, locale } = props;
    const daysInMonth = getDaysInMonth(dateObj);

    const datesArray = Array.from({ length: daysInMonth }, (_, i) => dateObj.set({ day: i + 1 }));

    const firstDayOfMonth = startOfMonth(dateObj);
    const lastDayOfMonth = endOfMonth(dateObj);

    const lastSunday = getLastFirstDayOfWeek(firstDayOfMonth, weekStartsOn, locale);
    const nextSaturday = getNextLastDayOfWeek(lastDayOfMonth, weekStartsOn, locale);

    const lastMonthDays = getDaysBetween(lastSunday.subtract({ days: 1 }), firstDayOfMonth);
    const nextMonthDays = getDaysBetween(lastDayOfMonth, nextSaturday.add({ days: 1 }));

    const totalDays = lastMonthDays.length + datesArray.length + nextMonthDays.length;

    if (fixedWeeks && totalDays < 42) {
        const extraDays = 42 - totalDays;

        let startFrom = nextMonthDays[nextMonthDays.length - 1];

        if (!startFrom) startFrom = endOfMonth(dateObj);

        const extraDaysArray = Array.from({ length: extraDays }, (_, i) => {
            const incr = i + 1;
            return startFrom.add({ days: incr });
        });
        nextMonthDays.push(...extraDaysArray);
    }

    const allDays = lastMonthDays.concat(datesArray, nextMonthDays);

    const weeks = chunk(allDays, 7);

    return {
        value: dateObj,
        dates: allDays,
        weeks: weeks
    };
}

type SetMonthProps = CreateMonthProps & {
    numberOfMonths: number | undefined;
    currentMonths?: Month<DateValue>[];
};

export function createMonths(props: SetMonthProps) {
    const { numberOfMonths, dateObj, ...monthProps } = props;

    const months: Month<DateValue>[] = [];

    if (!numberOfMonths || numberOfMonths === 1) {
        months.push(
            createMonth({
                ...monthProps,
                dateObj
            })
        );
        return months;
    }

    months.push(
        createMonth({
            ...monthProps,
            dateObj
        })
    );

    // Create all the months, starting with the current month
    for (let i = 1; i < numberOfMonths; i++) {
        const nextMonth = dateObj.add({ months: i });
        months.push(
            createMonth({
                ...monthProps,
                dateObj: nextMonth
            })
        );
    }

    return months;
}

/**
 * Returns the first day of the week that holds January 1 of the given year
 */
function getFirstWeekStart(year: number, locale: string, firstDayOfWeek?: DayOfWeek): CalendarDate {
    const firstDayOfYear = new CalendarDate(year, 1, 1);
    return firstDayOfYear.subtract({ days: getDayOfWeek(firstDayOfYear, locale, firstDayOfWeek) });
}

/**
 * Returns the locale-specific week number
 */
export function getWeekNumber(date: DateValue, locale: string = 'en-US', firstDayOfWeek?: DayOfWeek): number {
    const firstWeekStart = getFirstWeekStart(date.year, locale, firstDayOfWeek);

    // The week that holds January 1 of the next year is week 1 of that year, also for its days
    // in late December (in en-US, Sunday 2024-12-29 to Tuesday 2024-12-31 are in week 1 of 2025)
    if (date.compare(getFirstWeekStart(date.year + 1, locale, firstDayOfWeek)) >= 0) {
        return 1;
    }

    // If date is before the first week start It belongs to the last week of the previous year
    if (date.compare(firstWeekStart) < 0) {
        const prevYearDate = new CalendarDate(date.year - 1, 12, 31);
        return getWeekNumber(prevYearDate, locale, firstDayOfWeek);
    }

    // `getDaysBetween` is exclusive of both ends, so extend the end by a day to count the
    // full span from `firstWeekStart` through `date` (otherwise every 7-day boundary is
    // under-counted by one and the week number lags).
    const days = getDaysBetween(firstWeekStart, date.add({ days: 1 }));

    // Week number is days divided by 7 plus 1
    return Math.floor(days.length / 7) + 1;
}
