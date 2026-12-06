# OTP Field — Wrapped slots

> One example from the [OTP Field](../components/otp-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

The inputs rendered by `OtpFieldSlot` use the same DOM ordering and keyboard navigation as direct inputs.

```typescript
import { Component, signal } from '@angular/core';
import { RdxOtpFieldInput, RdxOtpFieldRoot } from '@radix-ng/primitives/otp-field';
import { OtpFieldSlot } from './otp-field-slot';

@Component({
    selector: 'rdx-otp-field-wrapped-example',
    imports: [RdxOtpFieldRoot, RdxOtpFieldInput, OtpFieldSlot],
    template: `
        <div class="grid gap-3">
            <label class="demo-label" for="wrapped-code">Wrapped code</label>
            <div
                class="flex gap-2"
                id="wrapped-code"
                [length]="slots().length"
                aria-label="Wrapped code"
                defaultValue="42"
                rdxOtpFieldRoot
            >
                @for (slot of slots(); track slot) {
                    <demo-otp-slot [attr.data-slot]="slot" />
                }
            </div>
            <div class="flex flex-wrap gap-2">
                <button class="demo-button demo-button-outline h-9 px-4" (click)="reverseSlots()" type="button">
                    Reverse slots
                </button>
                <button class="demo-button demo-button-outline h-9 px-4" (click)="toggleSecondSlot()" type="button">
                    Toggle second slot
                </button>
            </div>
            <label class="demo-label" for="direct-code">Direct code</label>
            <div
                class="flex gap-2"
                id="direct-code"
                [length]="2"
                aria-label="Direct code"
                defaultValue="73"
                rdxOtpFieldRoot
            >
                <input class="demo-otp-field-slot size-10 shrink-0" rdxOtpFieldInput />
                <input class="demo-otp-field-slot size-10 shrink-0" rdxOtpFieldInput />
            </div>
        </div>
    `
})
export class OtpFieldWrappedExample {
    protected readonly slots = signal<readonly string[]>(['a', 'b']);

    protected reverseSlots(): void {
        this.slots.update((slots) => [...slots].reverse());
    }

    protected toggleSecondSlot(): void {
        this.slots.update((slots) => (slots.length === 2 ? ['a'] : ['a', 'b']));
    }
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
