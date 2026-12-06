# Checkbox — Indeterminate

> One example from the [Checkbox](../components/checkbox.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

`indeterminate` is a presentation input. A click or Space requests the opposite of the checked value.
To clear the mixed state after an accepted edit, update the value bound to `[indeterminate]` in your
`onCheckedChange` handler. Replace any `[(indeterminate)]` binding with that pattern.

```typescript
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { LucideCheck, LucideDynamicIcon, LucideMinus } from '@lucide/angular';
import {
    RdxCheckboxButtonDirective,
    RdxCheckboxIndicatorDirective,
    RdxCheckboxIndicatorPresenceDirective,
    RdxCheckboxInputDirective,
    RdxCheckboxRootDirective
} from '@radix-ng/primitives/checkbox';
import { injectId } from '@radix-ng/primitives/core';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'checkbox-indeterminate-example',
    imports: [
        RdxCheckboxRootDirective,
        RdxCheckboxButtonDirective,
        RdxCheckboxIndicatorDirective,
        RdxCheckboxIndicatorPresenceDirective,
        LucideDynamicIcon,
        RdxCheckboxInputDirective,
        JsonPipe
    ],
    template: `
        <div class="flex items-center gap-2">
            <div
                [controlledChecked]="checked()"
                [indeterminate]="indeterminate()"
                (onCheckedChange)="checked.set($event.checked); indeterminate.set(false)"
                rdxCheckboxRoot
            >
                <button class="demo-choice size-4" [id]="id" rdxCheckboxButton>
                    <svg
                        class="shrink-0"
                        *rdxCheckboxIndicatorPresence
                        [lucideIcon]="icon()"
                        rdxCheckboxIndicator
                        size="16"
                    />
                </button>
                <input rdxCheckboxInput />
            </div>
            <label class="text-foreground text-sm" [attr.for]="id">I'm a checkbox</label>
        </div>

        <section class="text-muted-foreground mt-3 text-sm">
            <p>checked:&nbsp;{{ checked() | json }}</p>
            <p>indeterminate:&nbsp;{{ indeterminate() | json }}</p>
        </section>

        <button class="demo-button demo-button-primary mt-3 h-9 px-4" (click)="toggleIndeterminate()" type="button">
            Toggle Indeterminate state
        </button>
    `
})
export class CheckboxIndeterminate {
    protected readonly id = injectId('checkbox-indeterminate-');
    readonly checked = model<boolean>(false);
    readonly indeterminate = model<boolean>(false);

    // `checked` and `indeterminate` are orthogonal; the mixed state takes visual priority.
    readonly icon = computed(() => (this.indeterminate() ? LucideMinus : LucideCheck));

    toggleIndeterminate() {
        this.indeterminate.update((value) => !value);
    }
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` when an example imports it.
