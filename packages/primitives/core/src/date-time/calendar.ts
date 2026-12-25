/*
 * Implementation ported from from from https://github.com/melt-ui/melt-ui/blob/develop/src/lib/builders/calendar/create.ts
 */

import {
    DateValue,
    endOfMonth,
    getDayOfWeek,
    GregorianCalendar,
    startOfMonth,
    toCalendar
} from '@internationalized/date';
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

const gregorianCalendar = new GregorianCalendar();

// CLDR weekData uses four days for these territories and one day by default.
// https://github.com/unicode-org/cldr/blob/main/common/supplemental/supplementalData.xml
const fourDayWeekRegions = new Set(
    'AD AN AT AX BE BG CH CZ DE DK EE ES FI FJ FO FR GB GF GG GI GP GR HU IE IM IS IT JE LI LT LU MC MQ NL NO PL PT RE RU SE SJ SK SM VA'.split(
        ' '
    )
);

function getMinimumDaysInFirstWeek(locale: string): number {
    const localeInfo = new Intl.Locale(locale);
    if (localeInfo.calendar === 'iso8601') return 4;
    return fourDayWeekRegions.has(localeInfo.maximize().region ?? '') ? 4 : 1;
}

function getUtcDayNumber(year: number, month: number, day: number): number {
    // setUTCFullYear also accepts years below 100 and above CalendarDate's limit of 9999.
    return new Date(0).setUTCFullYear(year, month - 1, day) / 86_400_000;
}

function getFirstWeekStart(year: number, referenceWeekStart: number, minimumDays: number): number {
    const januaryFirst = getUtcDayNumber(year, 1, 1);
    const weekday = (((januaryFirst - referenceWeekStart) % 7) + 7) % 7;
    const weekStart = januaryFirst - weekday;
    return 7 - weekday < minimumDays ? weekStart + 7 : weekStart;
}

/**
 * Returns the locale-specific week number within the Gregorian week-numbering year.
 */
export function getWeekNumber(date: DateValue, locale: string = 'en-US', firstDayOfWeek?: DayOfWeek): number {
    const gregorianDate = toCalendar(date, gregorianCalendar);
    const year = gregorianDate.era === 'BC' ? 1 - gregorianDate.year : gregorianDate.year;
    const day = getUtcDayNumber(year, gregorianDate.month, gregorianDate.day);
    const weekStart = day - getDayOfWeek(date, locale, firstDayOfWeek);
    const minimumDays = getMinimumDaysInFirstWeek(locale);

    if (weekStart >= getFirstWeekStart(year + 1, weekStart, minimumDays)) return 1;

    const currentYearStart = getFirstWeekStart(year, weekStart, minimumDays);
    const weekYearStart =
        weekStart < currentYearStart ? getFirstWeekStart(year - 1, weekStart, minimumDays) : currentYearStart;
    return (weekStart - weekYearStart) / 7 + 1;
}
