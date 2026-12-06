import {
    afterRenderEffect,
    booleanAttribute,
    computed,
    Directive,
    ElementRef,
    inject,
    input,
    linkedSignal,
    model,
    numberAttribute,
    output,
    signal,
    Signal,
    untracked
} from '@angular/core';
import {
    BooleanInput,
    createCancelableChangeEventDetails,
    createContext,
    getActiveElement,
    NumberInput,
    RdxCancelableChangeEventDetails,
    RdxFormUiControlBase,
    RdxFormValueControl,
    watch
} from '@radix-ng/primitives/core';
import { RdxPointerDownOutside } from '@radix-ng/primitives/dismissable-layer';
import { composedContains } from '@radix-ng/primitives/focus-scope';

export type EditableActivationMode = 'focus' | 'dblclick' | 'none';
export type EditableSubmitMode = 'blur' | 'enter' | 'none' | 'both';
export type RdxEditableValueChangeReason = 'submit' | 'blur' | 'none';
export type RdxEditableValueChangeEventDetails = RdxCancelableChangeEventDetails<RdxEditableValueChangeReason>;

export interface RdxEditableValueChangeEvent {
    value: string;
    eventDetails: RdxEditableValueChangeEventDetails;
}

type EditableFocusTarget = 'preview' | 'trigger';

export interface EditableRootContext {
    disabled: Signal<boolean>;
    readonly: Signal<boolean>;
    canEdit: Signal<boolean>;
    displayValid: Signal<boolean | null>;
    touchedState: Signal<boolean>;
    dirtyState: Signal<boolean>;
    inputValue: Signal<string>;
    previewText: Signal<string>;
    placeholder: Signal<string>;
    placeholderShown: Signal<boolean>;
    isEditing: Signal<boolean>;
    isEmpty: Signal<boolean>;
    submitMode: Signal<EditableSubmitMode>;
    activationMode: Signal<EditableActivationMode>;
    maxLength: Signal<number | undefined>;
    required: Signal<boolean>;
    selectOnFocus: Signal<boolean>;
    autoResize: Signal<boolean>;
    edit(event?: Event): void;
    cancel(event?: Event): void;
    submit(event?: Event): void;
    setDraft(value: string): void;
    canActivateOnFocus(): boolean;
    registerFocusTarget(target: EditableFocusTarget, element: HTMLElement): () => void;
}

export const [injectEditableRootContext, provideEditableRootContext] = createContext<EditableRootContext>(
    'EditableRoot',
    'components/editable'
);

/**
 * Owns an inline editing session and its committed Angular form value.
 * @group Components
 */
@Directive({
    selector: '[rdxEditableRoot]',
    exportAs: 'rdxEditableRoot',
    providers: [provideEditableRootContext(() => inject(RdxEditableRoot))],
    hostDirectives: [RdxPointerDownOutside],
    host: {
        '(focusin)': 'onFocusIn()',
        '(focusout)': 'onFocusOut($event)',
        '(keydown)': 'onEscape($event)'
    }
})
export class RdxEditableRoot extends RdxFormUiControlBase implements RdxFormValueControl<string | undefined> {
    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    private readonly pointerDownOutside = inject(RdxPointerDownOutside);

    /** The committed text. Supports [(value)] and Angular Signal Forms. */
    readonly value = model<string>();

    /** @ignore */
    readonly invalidState = this.formUi.invalidState;
    /** @ignore */
    readonly touchedState = this.formUi.touchedState;
    /** @ignore */
    readonly dirtyState = this.formUi.dirtyState;

    /** One-time seed when the initial value is undefined. */
    readonly defaultValue = input<string>();
    readonly placeholder = input('Enter text...');
    readonly disabled = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly readonly = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly selectOnFocus = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly submitMode = input<EditableSubmitMode>('blur');
    readonly maxLength = input<number | undefined, NumberInput>(undefined, {
        transform: (value) => {
            const length = numberAttribute(value);
            return Number.isInteger(length) && length >= 0 ? length : undefined;
        }
    });
    /** Start editing on initial render when the editor is enabled and writable. */
    readonly startWithEditMode = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly activationMode = input<EditableActivationMode>('focus');
    readonly autoResize = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    readonly required = input<boolean, BooleanInput>(false, { transform: booleanAttribute });
    /** Cancelable request emitted before a submitted draft is committed. */
    readonly onValueChange = output<RdxEditableValueChangeEvent>();

    /** @ignore */
    readonly canEdit = computed(() => !this.disabled() && !this.readonly(), { debugName: 'RdxEditableRoot.canEdit' });
    private readonly editing = linkedSignal<boolean, boolean>({
        source: this.canEdit,
        computation: (canEdit, previous) => canEdit && (previous?.value ?? untracked(this.startWithEditMode)),
        debugName: 'RdxEditableRoot.editing'
    });
    readonly isEditing = this.editing.asReadonly();
    private readonly draft = linkedSignal(
        () => {
            this.isEditing();
            return this.value() ?? '';
        },
        { debugName: 'RdxEditableRoot.draft' }
    );
    readonly inputValue = this.draft.asReadonly();
    readonly isEmpty = computed(() => !this.value());
    readonly placeholderShown = computed(() => !this.isEditing() && this.isEmpty());
    /** The visible preview text, or the sizing text while an auto-resizing input is open. */
    readonly previewText = computed(() => {
        const text = this.autoResize() && this.isEditing() ? this.inputValue() : this.value();
        return text || this.placeholder();
    });

    private readonly focusTargets = {
        preview: signal<HTMLElement | null>(null),
        trigger: signal<HTMLElement | null>(null)
    };
    private readonly focusOnExit = signal<EditableFocusTarget | null>(null);
    private editOrigin: EditableFocusTarget = 'preview';
    private suppressFocusActivation = false;
    private outsideFocusHandled = false;

    constructor() {
        super();
        watch([], () => {
            const seed = this.defaultValue();
            if (this.value() === undefined && seed !== undefined) this.value.set(seed);
        });
        watch([this.isEditing], ([editing]) => {
            this.pointerDownOutside.enabled = editing;
        });
        this.pointerDownOutside.pointerDownOutside.subscribe((event) => this.handleDismiss(event));

        afterRenderEffect(() => {
            const target = this.focusOnExit();
            if (target === null || this.isEditing()) return;
            this.focusOnExit.set(null);
            const document = this.element.ownerDocument;
            const active = getActiveElement(document);
            if (active && active !== document.body && !composedContains(this.element, active)) return;
            if (!this.canEdit()) return;
            const trigger = this.focusTargets.trigger();
            const preview = this.activationMode() !== 'none' ? this.focusTargets.preview() : null;
            const destination = target === 'trigger' ? (trigger ?? preview) : (preview ?? trigger);
            this.suppressFocusActivation = true;
            destination?.focus({ preventScroll: true });
            this.suppressFocusActivation = false;
        });
    }

    /** @ignore */
    canActivateOnFocus(): boolean {
        return !this.suppressFocusActivation;
    }

    /** @ignore */
    registerFocusTarget(target: EditableFocusTarget, element: HTMLElement): () => void {
        const ref = this.focusTargets[target];
        ref.set(element);
        return () => {
            if (ref() === element) ref.set(null);
        };
    }

    /** @ignore */
    setDraft(value: string): void {
        if (this.isEditing() && this.canEdit()) this.draft.set(value);
    }

    /** Begin a new edit session. */
    edit(event?: Event): void {
        if (!this.canEdit() || this.isEditing() || event?.defaultPrevented) return;
        this.focusOnExit.set(null);
        this.outsideFocusHandled = false;
        this.editOrigin = event?.currentTarget === this.focusTargets.trigger() ? 'trigger' : 'preview';
        this.editing.set(true);
    }

    /** Discard the draft and restore focus within the editor. */
    cancel(event?: Event): void {
        if (this.isEditing() && !event?.defaultPrevented) this.finish(true);
    }

    /** Request a commit and restore focus within the editor on acceptance. */
    submit(event?: Event): void {
        if (event?.defaultPrevented) return;
        this.commit(event ? 'submit' : 'none', event, true);
    }

    override reset(): void {
        super.reset();
        this.focusOnExit.set(null);
        this.editing.set(false);
        this.draft.set(this.value() ?? '');
    }

    protected onFocusIn(): void {
        this.outsideFocusHandled = false;
    }

    protected onFocusOut(event: FocusEvent): void {
        // A null related target also occurs when WebKit clicks an internal action button.
        // The outside-press listener handles pointer dismissal in that case.
        const target = event.relatedTarget;
        if (!this.outsideFocusHandled && target instanceof Node && !composedContains(this.element, target)) {
            this.handleDismiss(event);
        }
    }

    protected onEscape(event: KeyboardEvent): void {
        if (
            event.key !== 'Escape' ||
            !this.isEditing() ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229
        )
            return;
        this.cancel(event);
        event.preventDefault();
        event.stopPropagation();
    }

    private handleDismiss(event: Event): void {
        if (!this.isEditing() || event.defaultPrevented) return;
        this.outsideFocusHandled = true;
        const mode = this.submitMode();
        if (mode === 'blur' || mode === 'both') this.commit('blur', event, false);
        else this.finish(false);
    }

    private commit(reason: RdxEditableValueChangeReason, event: Event | undefined, restoreFocus: boolean): void {
        if (!this.isEditing() || !this.canEdit()) return;
        const value = this.inputValue();
        const trigger =
            reason === 'submit' && event?.currentTarget instanceof HTMLElement ? event.currentTarget : undefined;
        const { eventDetails } = createCancelableChangeEventDetails(
            reason,
            event ?? new Event('editable.value-change'),
            trigger
        );
        this.onValueChange.emit({ value, eventDetails });
        if (eventDetails.isCanceled() || !this.canEdit() || !this.isEditing()) return;
        const changed = (this.value() ?? '') !== value;
        this.value.set(value);
        if (changed) this.formUi.markDirty();
        this.finish(restoreFocus);
    }

    private finish(restoreFocus: boolean): void {
        this.editing.set(false);
        this.formUi.markAsTouched();
        this.focusOnExit.set(restoreFocus ? this.editOrigin : null);
    }
}
