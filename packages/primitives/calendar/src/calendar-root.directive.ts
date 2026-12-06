import {
    afterNextRender,
    afterRenderEffect,
    booleanAttribute,
    computed,
    Directive,
    ElementRef,
    inject,
    input,
    linkedSignal,
    output,
    signal,
    untracked
} from '@angular/core';
import { DateValue, endOfMonth, isSameDay, startOfMonth } from '@internationalized/date';
import { injectLocale } from '@radix-ng/primitives/config';
import {
    BooleanInput,
    createCancelableChangeEventDetails,
    createFormatter,
    createMonths,
    DateMatcher,
    getActiveElement,
    getDefaultDate,
    Month,
    RdxCancelableChangeEventDetails,
    toDate
} from '@radix-ng/primitives/core';
import { injectDirection } from '@radix-ng/primitives/direction-provider';
import { CalendarCellRegistration, CalendarPage, provideCalendarRootContext } from './calendar-context.token';

export type RdxCalendarValue = DateValue | readonly DateValue[] | null;
export type RdxCalendarValueChangeEvent = {
    value: RdxCalendarValue;
    eventDetails: RdxCancelableChangeEventDetails<'day-press'>;
};
export type RdxCalendarPlaceholderChangeEvent = {
    placeholder: DateValue;
    eventDetails: RdxCancelableChangeEventDetails<'previous-page' | 'next-page' | 'keyboard-navigation'>;
};

function dayNumber(date: DateValue): number {
    return date.calendar.toJulianDay(date);
}

function lastDate(value: RdxCalendarValue): DateValue | undefined {
    if (!value) return undefined;
    return 'calendar' in value ? value : value.at(-1);
}

@Directive({
    selector: '[rdxCalendarRoot]',
    exportAs: 'rdxCalendarRoot',
    providers: [provideCalendarRootContext(() => inject(RdxCalendarRootDirective))],
    host: {
        role: 'group',
        '[attr.aria-label]': 'fullCalendarLabel()',
        '[attr.data-disabled]': 'disabled() ? "" : undefined',
        '[attr.data-readonly]': 'readonly() ? "" : undefined',
        '[attr.data-invalid]': 'isInvalid() ? "" : undefined',
        '[attr.dir]': 'dir()'
    }
})
export class RdxCalendarRootDirective {
    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly cells = new Set<CalendarCellRegistration>();

    /** The selected date or dates. Pass null to control an empty selection. */
    readonly valueInput = input<RdxCalendarValue>(undefined, { alias: 'value' });
    /** The initial selection for an uncontrolled calendar. */
    readonly defaultValue = input<RdxCalendarValue>(null);
    /** The accepted selection request. Supports [(value)]. */
    readonly valueChange = output<RdxCalendarValue>();
    /** Cancelable selection request, emitted before the value is updated. */
    readonly onValueChange = output<RdxCalendarValueChangeEvent>();
    private readonly uncontrolledValue = linkedSignal(() => untracked(this.defaultValue), {
        debugName: 'RdxCalendarRoot.selection'
    });
    readonly value = computed(
        () => {
            const uncontrolled = this.uncontrolledValue();
            const value = this.valueInput();
            return value === undefined ? uncontrolled : value;
        },
        { debugName: 'RdxCalendarRoot.value' }
    );
    private readonly selectedDate = computed(() => lastDate(this.value()));

    /** A date in the first displayed month. Supply it to control page navigation. */
    readonly placeholderInput = input<DateValue>(undefined, { alias: 'placeholder' });
    /** The initial date in the first displayed month when placeholder is uncontrolled. */
    readonly defaultPlaceholder = input<DateValue>();
    /** The accepted navigation request. Supports [(placeholder)]. */
    readonly placeholderChange = output<DateValue>();
    /** Cancelable navigation request, emitted before the displayed page is updated. */
    readonly onPlaceholderChange = output<RdxCalendarPlaceholderChangeEvent>();
    private readonly uncontrolledPlaceholder = linkedSignal<DateValue | undefined, DateValue>({
        source: this.selectedDate,
        computation: (selected, previous) => {
            if (!previous) {
                return (
                    untracked(this.defaultPlaceholder) ?? selected ?? getDefaultDate({ locale: untracked(this.locale) })
                );
            }
            const anchor = previous.value;
            const count = untracked(this.visibleMonthCount);
            return selected &&
                (selected.calendar.identifier !== anchor.calendar.identifier || !this.isInPage(selected, anchor, count))
                ? selected
                : anchor;
        },
        debugName: 'RdxCalendarRoot.uncontrolledPlaceholder'
    });
    readonly placeholder = computed(
        () => {
            const uncontrolled = this.uncontrolledPlaceholder();
            return this.placeholderInput() ?? uncontrolled;
        },
        { debugName: 'RdxCalendarRoot.placeholder' }
    );

    /** The local formatting locale. When omitted, inherits the Radix NG or Angular locale. */
    readonly localeInput = input<string | undefined>(undefined, { alias: 'locale' });
    readonly locale = injectLocale(this.localeInput);
    readonly multiple = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    /** Always show six weeks in each month. */
    readonly fixedWeeks = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly disabled = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    /** Keep a selected date selected when it is pressed again. */
    readonly preventDeselect = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly weekStartsOn = input<0 | 1 | 2 | 3 | 4 | 5 | 6>(1);
    readonly numberOfMonths = input(1);
    private readonly visibleMonthCount = computed(() => {
        const count = this.numberOfMonths();
        return Number.isFinite(count) ? Math.max(1, Math.trunc(count)) : 1;
    });
    readonly dirInput = input<'ltr' | 'rtl'>(undefined, { alias: 'dir' });
    readonly dir = injectDirection(this.dirInput);
    readonly minValue = input<DateValue>();
    readonly maxValue = input<DateValue>();
    readonly weekdayFormat = input<Intl.DateTimeFormatOptions['weekday']>('narrow');
    readonly calendarLabel = input<string>();
    readonly readonly = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    /** Navigate by the number of visible months. */
    readonly pagedNavigation = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly propsNextPage = input<CalendarPage>();
    readonly propsPrevPage = input<CalendarPage>();
    readonly isDateDisabled = input<DateMatcher>();
    readonly isDateUnavailable = input<DateMatcher>();
    /** Focus the calendar's current date tab stop after the initial render. */
    readonly initialFocus = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /** The visible months and their date grids. */
    readonly months = computed<readonly Month<DateValue>[]>(
        () =>
            createMonths({
                dateObj: startOfMonth(this.placeholder()),
                numberOfMonths: this.visibleMonthCount(),
                locale: this.locale(),
                weekStartsOn: this.weekStartsOn(),
                fixedWeeks: this.fixedWeeks()
            }),
        { debugName: 'RdxCalendarRoot.months' }
    );

    /** The localized column headings. */
    readonly weekDays = computed<readonly string[]>(
        () => this.months()[0].weeks[0].map((date) => this.formatter().dayOfWeek(toDate(date), this.weekdayFormat())),
        { debugName: 'RdxCalendarRoot.weekDays' }
    );

    private readonly formatter = computed(() => createFormatter(this.locale()));
    private readonly numberFormatter = computed(() => new Intl.NumberFormat(this.locale(), { useGrouping: false }));
    readonly formatDay = (date: DateValue) => this.numberFormatter().format(date.day);
    readonly formatDate = (date: DateValue) =>
        this.formatter().custom(toDate(date), {
            calendar: date.calendar.identifier,
            ...('timeZone' in date ? { timeZone: date.timeZone } : {}),
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });

    readonly headingValue = computed(() => {
        const months = this.months();
        const first = months[0].value;
        const last = months[months.length - 1].value;
        const options = {
            calendar: first.calendar.identifier,
            ...(first.era === 'BC' ? { era: 'short' as const } : {})
        };
        const formatter = this.formatter();
        const firstDate = toDate(first);
        if (months.length === 1) return formatter.fullMonthAndYear(firstDate, options);
        const lastDate = toDate(last);
        const firstYear = formatter.fullYear(firstDate, options);
        const lastYear = formatter.fullYear(lastDate, options);
        const firstMonth = formatter.fullMonth(firstDate, options);
        const lastMonth = formatter.fullMonth(lastDate, options);
        return firstYear === lastYear
            ? `${firstMonth} - ${lastMonth} ${lastYear}`
            : `${firstMonth} ${firstYear} - ${lastMonth} ${lastYear}`;
    });
    readonly fullCalendarLabel = computed(() => `${this.calendarLabel() ?? 'Event Date'}, ${this.headingValue()}`);

    readonly isDateSelected: DateMatcher = (date) => this.selection().some((selected) => isSameDay(selected, date));
    private readonly selection = computed<readonly DateValue[]>(() => {
        const value = this.value();
        return value ? ('calendar' in value ? [value] : value) : [];
    });
    readonly dateDisabled: DateMatcher = (date) => this.disabled() || this.isBlockedDate(date);
    readonly dateUnavailable: DateMatcher = (date) => this.isDateUnavailable()?.(date) ?? false;
    readonly isOutsideVisibleView: DateMatcher = (date) =>
        !this.isInPage(date, this.placeholder(), this.visibleMonthCount());
    readonly isInvalid = computed(() =>
        this.selection().some((date) => this.isBlockedDate(date) || this.dateUnavailable(date))
    );

    private readonly activeDay = signal<DateValue | null>(null);
    private readonly pendingFocus = signal<{ date: DateValue; origin: HTMLElement } | null>(null);
    readonly focusedDate = computed(
        () => {
            if (this.disabled()) return null;
            for (const date of [this.activeDay(), this.selectedDate(), this.placeholder()]) {
                if (date && !this.isOutsideVisibleView(date) && !this.dateDisabled(date)) return date;
            }
            const first = startOfMonth(this.placeholder());
            return this.findEnabledDate(first, 1, first) ?? null;
        },
        { debugName: 'RdxCalendarRoot.focusedDate' }
    );

    constructor() {
        afterNextRender(() => {
            if (this.initialFocus()) {
                const date = this.focusedDate();
                if (date) this.findCell(date)?.focus();
            }
        });
        afterRenderEffect(() => {
            const pending = this.pendingFocus();
            if (!pending) return;
            const document = this.element.ownerDocument;
            const active = getActiveElement(document);
            if (active !== pending.origin && !(active === document.body && !pending.origin.isConnected)) {
                this.pendingFocus.set(null);
                return;
            }
            if (this.isOutsideVisibleView(pending.date) || this.dateDisabled(pending.date)) return;
            const cell = this.findCell(pending.date);
            if (cell) {
                this.pendingFocus.set(null);
                cell.focus();
            }
        });
    }

    /** @ignore */
    registerCell(cell: CalendarCellRegistration): () => void {
        this.cells.add(cell);
        return () => this.cells.delete(cell);
    }

    /** @ignore */
    setActiveDay(date: DateValue): void {
        this.activeDay.set(date);
    }

    /** @ignore */
    selectDate(date: DateValue, event: MouseEvent): void {
        if (event.defaultPrevented || this.readonly() || this.dateDisabled(date) || this.dateUnavailable(date)) return;
        const selection = this.selection();
        const selected = this.isDateSelected(date);
        if (selected && this.preventDeselect()) return;
        const value = this.multiple()
            ? selected
                ? selection.filter((day) => !isSameDay(day, date))
                : [...selection, date]
            : selected
              ? null
              : date;
        const trigger = event.currentTarget as HTMLElement | null;
        const { eventDetails } = createCancelableChangeEventDetails('day-press', event, trigger ?? undefined);
        this.onValueChange.emit({ value, eventDetails });
        if (eventDetails.isCanceled()) return;
        if (this.valueInput() === undefined) this.uncontrolledValue.set(value);
        this.valueChange.emit(value);
        // Clicking an overflow day can replace that button when an accepted value changes the page.
        if (trigger?.hasAttribute('data-outside-view')) {
            this.pendingFocus.set({ date, origin: trigger });
        }
    }

    /** @ignore */
    getPage(direction: -1 | 1, override?: CalendarPage): DateValue | undefined {
        if (this.disabled()) return undefined;
        const placeholder = this.placeholder();
        const first = startOfMonth(placeholder);
        const count = this.visibleMonthCount();
        const boundary = direction === 1 ? this.maxValue() : this.minValue();
        if (boundary && this.isInPage(boundary, placeholder, count)) return undefined;
        const resolve = override ?? (direction === 1 ? this.propsNextPage() : this.propsPrevPage());
        const target =
            resolve?.(placeholder) ?? first.add({ months: direction * (this.pagedNavigation() ? count : 1) });
        if ((dayNumber(startOfMonth(target)) - dayNumber(first)) * direction <= 0) return undefined;
        const min = this.minValue();
        const max = this.maxValue();
        if (
            (min && dayNumber(endOfMonth(target.add({ months: count - 1 }))) < dayNumber(min)) ||
            (max && dayNumber(startOfMonth(target)) > dayNumber(max))
        )
            return undefined;
        return target;
    }

    /** @ignore */
    requestPage(
        placeholder: DateValue,
        event: Event,
        reason: RdxCalendarPlaceholderChangeEvent['eventDetails']['reason']
    ): boolean {
        if (this.disabled()) return false;
        const { eventDetails } = createCancelableChangeEventDetails(reason, event, event.currentTarget as HTMLElement);
        this.onPlaceholderChange.emit({ placeholder, eventDetails });
        if (eventDetails.isCanceled()) return false;
        if (this.placeholderInput() === undefined) this.uncontrolledPlaceholder.set(placeholder);
        this.placeholderChange.emit(placeholder);
        return true;
    }

    /** @ignore */
    moveFocus(date: DateValue, step: number, event: KeyboardEvent): void {
        if (event.defaultPrevented || this.dateDisabled(date)) return;
        event.preventDefault();
        event.stopPropagation();
        this.pendingFocus.set(null);
        const next = date.add({ days: step });
        const withinPage = this.findEnabledDate(next, step, this.placeholder());
        if (withinPage) {
            this.findCell(withinPage)?.focus();
            return;
        }
        const targetPage = this.getPage(step < 0 ? -1 : 1);
        if (!targetPage) return;
        const count = this.visibleMonthCount();
        const start = this.isInPage(next, targetPage, count)
            ? next
            : step < 0
              ? endOfMonth(targetPage.add({ months: count - 1 }))
              : startOfMonth(targetPage);
        const target = this.findEnabledDate(start, step, targetPage);
        if (target && this.requestPage(targetPage, event, 'keyboard-navigation')) {
            this.pendingFocus.set({ date: target, origin: event.currentTarget as HTMLElement });
        }
    }

    private isBlockedDate(date: DateValue): boolean {
        const min = this.minValue();
        const max = this.maxValue();
        return Boolean(
            this.isDateDisabled()?.(date) ||
            (min && dayNumber(date) < dayNumber(min)) ||
            (max && dayNumber(date) > dayNumber(max))
        );
    }

    private isInPage(date: DateValue, anchor: DateValue, count: number): boolean {
        return (
            dayNumber(date) >= dayNumber(startOfMonth(anchor)) &&
            dayNumber(date) <= dayNumber(endOfMonth(anchor.add({ months: count - 1 })))
        );
    }

    private findEnabledDate(start: DateValue, step: number, page: DateValue): DateValue | undefined {
        const count = this.visibleMonthCount();
        for (let date = start; this.isInPage(date, page, count); ) {
            if (!this.dateDisabled(date)) return date;
            const next = date.add({ days: step });
            if (isSameDay(date, next)) break;
            date = next;
        }
        return undefined;
    }

    private findCell(date: DateValue): HTMLElement | undefined {
        for (const cell of this.cells) {
            if (!cell.outsideView() && cell.element.isConnected && isSameDay(cell.date(), date)) return cell.element;
        }
        return undefined;
    }
}
