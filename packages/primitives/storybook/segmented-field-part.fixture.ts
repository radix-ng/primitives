import { Component, input } from '@angular/core';
import type { SegmentPart } from '@radix-ng/primitives/core';
import { RdxDateFieldInputDirective } from '@radix-ng/primitives/date-field';
import { RdxTimeFieldInputDirective } from '@radix-ng/primitives/time-field';

@Component({
    selector: 'test-segmented-field-part',
    imports: [RdxDateFieldInputDirective, RdxTimeFieldInputDirective],
    template: `
        <ng-content />
        @if (!projected()) {
            @if (field() === 'date') {
                <span [part]="part()" rdxDateFieldInput>{{ text() }}</span>
            } @else {
                <span [part]="part()" rdxTimeFieldInput>{{ text() }}</span>
            }
        }
    `
})
export class SegmentedFieldPartFixture {
    readonly field = input.required<'date' | 'time'>();
    readonly part = input.required<SegmentPart>();
    readonly text = input.required<string>();
    readonly projected = input(false);
}
