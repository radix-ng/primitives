import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';
import { RdxNumberFieldDecrement } from '../src/number-field-decrement';
import { RdxNumberFieldGroup } from '../src/number-field-group';
import { RdxNumberFieldHiddenInput } from '../src/number-field-hidden-input';
import { RdxNumberFieldIncrement } from '../src/number-field-increment';
import { RdxNumberFieldInput } from '../src/number-field-input';
import { RdxNumberFieldRoot, RdxNumberFieldValueChangeEvent } from '../src/number-field-root';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RdxNumberFieldRoot,
        RdxNumberFieldGroup,
        RdxNumberFieldInput,
        RdxNumberFieldHiddenInput,
        RdxNumberFieldIncrement,
        RdxNumberFieldDecrement
    ],
    template: `
        <form>
            <div
                [(value)]="value"
                [defaultValue]="defaultValue()"
                [min]="min()"
                [max]="max()"
                [step]="step()"
                [name]="name()"
                [disabled]="disabled()"
                [readonly]="readonly()"
                [required]="required()"
                [format]="format()"
                (onValueChange)="onValueChange($event)"
                (onValueCommitted)="onValueCommitted($event)"
                rdxNumberFieldRoot
            >
                <input rdxNumberFieldHiddenInput />
                <div rdxNumberFieldGroup>
                    <button rdxNumberFieldDecrement>-</button>
                    <input rdxNumberFieldInput />
                    <button rdxNumberFieldIncrement>+</button>
                </div>
            </div>
        </form>
    `
})
class TestComponent {
    readonly value = signal<number | null>(null);
    readonly defaultValue = signal<number | undefined>(undefined);
    readonly min = signal<number | undefined>(undefined);
    readonly max = signal<number | undefined>(undefined);
    readonly step = signal<number | 'any'>(1);
    readonly name = signal<string | undefined>(undefined);
    readonly disabled = signal(false);
    readonly readonly = signal(false);
    readonly required = signal(false);
    readonly format = signal<Intl.NumberFormatOptions | undefined>(undefined);

    onValueChange = vi.fn<(change: RdxNumberFieldValueChangeEvent) => void>();
    onValueCommitted = vi.fn();
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RdxNumberFieldRoot, RdxNumberFieldInput],
    template: `
        <form id="number-field-external"></form>
        <form id="number-field-local">
            <div
                [(value)]="value"
                [defaultValue]="42"
                [form]="form()"
                [required]="required()"
                name="amount"
                rdxNumberFieldRoot
            >
                <input rdxNumberFieldInput />
            </div>
        </form>
    `
})
class GeneratedNativeInputHost {
    readonly value = signal<number | null>(12);
    readonly form = signal<string | undefined>(undefined);
    readonly required = signal(false);
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, RdxNumberFieldRoot, RdxNumberFieldInput],
    template: `
        <form>
            <div
                [formControl]="control"
                [defaultValue]="defaultValue()"
                (onValueChange)="onValueChange($event)"
                (onValueCommitted)="onValueCommitted($event)"
                name="amount"
                rdxNumberFieldRoot
            >
                <input rdxNumberFieldInput />
            </div>
        </form>
    `
})
class NumberFieldNativeReactiveFormHost {
    control = new FormControl<number | null>(5, { nonNullable: true });
    readonly defaultValue = signal(11);
    readonly onValueChange = vi.fn();
    readonly onValueCommitted = vi.fn();
}

@Component({
    imports: [RdxNumberFieldRoot, RdxNumberFieldInput, RdxNumberFieldHiddenInput],
    template: `
        <form>
            <div [defaultValue]="defaultValue()" name="amount" rdxNumberFieldRoot>
                <input rdxNumberFieldInput />
                <input rdxNumberFieldHiddenInput />
            </div>
        </form>
    `
})
class NumberFieldDefaultHost {
    readonly defaultValue = signal(42);
}

@Component({
    imports: [FormsModule, RdxNumberFieldRoot, RdxNumberFieldInput],
    template: `
        <div [(ngModel)]="amount" [defaultValue]="11" rdxNumberFieldRoot>
            <input rdxNumberFieldInput />
        </div>
    `
})
class NumberFieldTemplateFormHost {
    readonly amount = signal<number | null>(0);
}

describe('RdxNumberField', () => {
    let fixture: ComponentFixture<TestComponent>;
    let component: TestComponent;
    let root: HTMLElement;
    let group: HTMLElement;
    let input: HTMLInputElement;
    let hiddenInput: HTMLInputElement;
    let increment: HTMLButtonElement;
    let decrement: HTMLButtonElement;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [TestComponent] });
        fixture = TestBed.createComponent(TestComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        root = fixture.debugElement.query(By.css('[rdxNumberFieldRoot]')).nativeElement;
        group = fixture.debugElement.query(By.css('[rdxNumberFieldGroup]')).nativeElement;
        input = fixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement;
        hiddenInput = fixture.debugElement.query(By.css('[rdxNumberFieldHiddenInput]')).nativeElement;
        increment = fixture.debugElement.query(By.css('[rdxNumberFieldIncrement]')).nativeElement;
        decrement = fixture.debugElement.query(By.css('[rdxNumberFieldDecrement]')).nativeElement;
    });

    it('renders the group role and an empty input', () => {
        expect(root.getAttribute('role')).toBe('group');
        expect(input.getAttribute('aria-roledescription')).toBe('Number field');
        expect(input.value).toBe('');
    });

    it('ignores a late defaultValue on a bound empty model', () => {
        component.defaultValue.set(42);
        fixture.detectChanges();
        expect(component.value()).toBeNull();
        expect(input.value).toBe('');
        expect(component.onValueChange).not.toHaveBeenCalled();
    });

    it.each([0, null])('gives a bound %s priority over the initial default', (value) => {
        const freshFixture = TestBed.createComponent(TestComponent);
        freshFixture.componentInstance.value.set(value);
        freshFixture.componentInstance.defaultValue.set(42);
        freshFixture.detectChanges();
        expect(freshFixture.componentInstance.value()).toBe(value);
        expect(freshFixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement.value).toBe(
            value === null ? '' : '0'
        );
    });

    it('formats a controlled value', () => {
        component.value.set(1234.5);
        fixture.detectChanges();
        expect(input.value).toBe('1,234.5');
    });

    it('increments and decrements on button click', () => {
        component.value.set(5);
        fixture.detectChanges();

        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(6);
        expect(component.onValueChange).toHaveBeenCalledWith(
            expect.objectContaining({
                value: 6,
                eventDetails: expect.objectContaining({ reason: 'increment-press' })
            })
        );

        decrement.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        decrement.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(4);
    });

    it('respects the step size', () => {
        component.value.set(0);
        component.step.set(0.5);
        fixture.detectChanges();

        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(0.5);
    });

    it('clamps to min and max on step interactions', () => {
        component.value.set(10);
        component.max.set(10);
        component.min.set(0);
        fixture.detectChanges();

        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(10);
        expect(increment.hasAttribute('disabled')).toBe(true);

        component.value.set(0);
        fixture.detectChanges();
        expect(decrement.hasAttribute('disabled')).toBe(true);
    });

    it('increments with ArrowUp and decrements with ArrowDown', () => {
        component.value.set(5);
        fixture.detectChanges();

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(6);

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(5);
        expect(component.onValueCommitted).toHaveBeenCalled();
    });

    it.each([
        { value: 1.23456, step: 1, expected: 2.23456 },
        { value: 0.1, step: 0.2, expected: 0.3 }
    ])('steps from $value by $step and stores $expected', ({ value, step, expected }) => {
        component.value.set(value);
        component.step.set(step);
        fixture.detectChanges();

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        fixture.detectChanges();

        expect(component.value()).toBe(expected);
        expect(component.onValueCommitted).toHaveBeenCalledExactlyOnceWith({
            value: expected,
            eventDetails: { reason: 'keyboard', event: expect.any(KeyboardEvent) }
        });
    });

    it('uses largeStep with the Shift modifier', () => {
        component.value.set(0);
        fixture.detectChanges();

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', shiftKey: true, bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(10);
    });

    it('parses typed input and updates the value', () => {
        input.value = '7';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(7);
        expect(component.onValueChange).toHaveBeenCalledWith(
            expect.objectContaining({
                value: 7,
                eventDetails: expect.objectContaining({ reason: 'input-change' })
            })
        );
    });

    it('allows canceling value changes before state updates', () => {
        component.value.set(5);
        fixture.detectChanges();
        component.onValueChange.mockImplementationOnce((change) => change.eventDetails.cancel());

        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();

        expect(component.value()).toBe(5);
        expect(input.value).toBe('5');
    });

    it('clears the value when the input is emptied', () => {
        component.value.set(3);
        fixture.detectChanges();

        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBeNull();
    });

    it('normalizes the displayed value on blur', () => {
        component.value.set(2);
        fixture.detectChanges();

        input.value = '2.50';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        fixture.detectChanges();
        expect(input.value).toBe('2.5');
        expect(component.value()).toBe(2.5);
    });

    it('does not change the value when disabled', () => {
        component.value.set(5);
        component.disabled.set(true);
        fixture.detectChanges();

        expect(root.getAttribute('data-disabled')).toBe('');
        expect(input.disabled).toBe(true);
        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(5);
    });

    it('does not change the value when read-only', () => {
        component.value.set(5);
        component.readonly.set(true);
        fixture.detectChanges();

        expect(root.getAttribute('data-readonly')).toBe('');
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(5);
    });

    it('exposes data-required on root and group', () => {
        component.required.set(true);
        fixture.detectChanges();
        expect(root.getAttribute('data-required')).toBe('');
        expect(group.getAttribute('data-required')).toBe('');
        expect(input.required).toBe(true);
    });

    it('keeps the optional native input for validation and serializes the name only once', () => {
        component.name.set('quantity');
        component.value.set(7);
        component.min.set(1);
        component.max.set(9);
        component.step.set('any');
        component.required.set(true);
        fixture.detectChanges();

        expect(hiddenInput.type).toBe('number');
        expect(hiddenInput.getAttribute('aria-hidden')).toBe('true');
        expect(hiddenInput.name).toBe('quantity');
        expect(hiddenInput.value).toBe('7');
        expect(hiddenInput.getAttribute('min')).toBe('1');
        expect(hiddenInput.getAttribute('max')).toBe('9');
        expect(hiddenInput.step).toBe('any');
        expect(hiddenInput.hasAttribute('required')).toBe(true);

        expect(root.parentElement?.querySelector('[data-rdx-native-form-control]')).toBeNull();
        expect(root.parentElement?.querySelectorAll('[name="quantity"]')).toHaveLength(1);
        expect(new FormData(fixture.nativeElement.querySelector('form')).getAll('quantity')).toEqual(['7']);
    });

    it('generates a numeric form input without authoring a Hidden Input', () => {
        const generatedFixture = TestBed.createComponent(GeneratedNativeInputHost);
        generatedFixture.detectChanges();

        const form = generatedFixture.nativeElement.querySelector('#number-field-local') as HTMLFormElement;
        const serializedInput = form.querySelector('[data-rdx-native-form-control]') as HTMLInputElement;
        expect(serializedInput.type).toBe('number');
        expect(new FormData(form).getAll('amount')).toEqual(['12']);
    });

    it('associates validation and reset with the external form even inside another form', async () => {
        const generatedFixture = TestBed.createComponent(GeneratedNativeInputHost);
        const host = generatedFixture.componentInstance;
        host.form.set('number-field-external');
        host.required.set(true);
        host.value.set(null);
        generatedFixture.detectChanges();

        const local = generatedFixture.nativeElement.querySelector('#number-field-local') as HTMLFormElement;
        const external = generatedFixture.nativeElement.querySelector('#number-field-external') as HTMLFormElement;
        expect(local.checkValidity()).toBe(true);
        expect(external.checkValidity()).toBe(false);
        expect(new FormData(external).getAll('amount')).toEqual(['']);

        host.value.set(3);
        generatedFixture.detectChanges();
        expect(external.checkValidity()).toBe(true);
        expect(new FormData(local).getAll('amount')).toEqual([]);
        local.reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        generatedFixture.detectChanges();
        expect(host.value()).toBe(3);

        external.reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        generatedFixture.detectChanges();
        expect(host.value()).toBeNull();
        expect(external.checkValidity()).toBe(false);
    });

    it('accepts coalesced autofill in the generated numeric input', async () => {
        const generatedFixture = TestBed.createComponent(GeneratedNativeInputHost);
        generatedFixture.detectChanges();
        const native = generatedFixture.nativeElement.querySelector('input[type=number]') as HTMLInputElement;
        const root = generatedFixture.debugElement
            .query(By.directive(RdxNumberFieldRoot))
            .injector.get(RdxNumberFieldRoot);
        const change = vi.fn();
        root.onValueChange.subscribe(change);

        native.value = '2.5';
        native.dispatchEvent(new Event('input', { bubbles: true }));
        native.dispatchEvent(new Event('change', { bubbles: true }));
        await generatedFixture.whenStable();
        generatedFixture.detectChanges();
        expect(generatedFixture.componentInstance.value()).toBe(2.5);
        expect(change).toHaveBeenCalledOnce();
    });

    it('restores the initial model value on native form reset', async () => {
        component.value.set(7);
        fixture.detectChanges();

        (fixture.nativeElement.querySelector('form') as HTMLFormElement).reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();

        expect(component.value()).toBeNull();
        expect(input.value).toBe('');
    });

    it('updates the value from a hidden input change (autofill)', () => {
        hiddenInput.value = '8';
        hiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
        fixture.detectChanges();
        expect(component.value()).toBe(8);
        expect(input.value).toBe('8');
    });
});

describe('RdxNumberField uncontrolled defaults', () => {
    it('initializes once and restores the initial value on native form reset', async () => {
        const fixture = TestBed.createComponent(NumberFieldDefaultHost);
        fixture.detectChanges();
        const formElement = fixture.nativeElement.querySelector('form') as HTMLFormElement;
        const input = formElement.querySelector<HTMLInputElement>('[rdxNumberFieldInput]')!;
        expect(input.value).toBe('42');

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        fixture.detectChanges();
        fixture.componentInstance.defaultValue.set(11);
        fixture.detectChanges();
        expect(input.value).toBe('43');
        expect(new FormData(formElement).get('amount')).toBe('43');

        formElement.reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect(input.value).toBe('42');
        expect(new FormData(formElement).get('amount')).toBe('42');
    });
});

describe('RdxNumberField native reset with Reactive Forms', () => {
    it.each([0, null])('uses the FormControl value %s and keeps external writes synchronized', async (initial) => {
        const fixture = TestBed.createComponent(NumberFieldNativeReactiveFormHost);
        const host = fixture.componentInstance;
        host.control = new FormControl(initial as number | null);
        const writes = vi.fn();
        host.control.valueChanges.subscribe(writes);
        fixture.detectChanges();
        await fixture.whenStable();
        const root = fixture.debugElement.query(By.directive(RdxNumberFieldRoot)).injector.get(RdxNumberFieldRoot);
        const input = fixture.nativeElement.querySelector('[rdxNumberFieldInput]') as HTMLInputElement;
        const formElement = input.form!;

        expect(host.control.value).toBe(initial);
        expect(root.value()).toBe(initial);
        expect(input.value).toBe(initial === null ? '' : '0');
        expect(writes).not.toHaveBeenCalled();
        expect(host.control.pristine).toBe(true);

        host.control.setValue(6);
        fixture.detectChanges();
        expect(root.value()).toBe(6);
        expect(input.value).toBe('6');
        host.defaultValue.set(12);
        fixture.detectChanges();
        expect(host.control.value).toBe(6);
        expect(root.value()).toBe(6);
        expect(input.value).toBe('6');
        expect(new FormData(formElement).get('amount')).toBe('6');

        host.control.reset(3);
        fixture.detectChanges();
        expect(root.value()).toBe(3);
        expect(input.value).toBe('3');
        expect(writes.mock.calls).toEqual([[6], [3]]);
        expect(host.onValueChange).not.toHaveBeenCalled();
        expect(host.onValueCommitted).not.toHaveBeenCalled();
    });

    it('restores the FormControl value and interaction state', async () => {
        TestBed.configureTestingModule({ imports: [NumberFieldNativeReactiveFormHost] });
        const fixture = TestBed.createComponent(NumberFieldNativeReactiveFormHost);
        const host = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        host.control.setValue(8);
        host.control.markAsDirty();
        host.control.markAsTouched();
        fixture.detectChanges();

        (fixture.nativeElement.querySelector('form') as HTMLFormElement).reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();

        expect(host.control.value).toBe(5);
        expect(host.control.pristine).toBe(true);
        expect(host.control.untouched).toBe(true);
        expect((fixture.nativeElement.querySelector('[rdxNumberFieldInput]') as HTMLInputElement).value).toBe('5');
    });

    it.each(['-', '2.'])('an explicit FormControl write replaces the draft %s', async (draft) => {
        const fixture = TestBed.createComponent(NumberFieldNativeReactiveFormHost);
        const host = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
        const input = fixture.nativeElement.querySelector('[rdxNumberFieldInput]') as HTMLInputElement;

        input.focus();
        input.value = draft;
        input.dispatchEvent(new InputEvent('input', { bubbles: true }));
        fixture.detectChanges();
        expect(input.value).toBe(draft);
        host.onValueChange.mockClear();

        host.control.setValue(8);
        fixture.detectChanges();
        expect(input.value).toBe('8');
        expect(new FormData(input.form!).get('amount')).toBe('8');
        input.blur();
        fixture.detectChanges();

        expect(host.control.value).toBe(8);
        expect(host.onValueChange).not.toHaveBeenCalled();
        expect(host.onValueCommitted).not.toHaveBeenCalled();
    });

    it('reports an accepted edit once and uses the Angular reset baseline for a nullable control', async () => {
        const fixture = TestBed.createComponent(NumberFieldNativeReactiveFormHost);
        const host = fixture.componentInstance;
        host.control = new FormControl<number | null>(0);
        const writes = vi.fn();
        host.control.valueChanges.subscribe(writes);
        fixture.detectChanges();
        await fixture.whenStable();
        const root = fixture.debugElement.query(By.directive(RdxNumberFieldRoot)).injector.get(RdxNumberFieldRoot);
        const input = fixture.nativeElement.querySelector('[rdxNumberFieldInput]') as HTMLInputElement;

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        fixture.detectChanges();
        expect(host.control.value).toBe(1);
        expect(root.value()).toBe(1);
        expect(writes.mock.calls).toEqual([[1]]);
        expect(host.onValueChange).toHaveBeenCalledTimes(1);
        expect(host.onValueCommitted).toHaveBeenCalledExactlyOnceWith({
            value: 1,
            eventDetails: { reason: 'keyboard', event: expect.any(KeyboardEvent) }
        });
        expect(host.control.dirty).toBe(true);

        input.form!.reset();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect(host.control.value).toBeNull();
        expect(root.value()).toBeNull();
        expect(input.value).toBe('');
        expect(writes.mock.calls).toEqual([[1], [null]]);
        expect(host.control.pristine).toBe(true);
        expect(host.onValueChange).toHaveBeenCalledTimes(1);
        expect(host.onValueCommitted).toHaveBeenCalledTimes(1);

        host.control.disable();
        fixture.detectChanges();
        expect(input.disabled).toBe(true);
    });
});

describe('RdxNumberField with ngModel', () => {
    it('keeps the initial zero and propagates a keyboard edit', async () => {
        const fixture = TestBed.createComponent(NumberFieldTemplateFormHost);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        const input = fixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement as HTMLInputElement;
        expect(input.value).toBe('0');
        expect(fixture.componentInstance.amount()).toBe(0);

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.componentInstance.amount()).toBe(1);
        expect(input.value).toBe('1');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RdxNumberFieldRoot, RdxNumberFieldInput, RdxNumberFieldIncrement],
    template: `
        <div [invalid]="invalid()" [errors]="errors()" rdxNumberFieldRoot>
            <input rdxNumberFieldInput />
            <button rdxNumberFieldIncrement>+</button>
        </div>
    `
})
class NumberFieldValidationHost {
    readonly invalid = signal(false);
    readonly errors = signal<{ kind: string; message?: string }[]>([]);
}

describe('RdxNumberField validation state (batch #4)', () => {
    let fixture: ComponentFixture<NumberFieldValidationHost>;
    let host: NumberFieldValidationHost;
    let root: HTMLElement;
    let input: HTMLInputElement;
    let increment: HTMLButtonElement;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [NumberFieldValidationHost] });
        fixture = TestBed.createComponent(NumberFieldValidationHost);
        host = fixture.componentInstance;
        fixture.detectChanges();
        root = fixture.debugElement.query(By.css('[rdxNumberFieldRoot]')).nativeElement;
        input = fixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement;
        increment = fixture.debugElement.query(By.css('[rdxNumberFieldIncrement]')).nativeElement;
    });

    it('is valid by default', () => {
        expect(root.getAttribute('data-valid')).toBe('');
        expect(root.getAttribute('data-invalid')).toBeNull();
        expect(input.getAttribute('aria-invalid')).toBeNull();
    });

    it('reflects the invalid input on root and input', () => {
        host.invalid.set(true);
        fixture.detectChanges();
        expect(root.getAttribute('data-invalid')).toBe('');
        expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('is invalid when the errors list is non-empty', () => {
        host.errors.set([{ kind: 'required', message: 'Required.' }]);
        fixture.detectChanges();
        expect(root.getAttribute('data-invalid')).toBe('');
        expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('marks dirty after a value change', () => {
        expect(root.getAttribute('data-dirty')).toBeNull();
        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(root.getAttribute('data-dirty')).toBe('');
    });

    it('marks touched on input blur', () => {
        expect(root.getAttribute('data-touched')).toBeNull();
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        fixture.detectChanges();
        expect(root.getAttribute('data-touched')).toBe('');
    });
});

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormField, RdxNumberFieldRoot, RdxNumberFieldInput, RdxNumberFieldIncrement],
    template: `
        <div [formField]="amount" [defaultValue]="defaultValue()" rdxNumberFieldRoot>
            <input rdxNumberFieldInput />
            <button rdxNumberFieldIncrement>+</button>
        </div>
    `
})
class NumberFieldSignalFormHost {
    readonly model = signal<{ amount: number | null }>({ amount: 5 });
    readonly defaultValue = signal(11);
    readonly formTree = form(this.model);

    get amount() {
        return this.formTree.amount;
    }
}

describe('RdxNumberField with Signal Forms', () => {
    let fixture: ComponentFixture<NumberFieldSignalFormHost>;
    let host: NumberFieldSignalFormHost;
    let input: HTMLInputElement;
    let increment: HTMLButtonElement;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [NumberFieldSignalFormHost] });
        fixture = TestBed.createComponent(NumberFieldSignalFormHost);
        host = fixture.componentInstance;
        fixture.detectChanges();
        input = fixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement;
        increment = fixture.debugElement.query(By.css('[rdxNumberFieldIncrement]')).nativeElement;
    });

    it('reflects the bound field value (FormValueControl)', () => {
        expect(input.value).toBe('5');
        host.model.update((value) => ({ ...value, amount: 12 }));
        fixture.detectChanges();
        host.defaultValue.set(15);
        fixture.detectChanges();
        expect(input.value).toBe('12');
    });

    it.each([0, null])('preserves the field initial value %s when a default is supplied', (amount) => {
        const freshFixture = TestBed.createComponent(NumberFieldSignalFormHost);
        freshFixture.componentInstance.model.set({ amount });
        freshFixture.detectChanges();
        expect(freshFixture.componentInstance.model().amount).toBe(amount);
        expect(freshFixture.debugElement.query(By.css('[rdxNumberFieldInput]')).nativeElement.value).toBe(
            amount === null ? '' : '0'
        );
    });

    it('updates the bound field on interaction', () => {
        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(host.model().amount).toBe(6);
    });

    it('an external Signal Forms write replaces the live draft', () => {
        input.value = '2.';
        input.dispatchEvent(new InputEvent('input', { bubbles: true }));
        fixture.detectChanges();
        expect(host.model().amount).toBe(2);
        expect(input.value).toBe('2.');

        host.model.set({ amount: 8 });
        fixture.detectChanges();
        expect(host.amount().value()).toBe(8);
        expect(input.value).toBe('8');

        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
        fixture.detectChanges();
        expect(host.model().amount).toBe(8);
        expect(input.value).toBe('8');
    });

    it('resets the value and interaction state through Signal Forms', () => {
        const root = fixture.debugElement.query(By.css('[rdxNumberFieldRoot]')).nativeElement as HTMLElement;
        increment.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        fixture.detectChanges();
        expect(root.getAttribute('data-dirty')).toBe('');

        host.formTree().reset({ amount: 5 });
        fixture.detectChanges();

        expect(host.model().amount).toBe(5);
        expect(host.amount().dirty()).toBe(false);
        expect(host.amount().touched()).toBe(false);
        expect(input.value).toBe('5');
        expect(root.getAttribute('data-dirty')).toBeNull();
        expect(root.getAttribute('data-touched')).toBeNull();
    });
});
