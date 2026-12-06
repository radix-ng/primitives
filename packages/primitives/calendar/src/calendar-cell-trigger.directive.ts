import { computed, DestroyRef, Directive, ElementRef, inject, input } from '@angular/core';
import { DateValue, getLocalTimeZone, isSameDay, isSameMonth, isToday } from '@internationalized/date';
import { injectCalendarRootContext } from './calendar-context.token';

@Directive({
    selector: 'button[rdxCalendarCellTrigger]',
    exportAs: 'rdxCalendarCellTrigger',
    host: {
        type: 'button',
        '[disabled]': 'isDisabled()',
        '[attr.aria-label]': 'labelText()',
        '[attr.aria-current]': 'isDateToday() ? "date" : undefined',
        '[attr.aria-disabled]': 'isUnavailable() && !isDisabled() ? true : undefined',
        '[attr.data-rdx-calendar-cell-trigger]': '""',
        '[attr.tabindex]': 'isFocusedDate() ? 0 : -1',
        '[attr.data-value]': 'day().toString()',
        '[attr.data-disabled]': 'isDisabled() ? "" : undefined',
        '[attr.data-today]': 'isDateToday() ? "" : undefined',
        '[attr.data-outside-view]': 'isOutsideView() ? "" : undefined',
        '[attr.data-outside-visible-view]': 'rootContext.isOutsideVisibleView(day()) ? "" : undefined',
        '[attr.data-selected]': 'isSelectedDate() ? "" : undefined',
        '[attr.data-unavailable]': 'isUnavailable() ? "" : undefined',
        '[attr.data-focus]': 'isFocusedDate() ? "" : undefined',
        '(click)': 'rootContext.selectDate(day(), $event)',
        '(focus)': 'onFocus()',
        '(keydown)': 'onKeyDown($event)'
    }
})
export class RdxCalendarCellTriggerDirective {
    protected readonly rootContext = injectCalendarRootContext();

    /** The date of the day represented by this button. */
    readonly day = input.required<DateValue>();
    /** The month whose grid contains this button. */
    readonly month = input.required<DateValue>();
    readonly dayValue = computed(() => this.rootContext.formatDay(this.day()));
    readonly isDateToday = computed(() => isToday(this.day(), getLocalTimeZone()));
    readonly isSelectedDate = computed(() => this.rootContext.isDateSelected(this.day()));
    readonly isDisabled = computed(() => this.rootContext.dateDisabled(this.day()));
    readonly isOutsideView = computed(() => !isSameMonth(this.day(), this.month()));
    readonly isUnavailable = computed(() => this.rootContext.dateUnavailable(this.day()));
    readonly labelText = computed(() => this.rootContext.formatDate(this.day()));
    readonly isFocusedDate = computed(() => {
        const focused = this.rootContext.focusedDate();
        return focused !== null && !this.isDisabled() && !this.isOutsideView() && isSameDay(focused, this.day());
    });

    constructor() {
        const element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
        inject(DestroyRef).onDestroy(
            this.rootContext.registerCell({ element, date: this.day, outsideView: this.isOutsideView })
        );
    }

    protected onFocus(): void {
        if (!this.isOutsideView()) this.rootContext.setActiveDay(this.day());
    }

    protected onKeyDown(event: KeyboardEvent): void {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const direction = this.rootContext.dir() === 'rtl' ? -1 : 1;
        switch (event.key) {
            case 'ArrowRight':
                this.rootContext.moveFocus(this.day(), direction, event);
                break;
            case 'ArrowLeft':
                this.rootContext.moveFocus(this.day(), -direction, event);
                break;
            case 'ArrowUp':
                this.rootContext.moveFocus(this.day(), -7, event);
                break;
            case 'ArrowDown':
                this.rootContext.moveFocus(this.day(), 7, event);
                break;
        }
    }
}
