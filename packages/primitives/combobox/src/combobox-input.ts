import {
    afterNextRender,
    booleanAttribute,
    computed,
    DestroyRef,
    Directive,
    ElementRef,
    inject,
    Injector,
    input
} from '@angular/core';
import { BooleanInput, injectId, rdxPlatform } from '@radix-ng/primitives/core';
import { RdxFloatingInsideElement } from '@radix-ng/primitives/dismissable-layer';
import { injectFieldRootContext } from '@radix-ng/primitives/field';
import { RdxPopperAnchor } from '@radix-ng/primitives/popper';
import { RdxComboboxPositioner } from './combobox-positioner';
import { injectComboboxRootContext } from './combobox-root';

const attr = (value: boolean) => (value ? '' : undefined);

/**
 * The combobox text input. Holds DOM focus at all times; the highlighted option is referenced via
 * `aria-activedescendant`. Integrates with Field for labeling, description, and validation state.
 *
 * @group Components
 */
@Directive({
    selector: 'input[rdxComboboxInput]',
    exportAs: 'rdxComboboxInput',
    hostDirectives: [RdxPopperAnchor, RdxFloatingInsideElement],
    host: {
        role: 'combobox',
        autocomplete: 'off',
        'aria-autocomplete': 'list',
        '[attr.id]': 'id()',
        '[attr.aria-haspopup]': 'rootContext.grid() ? "grid" : "listbox"',
        '[attr.aria-expanded]': 'rootContext.open()',
        '[attr.aria-controls]': 'rootContext.listId',
        '[attr.aria-labelledby]': 'labelledBy()',
        '[attr.aria-activedescendant]': 'rootContext.activeId()',
        '[attr.aria-describedby]': 'describedBy()',
        '[attr.aria-invalid]': 'displayValid() === false ? "true" : undefined',
        '[attr.aria-required]': 'requiredState() ? "true" : undefined',
        '[attr.aria-disabled]': 'disabledState() ? "true" : undefined',
        '[attr.disabled]': 'disabledState() ? "" : undefined',
        '[attr.readonly]': 'rootContext.readonly() ? "" : undefined',
        '[attr.required]': 'rootContext.inputOwnsFormValue() && requiredState() ? "" : undefined',
        '[attr.name]': 'rootContext.inputOwnsFormValue() ? rootContext.name() : undefined',
        '[attr.form]': 'rootContext.form()',
        '[value]': 'rootContext.inputValue()',
        '[attr.data-popup-open]': 'dataAttr(rootContext.open())',
        '[attr.data-list-empty]': 'dataAttr(rootContext.visibleCount() === 0)',
        '[attr.data-placeholder]': 'dataAttr(isEmptyValue())',
        '[attr.data-invalid]': 'dataAttr(displayValid() === false)',
        '[attr.data-valid]': 'dataAttr(displayValid() === true)',
        '[attr.data-disabled]': 'dataAttr(disabledState())',
        '[attr.data-required]': 'dataAttr(requiredState())',
        '[attr.data-touched]': 'dataAttr(touchedState())',
        '[attr.data-dirty]': 'dataAttr(dirtyState())',
        '[attr.data-filled]': 'dataAttr(filledState())',
        '[attr.data-focused]': 'dataAttr(focusedState())',
        '(input)': 'onInput($event)',
        '(click)': 'onClick($event)',
        '(focus)': 'onFocus()',
        '(blur)': 'onBlur()',
        '(keydown)': 'onKeydown($event)',
        '(compositionstart)': 'onCompositionStart()',
        '(compositionend)': 'onCompositionEnd($event)'
    }
})
export class RdxComboboxInput {
    protected readonly rootContext = injectComboboxRootContext();
    private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
    private readonly injector = inject(Injector);
    private readonly fieldRootContext = injectFieldRootContext(true);
    protected readonly labelledBy = computed(() => this.fieldRootContext?.labelId() ?? this.rootContext.labelId());

    /** The input id; Field labels and descriptions reference it for accessible relationships. */
    readonly id = input(injectId('rdx-combobox-input-'));

    /** Marks the input as invalid independently of any Field state. */
    readonly invalid = input<boolean, BooleanInput>(false, { transform: booleanAttribute });

    /**
     * Tri-state *displayed* validity: the enclosing Field's gated `validState` when inside a `rdxFieldRoot`
     * (so a field whose `validationMode` defers display (e.g. `onBlur`) keeps the input neutral until revealed), else the input's
     * own binary invalidity.
     */
    protected readonly displayValid = computed<boolean | null>(() => {
        if (this.fieldRootContext) {
            return this.fieldRootContext.validState();
        }
        const rootValid = this.rootContext.validState();
        if (rootValid === null) {
            return null;
        }
        return this.invalid() ? false : rootValid;
    });
    protected readonly disabledState = computed(
        () => this.rootContext.disabledState() || Boolean(this.fieldRootContext?.disabledState())
    );
    protected readonly requiredState = computed(
        () => this.rootContext.requiredState() || Boolean(this.fieldRootContext?.requiredState())
    );
    protected readonly touchedState = computed(
        () => this.rootContext.touchedState() || Boolean(this.fieldRootContext?.touchedState())
    );
    protected readonly dirtyState = computed(
        () => this.rootContext.dirtyState() || Boolean(this.fieldRootContext?.dirtyState())
    );
    protected readonly filledState = computed(
        () => !this.isEmptyValue() || Boolean(this.fieldRootContext?.filledState())
    );
    protected readonly focusedState = computed(() => Boolean(this.fieldRootContext?.focusedState()));

    protected readonly isEmptyValue = computed(() => {
        const value = this.rootContext.value();
        if (Array.isArray(value)) {
            return value.length === 0;
        }
        return value === null || value === undefined;
    });

    protected readonly describedBy = computed(() => {
        if (!this.fieldRootContext) {
            return undefined;
        }
        const ids = [...this.fieldRootContext.descriptionIds(), ...this.fieldRootContext.errorIds()];
        return ids.length ? ids.join(' ') : undefined;
    });

    constructor() {
        this.rootContext.setInputElement(this.element);
        // Report the layout (Base UI's `inputInsidePopup`): a positioner ancestor means the input lives
        // inside the popup (e.g. a command palette), so the Trigger becomes the focusable
        // `role="combobox"`; otherwise the input is the tab stop and the Trigger is a `tabindex="-1"` toggle.
        this.rootContext.setInputLayout(inject(RdxComboboxPositioner, { optional: true }) ? 'inside' : 'outside');

        afterNextRender(() => {
            this.fieldRootContext?.setControlId(this.id());
        });

        inject(DestroyRef).onDestroy(() => {
            if (this.rootContext.inputElement() === this.element) {
                this.rootContext.setInputElement(null);
            }
        });
    }

    /** Whether an IME composition is in progress (CJK). While composing, don't filter or select. */
    protected composing = false;

    /**
     * Whether IME composition is in progress, combining our own `compositionstart` bookkeeping with
     * the event's native flag. Always `false` on Android: predictive-text keyboards there (Samsung's,
     * for one) report a composition for ordinary typing, so honoring it would stall filtering for the
     * whole session (Base UI `ComboboxInput`).
     */
    protected isComposing(nativeIsComposing: boolean | undefined): boolean {
        return !rdxPlatform.os.android && (this.composing || Boolean(nativeIsComposing));
    }

    onInput(event: Event): void {
        // Defer filtering until the composition ends so intermediate IME text doesn't filter/select.
        if (this.isComposing((event as InputEvent).isComposing)) {
            return;
        }
        this.commitInput((event.target as HTMLInputElement).value, event);
    }

    onCompositionStart(): void {
        if (rdxPlatform.os.android) {
            return;
        }
        this.composing = true;
    }

    onCompositionEnd(event: CompositionEvent): void {
        this.composing = false;
        this.commitInput((event.target as HTMLInputElement).value, event);
    }

    private commitInput(value: string, event: Event): void {
        if (!this.rootContext.setInputValue(value, event)) {
            this.element.value = this.rootContext.inputValue();
            return;
        }
        // An ignored controlled edit leaves the signal unchanged, so Angular's host binding
        // does not rewrite the native value. Wait for parent bindings before restoring it.
        if (this.rootContext.inputValue() !== value) {
            afterNextRender(
                {
                    write: () => {
                        if (!this.composing) this.element.value = this.rootContext.inputValue();
                    }
                },
                { injector: this.injector }
            );
        }
        // Base UI: clearing the field closes the popup only when the input is OUTSIDE it (and doesn't
        // open on click). When the input lives inside the popup, emptying the search must keep the popup
        // open (closing it would dismiss the field the user is typing in); otherwise typing (including
        // down to empty in browse mode) opens it.
        if (value === '' && !this.rootContext.openOnInputClick() && this.rootContext.inputLayout() !== 'inside') {
            this.rootContext.closePopup(false, 'input-clear', event);
        } else if (!this.rootContext.open() && value.trim() !== '') {
            // Base UI opens on input only for a non-empty trimmed value — whitespace alone won't open it.
            this.rootContext.openOnInputEdit(event);
        }
    }

    onClick(event: MouseEvent): void {
        if (this.rootContext.openOnInputClick()) {
            this.rootContext.openForBrowse('input-press', event);
        }
    }

    onFocus(): void {
        this.fieldRootContext?.setFocused(true);
    }

    onBlur(): void {
        this.fieldRootContext?.setFocused(false);
        this.fieldRootContext?.setTouched(true);
        // Notify Signal Forms (touched model + touch output) the control was touched.
        this.rootContext.markAsTouched();
    }

    onKeydown(event: KeyboardEvent): void {
        // Don't interfere with IME composition or text-editing shortcuts / range selection. Shift+Arrows
        // and modified Home/End keep moving/extending the caret; Ctrl/Meta combos stay browser shortcuts.
        // (Plain Home/End navigate the grid below, but only in `grid` mode.)
        if (this.isComposing(event.isComposing)) {
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
            return;
        }

        const open = this.rootContext.open();

        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                this.rootContext.navigateByKeyboard(1, event);
                break;
            case 'ArrowUp':
                event.preventDefault();
                this.rootContext.navigateByKeyboard(-1, event);
                break;
            case 'Enter':
                if (open) {
                    const hasHighlight = this.rootContext.virtualized()
                        ? this.rootContext.highlightedIndex() >= 0
                        : this.rootContext.highlightedItem() !== null;
                    if (hasHighlight) {
                        // Select the highlighted item (and prevent an accidental form submit).
                        event.preventDefault();
                        this.rootContext.selectHighlighted(event);
                    } else {
                        // Nothing highlighted: just close, and let the form submit.
                        this.rootContext.closePopup(true, 'none', event);
                    }
                }
                break;
            case 'Escape':
                if (open) {
                    // Close the popup, reverting the in-progress query; keep the selection.
                    event.preventDefault();
                    this.rootContext.closePopup(true, 'escape-key', event);
                } else if (!this.rootContext.popupMounted()) {
                    // Base UI: Escape on a closed combobox clears the input text and the selection
                    // (`clearSelection` resets both, a no-op while read-only / disabled). Guard on
                    // `popupMounted`: the input's own Escape handler (the `open` branch above) already set
                    // `open()` false when this same Escape just closed an open popup — in that case the
                    // popup is still mounted (exiting) and we must not also clear.
                    this.rootContext.clearSelection();
                }
                break;
            case 'Tab':
                // Tab dismisses a real popup and lets focus move on. With no popup mounted (an always-open
                // inline layout) Tab must NOT close — it just moves focus on. Guard on `popupMounted`.
                if (open && this.rootContext.popupMounted()) {
                    this.rootContext.closePopup(true, 'none', event);
                }
                break;
            case 'ArrowRight':
                // In a grid, the horizontal arrows move within a row.
                if (open && this.rootContext.grid()) {
                    event.preventDefault();
                    this.rootContext.setKeyboardActive(true);
                    this.rootContext.highlightNextColumn();
                    break;
                }
                this.maybeStepIntoChips('ArrowRight', event);
                break;
            case 'ArrowLeft':
                if (open && this.rootContext.grid()) {
                    event.preventDefault();
                    this.rootContext.setKeyboardActive(true);
                    this.rootContext.highlightPreviousColumn();
                    break;
                }
                this.maybeStepIntoChips('ArrowLeft', event);
                break;
            case 'Home':
                // In a grid the search box is a filter, so Home/End jump to the first/last cell rather
                // than moving the caret (outside a grid they keep their native text-editing behavior).
                if (open && this.rootContext.grid()) {
                    event.preventDefault();
                    this.rootContext.setKeyboardActive(true);
                    this.rootContext.highlightFirst();
                }
                break;
            case 'End':
                if (open && this.rootContext.grid()) {
                    event.preventDefault();
                    this.rootContext.setKeyboardActive(true);
                    this.rootContext.highlightLast();
                }
                break;
            case 'Backspace':
                if (this.rootContext.multiple() && this.element.value === '') {
                    this.rootContext.removeLastValue();
                }
                break;
        }
    }

    /**
     * From the very start of the input in `multiple` mode, step into the chips. The key that points
     * toward the chips is direction-aware: `ArrowLeft` in LTR, `ArrowRight` in RTL.
     */
    private maybeStepIntoChips(key: 'ArrowLeft' | 'ArrowRight', event: KeyboardEvent): void {
        const towardChips = this.rootContext.dir() === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
        if (
            key === towardChips &&
            this.rootContext.multiple() &&
            this.element.selectionStart === 0 &&
            this.element.selectionEnd === 0 &&
            this.rootContext.focusLastChip()
        ) {
            event.preventDefault();
        }
    }

    protected readonly dataAttr = attr;
}
