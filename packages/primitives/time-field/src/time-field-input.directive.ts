import { computed, Directive, effect, ElementRef, inject, input, signal, WritableSignal } from '@angular/core';
import { DateValue } from '@internationalized/date';
import { isNullish, SegmentPart, useDateField } from '@radix-ng/primitives/core';
import { injectTimeFieldsRootContext } from './time-field-context.token';
import { timeFieldSegments } from './time-field-segments';

const hostManagedAttrs = new Set(['contenteditable', 'style']);

@Directive({
    selector: '[rdxTimeFieldInput]',
    host: {
        '[attr.contenteditable]': 'disabled() || readonly() ? false : part() !== "literal"',
        '[style.caret-color]': 'part() !== "literal" ? "transparent" : undefined',
        '[attr.data-rdx-date-field-segment]': 'part()',
        '[attr.aria-disabled]': 'disabled() ? "true" : undefined',
        '[attr.data-disabled]': 'disabled() ? "" : undefined',
        '[attr.data-invalid]': 'displayValid() === false ? "" : undefined',
        '[attr.aria-invalid]': 'displayValid() === false ? true : undefined',

        '(mousedown)': 'part() !== "literal" && handleSegmentClick($event)',
        '(keydown)': 'part() !== "literal" && handleSegmentKeydown($event)',
        '(focus)': 'part() !== "literal" && onFocus($event)',
        '(focusout)': 'part() !== "literal" && onFocusOut()'
    }
})
export class RdxTimeFieldInputDirective {
    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

    /**
     * The host element of this segment. Consumed by the root to collect focusable
     * segments in DOM order.
     * @ignore
     */
    readonly element: HTMLElement = this.el.nativeElement;

    private readonly rootContext = injectTimeFieldsRootContext();

    /**
     * The part of the date to render
     * `'hour' | 'minute' | 'second' | 'dayPeriod' | 'literal' | 'timeZoneName'`
     */
    readonly part = input<SegmentPart>();

    /**
     * @ignore
     */
    readonly disabled = computed(() => this.rootContext.disabled());

    /**
     * @ignore
     */
    readonly readonly = computed(() => this.rootContext.readonly());

    /**
     * @ignore
     */
    readonly isInvalid = computed(() => this.rootContext.invalidState());

    /** @ignore Tri-state display validity from the root (gated by an enclosing Field). */
    readonly displayValid = computed(() => this.rootContext.displayValid());

    /**
     * @ignore
     */
    readonly hasLeftFocus = signal<boolean>(true);

    /**
     * @ignore
     */
    readonly lastKeyZero = signal<boolean>(false);

    private readonly fieldData = computed(() => {
        return useDateField({
            hasLeftFocus: this.hasLeftFocus,
            lastKeyZero: this.lastKeyZero,
            placeholder: this.rootContext.convertedPlaceholder as unknown as WritableSignal<DateValue>,
            hourCycle: this.rootContext.hourCycle(),
            segmentValues: this.rootContext.segmentValues,
            formatter: this.rootContext.formatter(),
            part: <SegmentPart>this.part(),
            disabled: this.rootContext.disabled,
            readonly: this.rootContext.readonly,
            modelValue: this.rootContext.convertedModelValue as unknown as WritableSignal<DateValue>,
            focusNext: this.rootContext.focusNext,
            step: this.rootContext.step$
        });
    });

    private readonly attributes = computed(() => this.fieldData().attributes());
    private appliedAttrs = new Set<string>();

    /**
     * @ignore
     */
    handleSegmentClick: (e: Event) => void;

    /**
     * @ignore
     */
    handleSegmentKeydown: (e: Event) => void;

    constructor() {
        timeFieldSegments.register(this);

        effect(() => {
            const { handleSegmentClick, handleSegmentKeydown } = this.fieldData();
            this.handleSegmentKeydown = handleSegmentKeydown as (e: Event) => void;
            this.handleSegmentClick = handleSegmentClick as (e: Event) => void;
        });

        effect(() => {
            const element = this.el.nativeElement;
            const next = new Set<string>();
            for (const [attr, value] of Object.entries(this.attributes())) {
                if (hostManagedAttrs.has(attr) || isNullish(value)) continue;
                element.setAttribute(attr, String(value));
                next.add(attr);
            }
            for (const attr of this.appliedAttrs) {
                if (!next.has(attr)) element.removeAttribute(attr);
            }
            this.appliedAttrs = next;
        });
    }

    /**
     * @ignore
     */
    onFocus(e: Event) {
        this.rootContext.setFocusedElement(e.target as HTMLElement);
    }

    /**
     * @ignore
     */
    onFocusOut() {
        this.hasLeftFocus.set(true);
    }
}
