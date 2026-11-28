import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxScrollAreaContent,
    RdxScrollAreaCorner,
    RdxScrollAreaRoot,
    RdxScrollAreaScrollbar,
    RdxScrollAreaThumb,
    RdxScrollAreaViewport
} from '@radix-ng/primitives/scroll-area';
import { bothAxes, items, rtl, scenario } from './contract';

@Component({
    selector: 'parity-scroll-area',
    imports: [
        RdxScrollAreaContent,
        RdxScrollAreaCorner,
        RdxScrollAreaRoot,
        RdxScrollAreaScrollbar,
        RdxScrollAreaThumb,
        RdxScrollAreaViewport
    ],
    template: `
        <input aria-label="Before" />
        <div
            class="frame"
            [class.both-axes]="bothAxes"
            [class.short-track]="scenario === 'short-track'"
            [class.snap]="scenario === 'snap' || scenario === 'remove-thumb'"
            [attr.dir]="direction"
            [dir]="direction"
            rdxScrollAreaRoot
        >
            <div class="viewport" data-testid="viewport" rdxScrollAreaViewport>
                <div rdxScrollAreaContent>
                    @for (item of items; track item) {
                        <div class="item">{{ item }}</div>
                    }
                </div>
            </div>
            <div class="track" data-testid="vertical-track" rdxScrollAreaScrollbar>
                @if (showThumb()) {
                    <div class="thumb" data-testid="vertical-thumb" rdxScrollAreaThumb></div>
                }
            </div>
            <div class="track" data-testid="horizontal-track" orientation="horizontal" rdxScrollAreaScrollbar>
                <div class="thumb" data-testid="horizontal-thumb" rdxScrollAreaThumb></div>
            </div>
            <div class="corner" data-testid="corner" rdxScrollAreaCorner></div>
        </div>
        <input aria-label="After" />
        @if (scenario === 'remove-thumb') {
            <button (click)="showThumb.set(false)" type="button">Remove thumb</button>
        }
    `
})
class ScrollAreaFixture {
    protected readonly bothAxes = bothAxes;
    protected readonly direction = rtl ? 'rtl' : 'ltr';
    protected readonly items = items;
    protected readonly scenario = scenario;
    protected readonly showThumb = signal(true);
}

void bootstrapApplication(ScrollAreaFixture, { providers: [provideZonelessChangeDetection()] });
