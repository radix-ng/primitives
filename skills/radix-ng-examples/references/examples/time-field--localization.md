# Time Field — Localization

> One example from the [Time Field](../components/time-field.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

`locale` drives segment order, separators, and the numbering system.

```typescript
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { injectId } from '@radix-ng/primitives/core';
import { RdxTimeFieldInputDirective, RdxTimeFieldRootDirective } from '@radix-ng/primitives/time-field';

interface LocaleExample {
    readonly id: string;
    readonly label: string;
    readonly locale: string;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'time-field-localization-example',
    imports: [RdxTimeFieldRootDirective, RdxTimeFieldInputDirective],
    template: `
        <div class="flex flex-col gap-4">
            @for (example of locales; track example.id) {
                <div class="flex flex-col items-start gap-1">
                    <span class="demo-label" [id]="labelId + example.id">{{ example.label }}</span>
                    <div
                        class="demo-segmented-field h-8 max-w-full px-2"
                        #root="rdxTimeFieldRoot"
                        [locale]="example.locale"
                        [attr.aria-labelledby]="labelId + example.id"
                        granularity="second"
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
export class TimeFieldLocalizationExample {
    protected readonly labelId = injectId('time-field-localization-label-');
    protected readonly locales: LocaleExample[] = [
        { id: 'locale-en', label: 'English (en)', locale: 'en' },
        { id: 'locale-ja', label: 'Japanese (ja)', locale: 'ja' },
        { id: 'locale-fa', label: 'Persian (fa-IR)', locale: 'fa-IR' },
        { id: 'locale-zh', label: 'Taiwan (zh-TW)', locale: 'zh-TW' }
    ];
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)
