import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon, LucideMinus as Minus, LucidePlus as Plus } from '@lucide/angular';
import { injectId } from '@radix-ng/primitives/core';
import {
    RdxNumberFieldDecrement,
    RdxNumberFieldGroup,
    RdxNumberFieldIncrement,
    RdxNumberFieldInput,
    RdxNumberFieldRoot
} from '@radix-ng/primitives/number-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'number-field-currency-example',
    imports: [
        LucideDynamicIcon,
        RdxNumberFieldRoot,
        RdxNumberFieldGroup,
        RdxNumberFieldInput,
        RdxNumberFieldIncrement,
        RdxNumberFieldDecrement
    ],
    template: `
        <div
            class="flex flex-col items-start gap-1"
            [id]="inputId"
            [defaultValue]="5"
            [format]="format"
            rdxNumberFieldRoot
        >
            <label class="demo-label" [attr.for]="inputId">Price</label>
            <div class="flex h-8" rdxNumberFieldGroup>
                <button class="demo-number-field-stepper h-full w-8 border-e-0" rdxNumberFieldDecrement>
                    <svg class="block" [lucideIcon]="Minus" size="16" aria-hidden="true" />
                </button>
                <input
                    class="demo-input h-full w-[10ch] px-2 text-start font-normal tabular-nums focus:z-1"
                    rdxNumberFieldInput
                />
                <button class="demo-number-field-stepper h-full w-8 border-s-0" rdxNumberFieldIncrement>
                    <svg class="block" [lucideIcon]="Plus" size="16" aria-hidden="true" />
                </button>
            </div>
        </div>
    `
})
export class NumberFieldCurrencyExample {
    protected readonly format: Intl.NumberFormatOptions = {
        style: 'currency',
        currency: 'EUR',
        currencyDisplay: 'symbol'
    };

    protected readonly inputId = injectId('number-field-');
    protected readonly Minus = Minus;
    protected readonly Plus = Plus;
}
