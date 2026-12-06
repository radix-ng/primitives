# Radio Group — Default

> One example from the [Radio Group](../components/radio.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

A radio group with labels, hidden native inputs and an animated indicator.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectId } from '@radix-ng/primitives/core';
import {
    RdxRadioGroupDirective,
    RdxRadioIndicatorDirective,
    RdxRadioIndicatorPresenceDirective,
    RdxRadioItemDirective,
    RdxRadioItemInputDirective
} from '@radix-ng/primitives/radio';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'radio-default-example',
    template: `
        <form>
            <div
                class="flex flex-col items-start gap-1"
                [aria-labelledby]="labelId + 'heading'"
                rdxRadioRoot
                name="density"
            >
                <div class="text-foreground text-sm font-bold" [id]="labelId + 'heading'">View density</div>
                @for (option of options; track option.value) {
                    <label class="flex items-center gap-2">
                        <span
                            class="demo-choice size-4 rounded-full motion-safe:transition-colors motion-safe:duration-150"
                            [value]="option.value"
                            [aria-labelledby]="labelId + '-' + option.value"
                            rdxRadioItem
                        >
                            <span
                                class="size-2 rounded-full bg-current data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:transition-opacity motion-safe:duration-150"
                                *rdxRadioIndicatorPresence
                                rdxRadioIndicator
                            ></span>
                            <input rdxRadioItemInput />
                        </span>
                        <span class="text-foreground text-sm" [id]="labelId + '-' + option.value">
                            {{ option.label }}
                        </span>
                    </label>
                }
            </div>
        </form>
    `,
    imports: [
        RdxRadioItemDirective,
        RdxRadioItemInputDirective,
        RdxRadioIndicatorDirective,
        RdxRadioIndicatorPresenceDirective,
        RdxRadioGroupDirective
    ]
})
export class RadioDefaultComponent {
    protected readonly labelId = injectId('radio-density-label-');
    protected readonly options = [
        { value: 'default', label: 'Default' },
        { value: 'comfortable', label: 'Comfortable' },
        { value: 'compact', label: 'Compact' }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
