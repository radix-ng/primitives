import { Component, LOCALE_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalendarDate, Time } from '@internationalized/date';
import { RdxCalendarHeadingDirective, RdxCalendarRootDirective } from '@radix-ng/primitives/calendar';
import { provideRadixNG, RadixNG } from '@radix-ng/primitives/config';
import { RdxDateFieldInputDirective, RdxDateFieldRootDirective } from '@radix-ng/primitives/date-field';
import { RdxNumberFieldInput, RdxNumberFieldRoot } from '@radix-ng/primitives/number-field';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    imports: [
        RdxCalendarRootDirective,
        RdxCalendarHeadingDirective,
        RdxDateFieldRootDirective,
        RdxDateFieldInputDirective,
        RdxTimeFieldRootDirective,
        RdxTimeFieldInputDirective,
        RdxNumberFieldRoot,
        RdxNumberFieldInput
    ],
    template: `
        <div [defaultPlaceholder]="date" [locale]="locale()" rdxCalendarRoot>
            <div #heading="rdxCalendarHeading" rdxCalendarHeading>{{ heading.headingValue() }}</div>
        </div>
        <div #dateField="rdxDateFieldRoot" [value]="date" [locale]="locale()" data-testid="date" rdxDateFieldRoot>
            @for (segment of dateField.segmentContents(); track $index) {
                <span [part]="segment.part" rdxDateFieldInput>{{ segment.value }}</span>
            }
        </div>
        <div #timeField="rdxTimeFieldRoot" [value]="time" [locale]="locale()" data-testid="time" rdxTimeFieldRoot>
            @for (segment of timeField.segmentContents(); track $index) {
                <span [part]="segment.part" rdxTimeFieldInput>{{ segment.value }}</span>
            }
        </div>
        <div [(value)]="number" [locale]="locale()" rdxNumberFieldRoot>
            <input rdxNumberFieldInput />
        </div>
    `
})
class LocaleExample {
    readonly locale = signal<string | undefined>(undefined);
    readonly date = new CalendarDate(2025, 3, 10);
    readonly time = new Time(16, 20);
    readonly number = signal<number | null>(12.5);
}

function expectLocale(
    fixture: ComponentFixture<LocaleExample>,
    expected: { month: string; firstPart: string; dayPeriod: boolean; number: string }
): HTMLInputElement {
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('[rdxCalendarHeading]')?.textContent?.toLowerCase()).toContain(expected.month);
    expect(
        host
            .querySelector('[data-testid="date"] [data-rdx-date-field-segment]')
            ?.getAttribute('data-rdx-date-field-segment')
    ).toBe(expected.firstPart);
    expect(!!host.querySelector('[data-testid="time"] [data-rdx-date-field-segment="dayPeriod"]')).toBe(
        expected.dayPeriod
    );
    const input = host.querySelector<HTMLInputElement>('input[rdxNumberFieldInput]')!;
    expect(input.value).toBe(expected.number);
    return input;
}

const german = { month: 'märz', firstPart: 'day', dayPeriod: false, number: '12,5' };
const english = { month: 'march', firstPart: 'month', dayPeriod: true, number: '12.5' };
const french = { month: 'mars', firstPart: 'day', dayPeriod: false, number: '12,5' };

it('inherits Angular LOCALE_ID without Radix NG configuration and parses a decimal comma', () => {
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'de-DE' }] });
    const fixture = TestBed.createComponent(LocaleExample);
    const input = expectLocale(fixture, german);

    input.value = '15,75';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.number()).toBe(15.75);
    expect(input.value).toBe('15,75');
});

it('honors explicit and configured locales and resumes inheritance after clearing each override', () => {
    TestBed.configureTestingModule({
        providers: [{ provide: LOCALE_ID, useValue: 'de-DE' }, provideRadixNG({ locale: 'en-US' })]
    });
    const fixture = TestBed.createComponent(LocaleExample);
    const config = TestBed.inject(RadixNG);

    expectLocale(fixture, english);
    config.setConfig({ locale: 'fr-FR' });
    expectLocale(fixture, french);
    fixture.componentInstance.locale.set('en-US');
    expectLocale(fixture, english);
    config.setConfig({ locale: 'de-DE' });
    expectLocale(fixture, english);
    fixture.componentInstance.locale.set(undefined);
    expectLocale(fixture, german);

    config.setConfig({ locale: 'fr-FR' });
    expectLocale(fixture, french);
    config.setConfig({ locale: undefined });
    expectLocale(fixture, german);
});
