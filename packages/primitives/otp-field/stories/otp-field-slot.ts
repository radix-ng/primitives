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
