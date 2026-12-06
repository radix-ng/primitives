# Progress — Custom range

> One example from the [Progress](../components/progress.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Use `min` and `max` to set the range. Use `locale` and `format` for localized number formatting, or
`valueLabel` for a custom display function.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxProgressIndicatorDirective,
    RdxProgressLabelDirective,
    RdxProgressRootDirective,
    RdxProgressTrackDirective,
    RdxProgressValueDirective
} from '@radix-ng/primitives/progress';

@Component({
    host: { class: 'contents' },
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'rdx-progress-custom-range-example',
    imports: [
        RdxProgressIndicatorDirective,
        RdxProgressLabelDirective,
        RdxProgressRootDirective,
        RdxProgressTrackDirective,
        RdxProgressValueDirective
    ],
    template: `
        <div
            class="text-foreground grid w-60 max-w-full grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm"
            [value]="value"
            [min]="min"
            [max]="max"
            [valueLabel]="valueLabel"
            rdxProgressRoot
        >
            <span rdxProgressLabel>Transfer</span>
            <span class="text-end tabular-nums" rdxProgressValue></span>

            <div class="demo-progress-track col-span-2 h-1" rdxProgressTrack>
                <div class="bg-primary h-full" rdxProgressIndicator></div>
            </div>
        </div>
    `
})
export class ProgressCustomRangeStory {
    protected readonly value = 750;
    protected readonly min = 500;
    protected readonly max = 1000;
    protected readonly valueLabel = (value: number, min: number, max: number) => `${value - min} of ${max - min} MB`;
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
