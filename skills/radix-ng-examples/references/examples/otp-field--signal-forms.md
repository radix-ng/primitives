# OTP Field — Signal Forms

> One example from the [OTP Field](../components/otp-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Bind `[formField]` to the root to connect the multi-slot control to Angular Signal Forms. `rdxSignalField` is only needed when an enclosing `rdxFieldRoot` should receive field state.

```typescript
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { RdxOtpFieldInput, RdxOtpFieldRoot } from '@radix-ng/primitives/otp-field';

type Verification = { code: string };

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'rdx-otp-field-signal-forms-example',
    imports: [FormField, JsonPipe, RdxOtpFieldRoot, RdxOtpFieldInput],
    template: `
        <div class="grid gap-1.5">
            <label class="demo-label mb-2 block" for="signal-code">One-time code</label>
            <div
                class="flex items-center gap-2"
                id="signal-code"
                [formField]="verificationForm.code"
                [length]="6"
                [autoComplete]="'one-time-code'"
                [inputMode]="'numeric'"
                aria-label="Verification code"
                rdxOtpFieldRoot
            >
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    rdxOtpFieldInput
                />
            </div>
            <p class="text-muted-foreground text-sm">Signal Forms model: {{ model() | json }}</p>
        </div>
    `
})
export class OtpFieldSignalFormsExample {
    protected readonly model = signal<Verification>({ code: '' });
    protected readonly verificationForm = form(this.model, (path) => {
        required(path.code, { message: 'Enter a code.' });
    });
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Save this wrapper as `otp-field-slot.ts` alongside the Wrapped slots example. Both files use the
shared [Styling guide](../guides/styling.md) for the demo CSS.

```typescript
import { Component } from '@angular/core';
import { RdxOtpFieldInput } from '@radix-ng/primitives/otp-field';

@Component({
    selector: 'demo-otp-slot',
    imports: [RdxOtpFieldInput],
    template: `
        <input class="demo-otp-field-slot size-10 shrink-0" rdxOtpFieldInput />
    `
})
export class OtpFieldSlot {}
```
