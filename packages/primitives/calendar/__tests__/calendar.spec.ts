import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarDate, CalendarDateTime, DateValue, toZoned } from '@internationalized/date';
import { userEvent } from '@testing-library/user-event';
import { axe } from 'jest-axe';
import {
    RdxCalendarCellTriggerDirective,
    RdxCalendarNextDirective,
    RdxCalendarPlaceholderChangeEvent,
    RdxCalendarPrevDirective,
    RdxCalendarRootDirective,
    RdxCalendarValue,
    RdxCalendarValueChangeEvent
} from '../index';
import { CalendarDefault } from '../stories/calendar-default';

type SetupConfig = {
    modelValue?: DateValue;
};

@Component({
    imports: [
        RdxCalendarRootDirective,
        RdxCalendarNextDirective,
        RdxCalendarPrevDirective,
        RdxCalendarCellTriggerDirective
    ],
    template: `
        <div
            [value]="value()"
            [defaultValue]="defaultValue()"
            [placeholder]="placeholder()"
            [defaultPlaceholder]="defaultPlaceholder()"
            [maxValue]="maxValue()"
            [minValue]="minValue()"
            [multiple]="multiple()"
            [numberOfMonths]="numberOfMonths()"
            [propsNextPage]="nextPage()"
            [initialFocus]="initialFocus()"
            (onValueChange)="requestValue($event)"
            (valueChange)="valueChanges.push($event)"
            (onPlaceholderChange)="requestPage($event)"
            (placeholderChange)="placeholderChanges.push($event)"
            rdxCalendarRoot
        >
            <button rdxCalendarPrev>Previous</button>
            <button rdxCalendarNext>Next</button>
            @if (initialFocus()) {
                <button [day]="initialDay" [month]="initialDay" rdxCalendarCellTrigger>16</button>
            }
        </div>
    `
})
class CalendarStateExample {
    readonly root = viewChild.required(RdxCalendarRootDirective);
    readonly value = signal<RdxCalendarValue | undefined>(undefined);
    readonly defaultValue = signal<RdxCalendarValue>(null);
    readonly placeholder = signal<DateValue | undefined>(undefined);
    readonly defaultPlaceholder = signal<DateValue | undefined>(undefined);
    readonly maxValue = signal<DateValue | undefined>(undefined);
    readonly minValue = signal<DateValue | undefined>(undefined);
    readonly multiple = signal(false);
    readonly numberOfMonths = signal(1);
    readonly nextPage = signal<((date: DateValue) => DateValue) | undefined>(undefined);
    readonly initialFocus = signal(false);
    readonly initialDay = new CalendarDate(2024, 1, 16);
    readonly valueChanges: RdxCalendarValue[] = [];
    readonly placeholderChanges: DateValue[] = [];
    readonly valueRequests: RdxCalendarValueChangeEvent[] = [];
    readonly pageRequests: RdxCalendarPlaceholderChangeEvent[] = [];
    cancelSelection = false;
    cancelNavigation = false;

    requestValue(change: RdxCalendarValueChangeEvent): void {
        this.valueRequests.push(change);
        if (this.cancelSelection) change.eventDetails.cancel();
    }

    requestPage(change: RdxCalendarPlaceholderChangeEvent): void {
        this.pageRequests.push(change);
        if (this.cancelNavigation) change.eventDetails.cancel();
    }
}

describe('Calendar ownership', () => {
    const january = new CalendarDate(2024, 1, 15);
    const february = new CalendarDate(2024, 2, 1);
    const march = new CalendarDate(2024, 3, 10);
    let fixture: ComponentFixture<CalendarStateExample>;
    let example: CalendarStateExample;

    beforeEach(() => {
        fixture = TestBed.createComponent(CalendarStateExample);
        example = fixture.componentInstance;
    });

    it('uses the initial default page and ignores later defaults after navigation', () => {
        example.defaultValue.set(march);
        example.defaultPlaceholder.set(january);
        fixture.detectChanges();
        const root = example.root();
        expect(root.value()).toEqual(march);
        expect(root.months()[0].value.month).toBe(1);
        expect(example.valueChanges).toEqual([]);
        expect(example.placeholderChanges).toEqual([]);

        getNextButton(fixture.nativeElement).click();
        fixture.detectChanges();
        example.defaultValue.set(null);
        example.defaultPlaceholder.set(march);
        fixture.detectChanges();
        expect(root.value()).toEqual(march);
        expect(root.months()[0].value).toEqual(february);
        expect(example.placeholderChanges).toEqual([february]);
    });

    it.each([{ empty: null }, { empty: [] as readonly DateValue[] }])(
        'keeps a controlled empty selection ($empty) until the parent accepts',
        ({ empty }) => {
            example.value.set(empty);
            example.multiple.set(Array.isArray(empty));
            example.defaultValue.set(march);
            example.defaultPlaceholder.set(january);
            fixture.detectChanges();
            const root = example.root();
            root.selectDate(february, new MouseEvent('click'));
            expect(root.value()).toBe(empty);
            expect(root.placeholder()).toEqual(january);
            expect(example.valueRequests[0].eventDetails.reason).toBe('day-press');
            expect(example.valueChanges).toEqual([empty === null ? february : [february]]);

            example.value.set(example.valueChanges[0]);
            fixture.detectChanges();
            expect(root.isDateSelected(february)).toBe(true);
            expect(root.months()[0].value).toEqual(february);
        }
    );

    it('returns an empty array after removing the last selected date in multiple mode', () => {
        example.multiple.set(true);
        example.defaultValue.set([january]);
        fixture.detectChanges();
        example.root().selectDate(january, new MouseEvent('click'));
        expect(example.root().value()).toEqual([]);
        expect(example.valueChanges).toEqual([[]]);
    });

    it('honors canceled requests and keeps a controlled page independent of selection', () => {
        example.placeholder.set(january);
        example.cancelSelection = true;
        example.cancelNavigation = true;
        fixture.detectChanges();
        const root = example.root();
        root.selectDate(march, new MouseEvent('click'));
        const next = getNextButton(fixture.nativeElement);
        next.click();
        expect(root.value()).toBeNull();
        expect(root.placeholder()).toEqual(january);
        expect(example.valueChanges).toEqual([]);
        expect(example.placeholderChanges).toEqual([]);
        expect(example.pageRequests[0].eventDetails.trigger).toBe(next);

        example.cancelSelection = false;
        example.cancelNavigation = false;
        root.selectDate(march, new MouseEvent('click'));
        next.click();
        fixture.detectChanges();
        expect(root.value()).toEqual(march);
        expect(root.months()[0].value.month).toBe(1);
        expect(example.placeholderChanges).toEqual([february]);
        example.placeholder.set(example.placeholderChanges[0]);
        fixture.detectChanges();
        expect(root.months()[0].value).toEqual(february);
    });

    it('checks bounds against the same target used by custom navigation', () => {
        example.placeholder.set(january);
        example.minValue.set(january);
        example.maxValue.set(march);
        example.numberOfMonths.set(2);
        example.nextPage.set((date) => date.add({ years: 1 }));
        fixture.detectChanges();
        expect(getNextButton(fixture.nativeElement)).toBeDisabled();
        expect(fixture.nativeElement.querySelector('[rdxCalendarPrev]')).toBeDisabled();
        example.nextPage.set(undefined);
        fixture.detectChanges();
        expect(getNextButton(fixture.nativeElement)).toBeEnabled();
    });

    it('applies initialFocus to the current date after rendering the native button', async () => {
        example.initialFocus.set(true);
        example.defaultPlaceholder.set(example.initialDay);
        fixture.detectChanges();
        await fixture.whenStable();
        const day = fixture.nativeElement.querySelector('[rdxCalendarCellTrigger]');
        expect(day).toHaveFocus();
        expect(day).toHaveAttribute('type', 'button');
        expect(day).toHaveAttribute('tabindex', '0');
    });
});

function getSelectedDay(calendar: HTMLElement) {
    return calendar.querySelector<HTMLElement>('[data-selected]') as HTMLElement;
}

function getHeading(hostEl: HTMLElement) {
    return hostEl.querySelector<HTMLElement>('[rdxCalendarHeading]')!;
}

function getNextButton(hostEl: HTMLElement) {
    return hostEl.querySelector<HTMLElement>('[rdxCalendarNext]')!;
}

const calendarDate = new CalendarDate(1980, 1, 20);
const calendarDateTime = new CalendarDateTime(1980, 1, 20, 12, 30, 0, 0);
const zonedDateTime = toZoned(calendarDateTime, 'America/New_York');

const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
];

describe('Calendar', () => {
    let fixture: ComponentFixture<CalendarDefault>;
    let component: CalendarDefault;
    let hostEl: HTMLElement;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CalendarDefault]
        }).compileComponents();

        fixture = TestBed.createComponent(CalendarDefault);
        component = fixture.componentInstance;
        hostEl = fixture.nativeElement;
    });

    async function setup({ modelValue }: SetupConfig = {}) {
        if (modelValue !== undefined) {
            component.date = modelValue;
        }

        fixture.detectChanges();

        const user = userEvent.setup();

        const calendar = hostEl.querySelector<HTMLElement>('[rdxCalendarRoot]')!;
        expect(calendar).toBeTruthy();

        return { fixture, component, hostEl, calendar, user };
    }

    it('should pass axe accessibility tests', async () => {
        const { calendar } = await setup({ modelValue: calendarDate });

        expect(await axe(calendar)).toHaveNoViolations();
    });

    it('respects a default value if provided - `CalendarDate`', async () => {
        const { calendar } = await setup({ modelValue: calendarDate });
        expect(getSelectedDay(calendar)).toHaveTextContent(String(calendarDate.day));
        expect(getHeading(hostEl)).toHaveTextContent('January 1980');
    });

    it('respects a default value if provided - `CalendarDateTime`', async () => {
        const { calendar } = await setup({ modelValue: calendarDateTime });

        expect(getSelectedDay(calendar)).toHaveTextContent(String(calendarDateTime.day));
        expect(getHeading(hostEl)).toHaveTextContent('January 1980');
    });

    it('respects a default value if provided - `ZonedDateTime`', async () => {
        const { calendar } = await setup({ modelValue: zonedDateTime });

        expect(getSelectedDay(calendar)).toHaveTextContent(String(zonedDateTime.day));
        expect(getHeading(hostEl)).toHaveTextContent('January 1980');
    });

    it('navigates the months forward using the next button', async () => {
        const { user } = await setup({ modelValue: calendarDate });

        const heading = getHeading(hostEl);
        const nextBtn = getNextButton(hostEl);

        for (const month of months) {
            expect(heading).toHaveTextContent(`${month} 1980`);
            await user.click(nextBtn);
            fixture.detectChanges();
        }
        expect(heading).toHaveTextContent('January 1981');
    });
});
