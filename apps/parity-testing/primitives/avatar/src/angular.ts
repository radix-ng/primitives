import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import {
    RdxAvatarFallbackDirective,
    RdxAvatarImageDirective,
    RdxAvatarRootDirective
} from '@radix-ng/primitives/avatar';
import '../../../../radix-storybook/.storybook/main.css';
import { initialSrc, installProbe, mode } from './contract';

@Component({
    selector: 'parity-avatar',
    imports: [RdxAvatarRootDirective, RdxAvatarImageDirective, RdxAvatarFallbackDirective],
    template: `
        <button (click)="src.set('/avatar-fixture/replaced.svg')" type="button">Replace image</button>
        <img src="/avatar-fixture/eager.svg" width="32" height="32" alt="Eager control" />
        @if (mode === 'lazy-scroll') {
            <div class="h-[12000px]"></div>
        }
        <span class="relative inline-grid size-8" data-testid="avatar" rdxAvatarRoot>
            <img
                class="absolute inset-0"
                [src]="src()"
                [attr.loading]="mode === 'lazy-scroll' ? 'lazy' : 'eager'"
                (onLoadingStatusChange)="probe.statuses.push($event)"
                data-testid="image"
                width="32"
                height="32"
                alt="Ada"
                rdxAvatarImage
            />
            <span data-testid="fallback" rdxAvatarFallback>A</span>
        </span>
    `
})
class AngularAvatar {
    protected readonly mode = mode;
    protected readonly src = signal(initialSrc);
    protected readonly probe = installProbe();
}

void bootstrapApplication(AngularAvatar, { providers: [provideZonelessChangeDetection()] });
