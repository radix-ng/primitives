import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxAvatarFallbackDirective,
    RdxAvatarImageDirective,
    RdxAvatarRootDirective
} from '@radix-ng/primitives/avatar';

@Component({
    selector: 'app-avatar',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RdxAvatarRootDirective, RdxAvatarImageDirective, RdxAvatarFallbackDirective],
    template: `
        <span rdxAvatarRoot>
            <img
                src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2732%27 height=%2732%27%3E%3Crect width=%2732%27 height=%2732%27/%3E%3C/svg%3E"
                loading="lazy"
                width="32"
                height="32"
                alt="Ada"
                rdxAvatarImage
            />
            <span rdxAvatarFallback>A</span>
        </span>
    `
})
export default class Page {}
