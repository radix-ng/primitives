import { CalendarDate } from '@internationalized/date';
import { describe, expect, it } from 'vitest';
import { getDaysBetween, getWeekNumber } from '../src/date-time/calendar';

describe('getDaysBetween', () => {
    it('returns the days strictly between start and end (both ends exclusive)', () => {
        const days = getDaysBetween(new CalendarDate(2024, 1, 1), new CalendarDate(2024, 1, 5));
        expect(days.map((d) => d.day)).toEqual([2, 3, 4]);
    });

    it('returns an empty array for adjacent or equal bounds', () => {
        expect(getDaysBetween(new CalendarDate(2024, 1, 1), new CalendarDate(2024, 1, 2))).toEqual([]);
        expect(getDaysBetween(new CalendarDate(2024, 1, 1), new CalendarDate(2024, 1, 1))).toEqual([]);
    });
});

describe('getWeekNumber (en-US, week starts Sunday)', () => {
    // 2024 starts on Monday, so its first week starts Sunday 2023-12-31.
    it('counts whole weeks within the year, incrementing exactly on the week boundary', () => {
        expect(getWeekNumber(new CalendarDate(2024, 1, 1))).toBe(1); // Monday, week 1
        expect(getWeekNumber(new CalendarDate(2024, 1, 6))).toBe(1); // Saturday, last day of week 1
        expect(getWeekNumber(new CalendarDate(2024, 1, 7))).toBe(2); // Sunday, start of week 2 (the off-by-one case)
        expect(getWeekNumber(new CalendarDate(2024, 1, 13))).toBe(2); // last day of week 2
        expect(getWeekNumber(new CalendarDate(2024, 1, 14))).toBe(3); // start of week 3
    });

    it('numbers the days of late December in the week of January 1 as week 1 of the next year', () => {
        expect(getWeekNumber(new CalendarDate(2024, 12, 28))).toBe(52); // Saturday, last day of week 52
        expect(getWeekNumber(new CalendarDate(2024, 12, 29))).toBe(1); // Sunday, the week of 2025-01-01
        expect(getWeekNumber(new CalendarDate(2024, 12, 31))).toBe(1);
        expect(getWeekNumber(new CalendarDate(2025, 1, 4))).toBe(1);
        expect(getWeekNumber(new CalendarDate(2025, 1, 5))).toBe(2);
    });

    it('keeps the last week of a year whose next year starts on the first day of the week', () => {
        // 2023-01-01 is a Sunday, so 2022-12-31 is still in the last week of 2022
        expect(getWeekNumber(new CalendarDate(2022, 12, 31))).toBe(53);
        expect(getWeekNumber(new CalendarDate(2023, 1, 1))).toBe(1);
    });

    it('counts weeks up to the end of CalendarDate’s last representable year', () => {
        expect(getWeekNumber(new CalendarDate(9999, 1, 3))).toBe(2);
        expect(getWeekNumber(new CalendarDate(9999, 12, 25))).toBe(52);
        expect(getWeekNumber(new CalendarDate(9999, 12, 26))).toBe(1);
    });
});

describe('getWeekNumber (en-GB, week starts Monday)', () => {
    it('numbers the days of late December in the week of January 1 as week 1 of the next year', () => {
        expect(getWeekNumber(new CalendarDate(2025, 12, 28), 'en-GB')).toBe(52); // Sunday
        expect(getWeekNumber(new CalendarDate(2025, 12, 29), 'en-GB')).toBe(1); // Monday, the week of 2026-01-01
        expect(getWeekNumber(new CalendarDate(2026, 1, 4), 'en-GB')).toBe(1);
        expect(getWeekNumber(new CalendarDate(2026, 1, 5), 'en-GB')).toBe(2);
    });

    it('keeps a week with only three days in January in the previous week-numbering year', () => {
        expect(getWeekNumber(new CalendarDate(2020, 12, 28), 'en-GB')).toBe(53);
        expect(getWeekNumber(new CalendarDate(2021, 1, 1), 'en-GB')).toBe(53);
        expect(getWeekNumber(new CalendarDate(2021, 1, 4), 'en-GB')).toBe(1);
    });
});
