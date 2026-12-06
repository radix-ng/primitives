import { computed, Directive, input } from '@angular/core';
import { CalendarPage, injectCalendarRootContext } from './calendar-context.token';

@Directive({
    selector: 'button[rdxCalendarPrev]',
    exportAs: 'rdxCalendarPrev',
    host: {
        type: 'button',
        '(click)': 'onClick($event)',
        '[disabled]': 'disabled()',
        '[attr.data-disabled]': 'disabled() ? "" : undefined',
        'aria-label': 'Previous page'
    }
})
export class RdxCalendarPrevDirective {
    protected readonly rootContext = injectCalendarRootContext();

    /**
     * The function to be used for the `prev page`. Overwrites the prevPage function set on the `CalendarRoot`.
     */
    readonly prevPage = input<CalendarPage>();
    private readonly page = computed(() => this.rootContext.getPage(-1, this.prevPage()));

    /**
     * @ignore
     */
    readonly disabled = computed(() => this.page() === undefined);

    protected onClick(event: MouseEvent) {
        const page = this.page();
        if (page && !event.defaultPrevented) this.rootContext.requestPage(page, event, 'previous-page');
    }
}
