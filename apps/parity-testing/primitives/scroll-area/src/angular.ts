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
import { bothAxes, items, measureOverflow, resize, rtl, scenario } from './contract';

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
            [class.both-axes]="bothAxes || growing()"
            [class.wide-frame]="wide()"
            [class.short-track]="scenario === 'short-track'"
            [class.snap]="scenario === 'snap' || scenario === 'remove-thumb'"
            [attr.dir]="direction"
            [dir]="direction"
            rdxScrollAreaRoot
        >
            <div class="viewport" data-testid="viewport" rdxScrollAreaViewport>
                <div rdxScrollAreaContent>
                    @for (item of resize && !growing() ? items.slice(0, 1) : items; track item) {
                        <div class="item">{{ item }}</div>
                    }
                </div>
                @if (measureOverflow) {
                    <span class="overflow-probe" data-testid="default-distance"></span>
                    <span class="overflow-probe inherit-distance" data-testid="explicit-distance"></span>
                }
            </div>
            <div class="track" data-testid="vertical-track" rdxScrollAreaScrollbar>
                @if (showThumb()) {
                    <div class="thumb" data-testid="vertical-thumb" rdxScrollAreaThumb></div>
                }
            </div>
            <div
                class="track"
                [keepMounted]="resize"
                data-testid="horizontal-track"
                orientation="horizontal"
                rdxScrollAreaScrollbar
            >
                <div class="thumb" data-testid="horizontal-thumb" rdxScrollAreaThumb></div>
            </div>
            <div class="corner" data-testid="corner" rdxScrollAreaCorner></div>
        </div>
        <input aria-label="After" />
        @if (resize) {
            <button (click)="growing.set(!growing())" type="button">Toggle content size</button>
            <button (click)="wide.set(!wide())" type="button">Toggle viewport width</button>
        }
        @if (scenario === 'remove-thumb') {
            <button (click)="showThumb.set(false)" type="button">Remove thumb</button>
        }
    `
})
class ScrollAreaFixture {
    protected readonly bothAxes = bothAxes;
    protected readonly direction = rtl ? 'rtl' : 'ltr';
    protected readonly items = items;
    protected readonly measureOverflow = measureOverflow;
    protected readonly resize = resize;
    protected readonly wide = signal(false);
    protected readonly growing = signal(false);
    protected readonly scenario = scenario;
    protected readonly showThumb = signal(true);
}

void bootstrapApplication(ScrollAreaFixture, { providers: [provideZonelessChangeDetection()] });
