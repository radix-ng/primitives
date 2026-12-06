# OTP Field — Placeholders

> One example from the [OTP Field](../components/otp-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

Set the native `placeholder` on each slot to show a per-character hint.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RdxOtpFieldInput, RdxOtpFieldRoot } from '@radix-ng/primitives/otp-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'rdx-otp-field-placeholder-example',
    imports: [RdxOtpFieldRoot, RdxOtpFieldInput],
    template: `
        <div class="grid gap-1.5">
            <label class="demo-label mb-2 block" id="placeholder-code-label" for="placeholder-code">
                Invitation code
            </label>
            <div
                class="flex items-center gap-2"
                id="placeholder-code"
                [length]="6"
                aria-labelledby="placeholder-code-label"
                rdxOtpFieldRoot
            >
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
                <input
                    class="demo-otp-field-slot placeholder:text-muted-foreground size-10 shrink-0"
                    placeholder="•"
                    rdxOtpFieldInput
                />
            </div>
            <p class="text-muted-foreground mt-2 text-sm">Each empty slot shows its own placeholder.</p>
        </div>
    `
})
export class OtpFieldPlaceholderExample {}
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
