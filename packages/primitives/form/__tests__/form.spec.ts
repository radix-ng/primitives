import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RdxFieldControl, RdxFieldError, RdxFieldRoot } from '@radix-ng/primitives/field';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { _importsForm, RdxFormErrors, RdxFormRoot, RdxFormSubmitEvent } from '../index';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [_importsForm, RdxFieldRoot, RdxFieldControl, RdxFieldError],
    template: `
        <form
            [errors]="errors()"
            (onFormSubmit)="submitted.set($event)"
            (onClearErrors)="cleared.set($event)"
            rdxFormRoot
        >
            <div name="email" rdxFieldRoot>
                @if (showEmail()) {
                    <input id="email-input" name="email" rdxFieldControl />
                }
                <p #emailErr="rdxFieldError" rdxFieldError>{{ emailErr.messages().join(' ') }}</p>
            </div>
            <div name="password" rdxFieldRoot>
                <input id="password-input" name="password" rdxFieldControl />
                <p #passwordErr="rdxFieldError" rdxFieldError>{{ passwordErr.messages().join(' ') }}</p>
            </div>
            <button type="submit">Submit</button>
        </form>
    `
})
class FormHost {
    readonly errors = signal<RdxFormErrors | null>(null);
    readonly showEmail = signal(true);
    readonly submitted = signal<RdxFormSubmitEvent | null>(null);
    readonly cleared = signal<RdxFormErrors | null>(null);
}

@Component({
    imports: [RdxFormRoot],
    template: `
        <form action="/received" rdxFormRoot>
            <input name="email" required />
            <button type="submit" formnovalidate>Send without checking</button>
        </form>
    `
})
class NativeFormHost {}

describe('RdxFormRoot', () => {
    let fixture: ComponentFixture<FormHost>;
    let host: FormHost;

    async function settle(): Promise<void> {
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
    }
    function formEl(): HTMLFormElement {
        return fixture.nativeElement.querySelector('form');
    }
    function field(name: string): HTMLElement {
        return fixture.nativeElement.querySelector(`[name="${name}"][rdxFieldRoot]`);
    }
    function errorText(name: string): string {
        return field(name).querySelector('[rdxFieldError]')!.textContent!.trim();
    }
    function input(id: string): HTMLInputElement {
        return fixture.nativeElement.querySelector(`#${id}`);
    }
    function submit(): void {
        formEl().dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }

    beforeEach(async () => {
        TestBed.configureTestingModule({ imports: [FormHost] });
        fixture = TestBed.createComponent(FormHost);
        host = fixture.componentInstance;
        await settle();
    });

    it('renders with novalidate and provides the context', () => {
        expect(formEl().hasAttribute('novalidate')).toBe(true);
    });

    describe('external errors', () => {
        it('marks the matching field invalid and exposes its messages', async () => {
            host.errors.set({ email: 'Email is already taken' });
            await settle();

            expect(field('email').hasAttribute('data-invalid')).toBe(true);
            expect(field('email').querySelector('[rdxFieldError]')!.hasAttribute('hidden')).toBe(false);
            expect(errorText('email')).toBe('Email is already taken');
            expect(formEl().hasAttribute('data-invalid')).toBe(true);
        });

        it('preserves array messages in order', async () => {
            host.errors.set({ email: ['Too short', 'Must contain @'] });
            await settle();
            expect(errorText('email')).toBe('Too short Must contain @');
        });

        it('ignores names with no matching field', async () => {
            host.errors.set({ nope: 'unmatched' });
            await settle();
            expect(formEl().hasAttribute('data-invalid')).toBe(false);
        });
    });

    describe('clear on edit', () => {
        it('clears only the edited field and emits the remaining map', async () => {
            host.errors.set({ email: 'taken', password: 'weak' });
            await settle();

            input('email-input').dispatchEvent(new Event('input', { bubbles: true }));
            await settle();

            expect(field('email').hasAttribute('data-invalid')).toBe(false);
            expect(field('password').hasAttribute('data-invalid')).toBe(true);
            expect(host.cleared()).toEqual({ password: 'weak' });
        });

        it('does not clear on a programmatic (eventless) write', async () => {
            host.errors.set({ email: 'taken' });
            await settle();

            input('email-input').value = 'typed';
            await settle();

            expect(field('email').hasAttribute('data-invalid')).toBe(true);
        });

        it('restores cleared errors when a new errors object is assigned', async () => {
            host.errors.set({ email: 'taken' });
            await settle();
            input('email-input').dispatchEvent(new Event('input', { bubbles: true }));
            await settle();
            expect(field('email').hasAttribute('data-invalid')).toBe(false);

            host.errors.set({ email: 'still taken' });
            await settle();
            expect(field('email').hasAttribute('data-invalid')).toBe(true);
        });
    });

    describe('submit', () => {
        it('prevents default and emits serialized values when valid even with an explicit action', async () => {
            formEl().setAttribute('action', '/received');
            input('email-input').value = 'a@b.c';
            input('password-input').value = 'secret';
            const event = new Event('submit', { bubbles: true, cancelable: true });
            formEl().dispatchEvent(event);
            await settle();

            expect(event.defaultPrevented).toBe(true);
            expect(host.submitted()?.values).toEqual({ email: 'a@b.c', password: 'secret' });
        });

        it('collapses repeated names into arrays', async () => {
            const extra = document.createElement('input');
            extra.name = 'email';
            extra.value = 'second';
            input('email-input').value = 'first';
            formEl().appendChild(extra);
            submit();
            await settle();
            expect(host.submitted()?.values.email).toEqual(['first', 'second']);
        });

        it('blocks submit and focuses the first invalid field', async () => {
            host.errors.set({ password: 'weak' });
            await settle();
            submit();
            await settle();

            expect(host.submitted()).toBeNull();
            expect(document.activeElement).toBe(input('password-input'));
        });

        it('blocks submission for an invalid field without a control and focuses another invalid control', async () => {
            host.showEmail.set(false);
            host.errors.set({ email: 'taken', password: 'weak' });
            await settle();
            submit();
            expect(document.activeElement).toBe(input('password-input'));

            host.errors.set({ email: 'taken' });
            await settle();
            submit();
            expect(host.submitted()).toBeNull();
        });

        it('focuses the field control even when a duplicate id exists elsewhere on the page', async () => {
            // A decoy earlier in document order would win a global getElementById; the field must scope
            // the lookup to its own subtree.
            const decoy = document.createElement('input');
            decoy.id = 'password-input';
            document.body.insertBefore(decoy, document.body.firstChild);
            try {
                host.errors.set({ password: 'weak' });
                await settle();
                submit();
                await settle();
                expect(document.activeElement).toBe(input('password-input'));
                expect(document.activeElement).not.toBe(decoy);
            } finally {
                decoy.remove();
            }
        });

        it('serializes a control named after an Object.prototype member correctly', async () => {
            const proto = document.createElement('input');
            proto.name = 'toString';
            proto.value = 'hi';
            formEl().appendChild(proto);
            submit();
            await settle();
            expect(host.submitted()?.values.toString).toBe('hi');
        });
    });

    describe('reset', () => {
        it('clears external errors and emits an empty map', async () => {
            host.errors.set({ email: 'taken' });
            await settle();

            host.cleared.set(null);
            formEl().reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await settle();

            expect(field('email').hasAttribute('data-invalid')).toBe(false);
            expect(host.cleared()).toEqual({});
        });

        it('keeps external errors assigned by a later reset listener', async () => {
            host.errors.set({ email: 'Old error' });
            await settle();
            formEl().addEventListener('reset', () => host.errors.set({ email: 'New error' }), { once: true });

            formEl().reset();
            await settle();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await settle();

            expect(errorText('email')).toBe('New error');
        });

        it('does not reset fields after the form is destroyed', () => {
            const fieldRoot = fixture.debugElement.query(By.directive(RdxFieldRoot)).injector.get(RdxFieldRoot);
            const spy = vi.spyOn(fieldRoot, 'resetState');
            vi.useFakeTimers();
            try {
                formEl().reset(); // queues the deferred field re-sync
                fixture.destroy(); // must cancel it
                vi.runAllTimers();
                expect(spy).not.toHaveBeenCalled();
            } finally {
                vi.useRealTimers();
            }
        });

        it('resets interaction state after a macrotask', async () => {
            const email = input('email-input');
            email.value = 'typed';
            email.dispatchEvent(new Event('input', { bubbles: true }));
            email.dispatchEvent(new Event('focus', { bubbles: true }));
            email.dispatchEvent(new Event('blur', { bubbles: true }));
            await settle();
            expect(field('email').hasAttribute('data-touched')).toBe(true);
            expect(field('email').hasAttribute('data-dirty')).toBe(true);

            formEl().reset();
            await new Promise((resolve) => setTimeout(resolve));
            await settle();

            expect(field('email').hasAttribute('data-touched')).toBe(false);
            expect(field('email').hasAttribute('data-dirty')).toBe(false);
        });
    });

    it('ngSubmit-style native handlers still observe the event (no stopPropagation)', async () => {
        const handler = vi.fn();
        formEl().addEventListener('submit', handler);
        submit();
        await settle();
        expect(handler).toHaveBeenCalled();
    });
});

describe('RdxFormRoot native actions', () => {
    function setup() {
        const fixture = TestBed.createComponent(NativeFormHost);
        fixture.detectChanges();
        const element = fixture.debugElement.query(By.directive(RdxFormRoot));
        return { form: element.nativeElement as HTMLFormElement, root: element.injector.get(RdxFormRoot) };
    }

    it('lets the browser submit after the application handler unsubscribes', () => {
        const { form, root } = setup();
        form.querySelector('input')!.value = 'ada@example.com';
        const handler = vi.fn();
        const subscription = root.onFormSubmit.subscribe(handler);

        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))).toBe(false);
        expect(handler).toHaveBeenCalledOnce();
        subscription.unsubscribe();
        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))).toBe(true);

        form.removeAttribute('action');
        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))).toBe(false);
    });

    it('checks unregistered native controls and honors the submitter validation override', () => {
        const { form } = setup();
        const submitter = form.querySelector('button')!;

        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))).toBe(false);
        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true, submitter }))).toBe(true);
    });

    it('lets a form adapter handle the submit even with a native action', () => {
        const { form, root } = setup();
        form.querySelector('input')!.value = 'ada@example.com';
        const submit = vi.fn(async () => true);
        root.setStateProvider({ submit });

        expect(form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }))).toBe(false);
        expect(submit).toHaveBeenCalledOnce();
    });
});
