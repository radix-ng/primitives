# Number Field — Reactive Forms

> One example from the [Number Field](../components/number-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.2` — if the installed version differs, verify the API against the installed package.

The control integrates with `formControlName`, exposing the numeric value to the form.

```typescript
import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
    selector: 'number-field-reactive-forms',
    imports: [
        ReactiveFormsModule,
        LucideDynamicIcon,
        RdxNumberFieldRoot,
        RdxNumberFieldGroup,
        RdxNumberFieldInput,
        RdxNumberFieldIncrement,
        RdxNumberFieldDecrement
    ],
    template: `
        <form class="flex flex-col items-start gap-3" [formGroup]="formGroup" (ngSubmit)="onSubmit()">
            <div
                class="flex flex-col items-start gap-1"
                [id]="inputId"
                [min]="1"
                [max]="9"
                name="guests"
                formControlName="guests"
                rdxNumberFieldRoot
            >
                <label class="demo-label" [attr.for]="inputId">Guests</label>
                <div class="flex h-8" rdxNumberFieldGroup>
                    <button class="demo-number-field-stepper h-full w-8 border-e-0" rdxNumberFieldDecrement>
                        <svg class="block" [lucideIcon]="Minus" size="16" aria-hidden="true" />
                    </button>
                    <input
                        class="demo-input h-full w-[7ch] px-2 text-start font-normal tabular-nums focus:z-1"
                        rdxNumberFieldInput
                    />
                    <button class="demo-number-field-stepper h-full w-8 border-s-0" rdxNumberFieldIncrement>
                        <svg class="block" [lucideIcon]="Plus" size="16" aria-hidden="true" />
                    </button>
                </div>
            </div>
            <button class="demo-button demo-button-outline h-8 px-3" type="submit">Submit</button>
        </form>
        <p class="text-muted-foreground mt-3 text-sm">Value: {{ formGroup.value.guests }}</p>
    `
})
export class NumberFieldReactiveForms implements OnInit {
    formGroup!: FormGroup;

    protected readonly inputId = injectId('number-field-');
    protected readonly Minus = Minus;
    protected readonly Plus = Plus;

    ngOnInit() {
        this.formGroup = new FormGroup({
            guests: new FormControl<number | null>(2)
        });
    }

    onSubmit(): void {
        console.log(this.formGroup.value);
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` for the example icons. The shared [styling setup](../guides/styling.md#copy-an-example-into-your-app) includes the Number Field stepper recipe.
