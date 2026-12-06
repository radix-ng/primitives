import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { LucideCheck, LucideDynamicIcon, LucideMinus } from '@lucide/angular';
import {
    RdxCheckboxButtonDirective,
    RdxCheckboxGroupDirective,
    RdxCheckboxIndicatorDirective,
    RdxCheckboxIndicatorPresenceDirective,
    RdxCheckboxRootDirective
} from '@radix-ng/primitives/checkbox';
import { injectId } from '@radix-ng/primitives/core';

/**
 * `rdxCheckboxGroup` holds the array of checked values. Each child participates by its `value`, and
 * the checkbox marked `parent` becomes a "select all" whose state (checked / indeterminate /
 * unchecked) is derived from `allValues` — no manual wiring.
 *
 * Try the parent from a partial selection: it cycles partial → all → none → back to your partial
 * selection, instead of a flat all/none toggle.
 */
@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'checkbox-group-example',
    imports: [
        RdxCheckboxGroupDirective,
        RdxCheckboxRootDirective,
        RdxCheckboxButtonDirective,
        RdxCheckboxIndicatorDirective,
        RdxCheckboxIndicatorPresenceDirective,
        LucideDynamicIcon,
        LucideCheck
    ],
    template: `
        <div
            class="flex flex-col items-start gap-1"
            #group="rdxCheckboxGroup"
            [(value)]="value"
            [allValues]="all"
            rdxCheckboxGroup
            aria-label="Fruits"
        >
            <div class="flex items-center gap-2">
                <div parent rdxCheckboxRoot>
                    <button class="demo-choice size-4" [id]="id + 'all'" rdxCheckboxButton>
                        <svg
                            class="shrink-0"
                            *rdxCheckboxIndicatorPresence
                            [lucideIcon]="group.parentState() === 'indeterminate' ? minusIcon : checkIcon"
                            rdxCheckboxIndicator
                            size="16"
                        />
                    </button>
                </div>
                <label class="text-foreground text-sm" [attr.for]="id + 'all'">Select all</label>
            </div>

            <div class="ms-4 flex flex-col items-start gap-1">
                @for (item of items; track item.value) {
                    <div class="flex items-center gap-2">
                        <div [value]="item.value" rdxCheckboxRoot>
                            <button class="demo-choice size-4" [id]="id + item.value" rdxCheckboxButton>
                                <svg
                                    class="shrink-0"
                                    *rdxCheckboxIndicatorPresence
                                    rdxCheckboxIndicator
                                    size="16"
                                    lucideCheck
                                />
                            </button>
                        </div>
                        <label class="text-foreground text-sm" [attr.for]="id + item.value">
                            {{ item.label }}
                        </label>
                    </div>
                }
            </div>
        </div>
    `
})
export class CheckboxGroupExample {
    protected readonly id = injectId('checkbox-group-');
    protected readonly minusIcon = LucideMinus;
    protected readonly checkIcon = LucideCheck;
    protected readonly items = [
        { value: 'apples', label: 'Apples' },
        { value: 'bananas', label: 'Bananas' },
        { value: 'cherries', label: 'Cherries' }
    ];

    protected readonly all = this.items.map((item) => item.value);

    value = signal<string[]>(['apples']);
}
