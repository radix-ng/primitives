# Radio Group — Disabled

> One example from the [Radio Group](../components/radio.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

A disabled radio group ignores user interaction and exposes disabled state attributes to all items.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
    RdxRadioGroupDirective,
    RdxRadioIndicatorDirective,
    RdxRadioItemDirective,
    RdxRadioItemInputDirective
} from '@radix-ng/primitives/radio';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'radio-disabled-example',
    template: `
        <div
            class="flex flex-col items-start gap-1"
            [value]="'comfortable'"
            rdxRadioRoot
            name="density-disabled"
            disabled
            aria-label="View density"
        >
            <label class="flex items-center gap-2">
                <span class="demo-choice size-4 rounded-full" rdxRadioItem value="default">
                    <span class="size-2 rounded-full bg-current data-unchecked:hidden" rdxRadioIndicator></span>
                    <input rdxRadioItemInput />
                </span>
                <span class="text-muted-foreground text-sm">Default</span>
            </label>
            <label class="flex items-center gap-2">
                <span class="demo-choice size-4 rounded-full" rdxRadioItem value="comfortable">
                    <span class="size-2 rounded-full bg-current data-unchecked:hidden" rdxRadioIndicator></span>
                    <input rdxRadioItemInput />
                </span>
                <span class="text-muted-foreground text-sm">Comfortable</span>
            </label>
            <label class="flex items-center gap-2">
                <span class="demo-choice size-4 rounded-full" rdxRadioItem value="compact">
                    <span class="size-2 rounded-full bg-current data-unchecked:hidden" rdxRadioIndicator></span>
                    <input rdxRadioItemInput />
                </span>
                <span class="text-muted-foreground text-sm">Compact</span>
            </label>
        </div>
    `,
    imports: [RdxRadioItemDirective, RdxRadioItemInputDirective, RdxRadioIndicatorDirective, RdxRadioGroupDirective]
})
export class RadioDisabledComponent {}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
