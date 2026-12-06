import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import {
    RdxProgressIndicatorDirective,
    RdxProgressLabelDirective,
    RdxProgressRootDirective,
    RdxProgressTrackDirective,
    RdxProgressValueDirective
} from '@radix-ng/primitives/progress';

const progressSteps = [12, 28, 44, 60, 76, 92, 100] as const;

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'progress-linear',
    imports: [
        RdxProgressRootDirective,
        RdxProgressLabelDirective,
        RdxProgressValueDirective,
        RdxProgressTrackDirective,
        RdxProgressIndicatorDirective
    ],
    template: `
        <div
            class="text-foreground grid w-60 max-w-full grid-cols-[minmax(0,1fr)_auto] gap-2 text-sm"
            [value]="progress()"
            rdxProgressRoot
        >
            <span rdxProgressLabel>Upload progress</span>
            <span class="text-end tabular-nums" rdxProgressValue></span>

            <div class="demo-progress-track col-span-2 h-1" rdxProgressTrack>
                <div
                    class="bg-primary h-full motion-safe:transition-[width] motion-safe:duration-(--progress-transition-duration)"
                    rdxProgressIndicator
                ></div>
            </div>
        </div>
    `
})
export class ProgressLinearComponent {
    private readonly destroyRef = inject(DestroyRef);

    protected readonly progress = signal<(typeof progressSteps)[number]>(progressSteps[0]);

    constructor() {
        let stepIndex = 0;
        const interval = window.setInterval(() => {
            stepIndex = (stepIndex + 1) % progressSteps.length;
            this.progress.set(progressSteps[stepIndex]);
        }, 900);

        this.destroyRef.onDestroy(() => window.clearInterval(interval));
    }
}
