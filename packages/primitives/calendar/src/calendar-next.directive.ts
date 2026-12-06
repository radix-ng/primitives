import { computed, Directive, input } from '@angular/core';
import { CalendarPage, injectCalendarRootContext } from './calendar-context.token';

@Directive({
    selector: 'button[rdxCalendarNext]',
    exportAs: 'rdxCalendarNext',
    host: {
        type: 'button',
        '(click)': 'onClick($event)',
        '[disabled]': 'disabled()',
        '[attr.data-disabled]': 'disabled() ? "" : undefined',
        'aria-label': 'Next page'
    }
})
export class RdxCalendarNextDirective {
    protected readonly rootContext = injectCalendarRootContext();

    /**
     * The function to be used for the `next page`. Overwrites the nextPage function set on the `CalendarRoot`.
     */
    readonly nextPage = input<CalendarPage>();
    private readonly page = computed(() => this.rootContext.getPage(1, this.nextPage()));

    /**
     * @ignore
     */
    readonly disabled = computed(() => this.page() === undefined);

    protected onClick(event: MouseEvent) {
        const page = this.page();
        if (page && !event.defaultPrevented) this.rootContext.requestPage(page, event, 'next-page');
    }
}
