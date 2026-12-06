# Progress — Indeterminate

> One example from the [Progress](../components/progress.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

Use `null` when the current value is unknown. Non-finite values also produce indeterminate progress.
The centered indicator pulses when motion is enabled and stays visible with reduced motion.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxProgressIndicatorDirective,
    RdxProgressLabelDirective,
    RdxProgressRootDirective,
    RdxProgressTrackDirective
} from '@radix-ng/primitives/progress';

@Component({
    host: { class: 'contents' },
    changeDetection: ChangeDetectionStrategy.OnPush,
    selector: 'rdx-progress-indeterminate-example',
    imports: [
        RdxProgressIndicatorDirective,
        RdxProgressLabelDirective,
        RdxProgressRootDirective,
        RdxProgressTrackDirective
    ],
    template: `
        <div class="text-foreground flex w-60 max-w-full flex-col gap-2 text-sm" [value]="null" rdxProgressRoot>
            <span rdxProgressLabel>Preparing upload</span>

            <div class="demo-progress-track h-1" rdxProgressTrack>
                <div
                    class="bg-primary mx-auto h-full w-1/3 motion-safe:data-indeterminate:animate-pulse"
                    rdxProgressIndicator
                ></div>
            </div>
        </div>
    `
})
export class ProgressIndeterminateStory {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
