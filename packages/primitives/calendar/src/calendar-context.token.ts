import { Signal } from '@angular/core';
import { DateValue } from '@internationalized/date';
import { createContext, DateMatcher } from '@radix-ng/primitives/core';

export type CalendarPage = (placeholder: DateValue) => DateValue;

export interface CalendarCellRegistration {
    element: HTMLElement;
    date: Signal<DateValue>;
    outsideView: Signal<boolean>;
}

export interface CalendarRootContext {
    headingValue: Signal<string>;
    fullCalendarLabel: Signal<string>;
    dir: Signal<'ltr' | 'rtl'>;
    readonly: Signal<boolean>;
    disabled: Signal<boolean>;
    multiple: Signal<boolean>;
    focusedDate: Signal<DateValue | null>;
    isDateSelected: DateMatcher;
    dateDisabled: DateMatcher;
    dateUnavailable: DateMatcher;
    isOutsideVisibleView: DateMatcher;
    formatDay: (date: DateValue) => string;
    formatDate: (date: DateValue) => string;
    selectDate(date: DateValue, event: MouseEvent): void;
    moveFocus(date: DateValue, step: number, event: KeyboardEvent): void;
    setActiveDay(date: DateValue): void;
    registerCell(cell: CalendarCellRegistration): () => void;
    getPage(direction: -1 | 1, override?: CalendarPage): DateValue | undefined;
    requestPage(
        placeholder: DateValue,
        event: Event,
        reason: 'previous-page' | 'next-page' | 'keyboard-navigation'
    ): boolean;
}

export const [injectCalendarRootContext, provideCalendarRootContext] = createContext<CalendarRootContext>(
    'CalendarRootContext',
    'components/calendar'
);
