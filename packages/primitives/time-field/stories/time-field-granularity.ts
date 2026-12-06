import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Granularity, injectId } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-granularity-example',
    imports: [RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col gap-4">
            @for (granularity of granularities; track granularity) {
                <div class="flex flex-col items-start gap-1">
                    <span class="demo-label capitalize" [id]="labelId + granularity">
                        {{ granularity }}
                    </span>
                    <div
                        class="demo-segmented-field h-8 max-w-full px-2"
                        #root="rdxTimeFieldRoot"
                        [granularity]="granularity"
                        [attr.aria-labelledby]="labelId + granularity"
                        rdxTimeFieldRoot
                    >
                        @for (item of root.segmentContents(); track $index) {
                            @if (item.part === 'literal') {
                                <span
                                    class="text-muted-foreground shrink-0 whitespace-pre"
                                    [part]="item.part"
                                    [textContent]="item.value"
                                    rdxTimeFieldInput
                                ></span>
                            } @else {
                                <div class="demo-field-segment min-w-[3ch] px-1" [part]="item.part" rdxTimeFieldInput>
                                    {{ item.value }}
                                </div>
                            }
                        }
                    </div>
                </div>
            }
        </div>
    `
})
export class TimeFieldGranularityExample {
    protected readonly labelId = injectId('time-field-granularity-label-');
    protected readonly granularities: Granularity[] = ['hour', 'minute', 'second'];
}
