import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { RdxFieldControl, RdxFieldRoot } from '@radix-ng/primitives/field';
import { RdxFormRoot } from '@radix-ng/primitives/form';
import { formAction, installProbe, mode, submitterAction } from './contract';

@Component({
    selector: 'parity-form-fields',
    imports: [RdxFieldRoot, RdxFieldControl],
    template: `
        <div name="email" rdxFieldRoot>
            <input name="email" type="email" aria-label="Email" required rdxFieldControl />
        </div>
        <button [attr.formaction]="submitterAction" type="submit" name="intent" value="send">Send</button>
    `
})
class FormFields {
    protected readonly submitterAction = submitterAction;
}

@Component({
    selector: 'parity-form',
    imports: [RdxFormRoot, FormFields],
    template: `
        @if (mode === 'spa-action') {
            <form [attr.action]="formAction" (onFormSubmit)="submitted.set($event.values.email)" rdxFormRoot>
                <parity-form-fields />
            </form>
        } @else {
            <form [attr.action]="formAction" rdxFormRoot>
                <parity-form-fields />
            </form>
        }
        <output data-testid="submitted">{{ submitted() }}</output>
    `
})
class AngularForm {
    protected readonly mode = mode;
    protected readonly formAction = formAction;
    protected readonly submitted = signal<unknown>('');

    constructor() {
        installProbe();
    }
}

void bootstrapApplication(AngularForm, { providers: [provideZonelessChangeDetection()] });
