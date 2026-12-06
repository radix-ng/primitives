# Checkbox — Keep mounted

> One example from the [Checkbox](../components/checkbox.md) index — imports, anatomy, and links to the API and styling contracts are there.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

The indicator leaves the DOM after its exit animation finishes. Reopening during the exit
retains its existing view. To retain the unchecked view, use
`*rdxCheckboxIndicatorPresence="{ keepMounted: true }"` in place of the former `keepMounted`
attribute on the indicator.

```typescript
import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { LucideCheck as Check, LucideDynamicIcon } from '@lucide/angular';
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
    selector: 'checkbox-keep-mounted-example',
    imports: [
        RdxCheckboxRootDirective,
        RdxCheckboxButtonDirective,
        RdxCheckboxIndicatorDirective,
        RdxCheckboxIndicatorPresenceDirective,
        RdxCheckboxInputDirective,
        LucideDynamicIcon,
        JsonPipe
    ],
    template: `
        <div class="flex items-center gap-2">
            <div [controlledChecked]="checked()" (onCheckedChange)="checked.set($event.checked)" rdxCheckboxRoot>
                <button
                    class="demo-choice size-4 motion-safe:transition-colors motion-safe:duration-150"
                    [id]="id"
                    rdxCheckboxButton
                >
                    <svg
                        class="shrink-0 data-ending-style:opacity-0 data-starting-style:opacity-0 data-unchecked:opacity-0 motion-safe:transition-opacity motion-safe:duration-150"
                        *rdxCheckboxIndicatorPresence="{ keepMounted: true }"
                        [lucideIcon]="Check"
                        rdxCheckboxIndicator
                        size="16"
                    />
                </button>
                <input rdxCheckboxInput />
            </div>
            <label class="text-foreground text-sm" [attr.for]="id">I'm a checkbox</label>
        </div>

        <section class="text-muted-foreground mt-3 text-sm">
            <p>checked state:&nbsp;{{ checked() | json }}</p>
        </section>
    `
})
export class CheckboxKeepMountedExample {
    protected readonly id = injectId('checkbox-presence-');
    readonly checked = model<boolean>(false);
    protected readonly Check = Check;
}
```

[Example setup](../guides/styling.md#copy-an-example-into-your-app)

## Example files

Install `@lucide/angular` when an example imports it.
