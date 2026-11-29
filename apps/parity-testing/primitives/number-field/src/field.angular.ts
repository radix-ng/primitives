import { Component, signal } from '@angular/core';
import { RdxFieldDescription, RdxFieldError, RdxFieldLabel, RdxFieldRoot } from '@radix-ng/primitives/field';
import { RdxFormRoot } from '@radix-ng/primitives/form';
import {
    RdxNumberFieldDecrement,
    RdxNumberFieldGroup,
    RdxNumberFieldIncrement,
    RdxNumberFieldInput,
    RdxNumberFieldRoot,
    RdxNumberFieldScrubArea,
    RdxNumberFieldScrubAreaCursor
} from '@radix-ng/primitives/number-field';
import { config, installProbe } from './contract';

@Component({
    selector: 'parity-number-field',
    imports: [
        RdxFieldDescription,
        RdxFieldError,
        RdxFieldLabel,
        RdxFieldRoot,
        RdxFormRoot,
        RdxNumberFieldDecrement,
        RdxNumberFieldGroup,
        RdxNumberFieldIncrement,
        RdxNumberFieldInput,
        RdxNumberFieldRoot,
        RdxNumberFieldScrubArea,
        RdxNumberFieldScrubAreaCursor
    ],
    template: `
        <form id="local" (onFormSubmit)="submissions.update(increment)" (keydown.f2)="disabled.set(true)" rdxFormRoot>
            <div
                [disabled]="disabled()"
                [required]="settings.required"
                [validationMode]="settings.fieldValidationMode"
                rdxFieldRoot
                name="amount"
                data-field
            >
                <label id="amount-label" rdxFieldLabel>Amount</label>
                <p id="amount-description" rdxFieldDescription>Enter a measured amount.</p>
                <p id="amount-hint">Use the decimal separator for your locale.</p>
                <div
                    [defaultValue]="settings.defaultValue"
                    [min]="settings.min"
                    [step]="settings.step"
                    rdxNumberFieldRoot
                    data-root
                    name="fallback"
                >
                    <span rdxNumberFieldScrubArea data-part>
                        Scrub amount
                        <span rdxNumberFieldScrubAreaCursor data-cursor></span>
                    </span>
                    <div rdxNumberFieldGroup data-part>
                        <input rdxNumberFieldInput aria-describedby="amount-hint" data-part />
                        <button rdxNumberFieldDecrement data-part>−</button>
                        <button rdxNumberFieldIncrement data-part>+</button>
                    </div>
                </div>
                <p id="amount-error" [match]="errorKind" rdxFieldError>Provide an allowed amount.</p>
            </div>
            <button type="submit">Save</button>
            <button type="reset">Reset</button>
            <output data-submissions>{{ submissions() }}</output>
        </form>
        <button (click)="disabled.set(!disabled())" type="button">Toggle Field disabled</button>
    `
})
export class AngularNumberFieldWithField {
    protected readonly settings = config();
    protected readonly errorKind = this.settings.required ? 'valueMissing' : 'stepMismatch';
    protected readonly disabled = signal(false);
    protected readonly submissions = signal(0);
    protected readonly increment = (value: number) => value + 1;

    constructor() {
        installProbe();
    }
}
