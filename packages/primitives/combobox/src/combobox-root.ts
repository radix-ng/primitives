import {
    booleanAttribute,
    computed,
    Directive,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    isDevMode,
    model,
    numberAttribute,
    OnChanges,
    output,
    signal,
    SimpleChanges,
    untracked
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
    AcceptableValue,
    BooleanInput,
    createCancelableChangeEventDetails,
    createContext,
    createFloatingRootContext,
    itemToStringLabel as defaultItemToStringLabel,
    Direction,
    isNullish,
    isItemEqualToValue as itemsEqual,
    ItemValueComparator,
    provideFloatingRootContext,
    provideFloatingTree,
    RdxCancelableChangeEventDetails,
    RdxFloatingRootContext,
    RdxFormUiControlBase,
    RdxFormUiTouchTarget,
    RdxFormValueControl,
    serializeNativeFormValue,
    useNativeFormControl,
    watch
} from '@radix-ng/primitives/core';
import { injectDirection } from '@radix-ng/primitives/direction-provider';
import { injectFieldRootContext } from '@radix-ng/primitives/field';
import { RdxPopper } from '@radix-ng/primitives/popper';
import {
    ComboboxEngine,
    ComboboxFilter,
    ComboboxHighlightReason,
    ComboboxInputLayout,
    ComboboxItemHighlightedDetails,
    ComboboxItemRef,
    RdxComboboxCollection,
    useComboboxEngine
} from './combobox-engine';

export type RdxComboboxSelectionMode = 'single' | 'multiple' | 'none';

// Angular's template type constructor supplies `any` for an unbound optional input.
type ShorthandComboboxValue<Item, Multiple extends BooleanInput> = unknown extends Multiple
    ? Item
    : Multiple extends false | null | undefined | 'false'
      ? Item
      : string extends Multiple
        ? Item | Item[]
        : Item[];

/** A single item or array of items according to the selection mode, with `null` for no selection. */
export type ComboboxValue<
    Item extends AcceptableValue = AcceptableValue,
    Multiple extends BooleanInput = boolean,
    Mode extends RdxComboboxSelectionMode | undefined = undefined
> =
    | (unknown extends Mode
          ? ShorthandComboboxValue<Item, Multiple>
          : Mode extends 'multiple'
            ? Item[]
            : Mode extends 'single' | 'none'
              ? Item
              : ShorthandComboboxValue<Item, Multiple>)
    | null;

export type { RdxComboboxCollection, RdxComboboxGroupData } from './combobox-engine';

export type RdxComboboxOpenChangeReason =
    | 'trigger-press'
    | 'input-press'
    | 'list-navigation'
    | 'input-change'
    | 'input-clear'
    | 'item-press'
    | 'outside-press'
    | 'focus-out'
    | 'escape-key'
    | 'close-press'
    | 'cancel-open'
    | 'none';

export type RdxComboboxOpenChangeEventDetails = RdxCancelableChangeEventDetails<RdxComboboxOpenChangeReason>;

export interface RdxComboboxOpenChange {
    open: boolean;
    reason: RdxComboboxOpenChangeReason;
    event: Event;
    trigger: HTMLElement | undefined;
    eventDetails: RdxComboboxOpenChangeEventDetails;
}

interface RdxComboboxOpenChangeTransaction {
    payload: RdxComboboxOpenChange;
    eventDetails: RdxComboboxOpenChangeEventDetails;
}

/** Why the selected value changed (Base UI value-change `reason`). */
export type RdxComboboxValueChangeReason = 'item-press' | 'clear-press' | 'chip-remove-press' | 'input-clear' | 'none';

export type RdxComboboxValueChangeEventDetails = RdxCancelableChangeEventDetails<RdxComboboxValueChangeReason>;

/** Payload of {@link RdxComboboxRoot.onValueChange} — cancelable via `eventDetails.cancel()`. */
export type RdxComboboxValueChange<
    Item extends AcceptableValue = AcceptableValue,
    Multiple extends BooleanInput = boolean,
    Mode extends RdxComboboxSelectionMode | undefined = undefined
> = ComboboxValueChangeDetails<ComboboxValue<Item, Multiple, Mode>>;

interface ComboboxValueChangeDetails<Value> {
    value: Value;
    reason: RdxComboboxValueChangeReason;
    eventDetails: RdxComboboxValueChangeEventDetails;
}

/** Payload of {@link RdxComboboxRoot.onInputValueChange} — cancelable via `eventDetails.cancel()`. */
export interface RdxComboboxInputValueChange {
    value: string;
    eventDetails: RdxComboboxValueChangeEventDetails;
}

// Re-exported so consumers (and the autocomplete engine bridge) keep importing these from the
// combobox entry point; the definitions now live with the shared engine.
export type {
    ComboboxFilter,
    ComboboxHighlightReason,
    ComboboxInputLayout,
    ComboboxItemHighlightedDetails,
    ComboboxItemRef
};

// The engine stays private to the root (it owns mutable internals); the context factory — a free
// function, so it can't reach a `private` field — reads it through this registry instead.
const engineRegistry = new WeakMap<object, ComboboxEngine>();

const context = () => {
    const root = inject(RdxComboboxRoot);
    const engine = engineRegistry.get(root)!;
    return {
        listId: engine.listId,
        labelId: engine.labelId,
        registerLabel: engine.registerLabel,
        labelControlElement: engine.labelControlElement,
        setLabelId: (id: string | undefined) => engine.setLabelId(id),
        dir: root.dir,
        value: root.value,
        inputValue: root.inputValue,
        name: root.name,
        form: root.form,
        inputOwnsFormValue: root.inputOwnsFormValue,
        open: root.open,
        present: root.present,
        multiple: root.multiple,
        selectionMode: root.mode,
        disabledState: root.disabledState,
        readonly: root.readOnly,
        requiredState: root.requiredState,
        invalidState: root.invalidState,
        pendingState: root.formUi.pendingState,
        validState: root.formUi.validState,
        touchedState: root.touchedState,
        dirtyState: root.dirtyState,
        openOnInputClick: root.openOnInputClick,
        modal: root.modal,
        virtualized: root.virtualized,
        grid: root.grid,
        filteredItems: engine.filteredItems,
        highlightedItem: engine.highlightedItem,
        highlightedIndex: engine.highlightedIndex,
        activeId: engine.activeId,
        itemId: (index: number) => engine.itemId(index),
        isKeyboardActive: () => engine.isKeyboardActive(),
        setKeyboardActive: (value: boolean) => engine.setKeyboardActive(value),
        renderLifecycle: engine.lifecycle.renderLifecycle,
        registerPresence: engine.lifecycle.registerPresence,
        transitionStatus: engine.transitionStatus,
        registerTransitionElement: engine.registerTransitionElement,
        visibleCount: engine.visibleCount,
        isVisible: (item: ComboboxItemRef) => engine.isVisible(item),
        isSelected: (value: AcceptableValue) => root.isSelected(value),
        registerItem: (item: ComboboxItemRef) => engine.registerItem(item),
        unregisterItem: (item: ComboboxItemRef) => engine.unregisterItem(item),
        highlight: engine.highlight,
        highlightNext: () => engine.highlightNext('keyboard'),
        highlightPrevious: () => engine.highlightPrevious('keyboard'),
        highlightNextColumn: () => engine.highlightNextColumn('keyboard'),
        highlightPreviousColumn: () => engine.highlightPreviousColumn('keyboard'),
        highlightFirst: () => engine.highlightFirst('keyboard'),
        highlightLast: () => engine.highlightLast('keyboard'),
        highlightIndex: (index: number, reason: ComboboxHighlightReason) => engine.highlightIndex(index, reason),
        setHighlight: (item: ComboboxItemRef, reason: ComboboxHighlightReason) => engine.setHighlight(item, reason),
        clearHighlight: (reason?: ComboboxHighlightReason) => engine.clearHighlightState(reason),
        highlightItemOnHover: root.highlightItemOnHover,
        keepHighlight: root.keepHighlight,
        inputGroupElement: engine.inputGroupElement,
        registerInputGroup: engine.registerInputGroup,
        inputElement: engine.inputElement,
        setInputElement: (el: HTMLInputElement | null) => engine.setInputElement(el),
        inputLayout: engine.inputLayout,
        setInputLayout: (layout: ComboboxInputLayout) => engine.setInputLayout(layout),
        openedByTouch: engine.openedByTouch,
        openInteractionType: engine.openInteractionType,
        closeInteractionType: engine.closeInteractionType,
        triggerElement: () => engine.triggerElement,
        recordTriggerPointerType: engine.recordTriggerPointerType,
        popupMounted: engine.popupMounted,
        setPopupMounted: (value: boolean) => engine.setPopupMounted(value),
        registerTrigger: (el: HTMLElement | null) => engine.setTrigger(el),
        focusInput: () => engine.focusInput(),
        openOnInputEdit: (event: Event) => root.openOnInputEdit(event),
        openForBrowse: (reason?: RdxComboboxOpenChangeReason, event?: Event) => root.openForBrowse(reason, event),
        closePopup: (revert = true, reason?: RdxComboboxOpenChangeReason, event?: Event) =>
            root.closePopup(revert, reason, event),
        setInputValue: (value: string, event?: Event) => root.setInputValue(value, event),
        openAndHighlight: (edge: 'first' | 'last', reason?: RdxComboboxOpenChangeReason, event?: Event) =>
            root.openAndHighlight(edge, reason, event),
        navigateByKeyboard: (direction: 1 | -1, event?: Event) => root.navigateByKeyboard(direction, event),
        select: (item: ComboboxItemRef, event?: Event) => root.handleSelect(item, event),
        selectIndex: (index: number, event?: Event) => root.selectIndex(index, event),
        selectHighlighted: (event?: Event) => root.selectHighlighted(event),
        clearSelection: () => root.clearSelection(),
        removeValue: (value: AcceptableValue) => root.removeValue(value),
        removeLastValue: () => root.removeLastValue(),
        registerChipsNav: (fn: (() => boolean) | null) => root.registerChipsNav(fn),
        focusLastChip: () => root.focusLastChip(),
        labelFor: (value: AcceptableValue) => root.labelFor(value),
        markAsTouched: () => root.markAsTouched()
    };
};

export type RdxComboboxRootContext = ReturnType<typeof context>;

export const [injectComboboxRootContext, provideComboboxRootContext] = createContext<RdxComboboxRootContext>(
    'RdxComboboxRootContext',
    'components/combobox'
);

/**
 * `autoHighlight` transform: pass the `'always'` / `'input-change'` string modes through verbatim,
 * coerce everything else as a boolean attribute (so the bare `autoHighlight` attribute reads `true`).
 *
 * Kept as a named module-level function rather than an inline `transform` arrow: compodoc 1.2.1
 * (the metadata source for the API contract and Storybook ArgTypes) hangs parsing an inline arrow
 * combined with explicit generic union type arguments on `input()`. A plain function reference sidesteps it.
 */
function coerceAutoHighlight(value: BooleanInput | 'always' | 'input-change'): boolean | 'always' | 'input-change' {
    return value === 'always' || value === 'input-change' ? value : booleanAttribute(value);
}

/**
 * Root of a Combobox — a filterable select. Owns selection, input text, open state, and the forms
 * integration, and delegates filtering / highlight-model navigation / the open-close transition to the
 * shared {@link useComboboxEngine} (ADR 0014). Exposes everything to the parts through
 * {@link RdxComboboxRootContext}. Implements `ControlValueAccessor`.
 *
 * @group Components
 */
@Directive({
    selector: '[rdxComboboxRoot]',
    exportAs: 'rdxComboboxRoot',
    providers: [
        provideComboboxRootContext(context),
        { provide: NG_VALUE_ACCESSOR, useExisting: RdxComboboxRoot, multi: true },
        // New floating foundation (ADR 0015/0017) — the dismissal capability reads this shared context.
        provideFloatingTree(),
        provideFloatingRootContext(() => inject(RdxComboboxRoot).floatingContext)
    ],
    hostDirectives: [RdxPopper],
    host: {
        '[attr.data-disabled]': 'disabledState() ? "" : undefined'
    }
})
export class RdxComboboxRoot<
    Item extends AcceptableValue = AcceptableValue,
    Multiple extends BooleanInput = false,
    Mode extends RdxComboboxSelectionMode | undefined = undefined
>
    extends RdxFormUiControlBase
    implements ControlValueAccessor, RdxFormValueControl<ComboboxValue<Item, Multiple, Mode>>, OnChanges
{
    private readonly injector = inject(Injector);
    private readonly popper = inject(RdxPopper);
    private readonly field = injectFieldRootContext(true);
    private hasExplicitValue = false;
    private readonly hasExplicitQuery = computed(() => this.inputValueInput() !== undefined);
    private hasDefaultQuery = false;
    private hasCvaValue = false;
    private localSelection: ComboboxValue<Item, Multiple, Mode> | undefined;

    /** Per-popup floating root context (ADR 0015) — `open` / `triggers` / reference for the dismissal engine. */
    readonly floatingContext: RdxFloatingRootContext = createFloatingRootContext({
        ownerDocument: inject(ElementRef).nativeElement.ownerDocument,
        open: () => this.open()
    });

    /** Selected value(s). A single value in single mode, an array in `multiple` mode. */
    readonly value = model<ComboboxValue<NoInfer<Item>, Multiple, Mode>>(null);

    /** Initial value when uncontrolled. */
    readonly defaultValue = input<ComboboxValue<NoInfer<Item>, Multiple, Mode>>();

    /** Controlled input text. When supplied, the parent owns the query and displayed text. */
    readonly inputValueInput = input<string>(undefined, { alias: 'inputValue' });
    private readonly uncontrolledInputValue = signal('');
    /** @ignore The effective input text. */
    readonly inputValue = computed(() => this.inputValueInput() ?? this.uncontrolledInputValue());
    /** Accepted input text requests. Supports `[(inputValue)]`. */
    readonly inputValueChange = output<string>();
    private pendingInputChange?: { value: string; event: Event };

    /** Initial input text when no input value is supplied. Defaults to the selected label in single mode. */
    readonly defaultInputValue = input<string>();

    /** Parent-owned popup state. Leave undefined for an uncontrolled popup. */
    readonly openInput = input<boolean | undefined, BooleanInput>(undefined, {
        alias: 'open',
        transform: (value) => (value === undefined ? undefined : booleanAttribute(value))
    });
    private readonly uncontrolledOpen = signal(false);
    /** @ignore The effective popup state. */
    readonly open = computed(() => this.openInput() ?? this.uncontrolledOpen());

    /** Accepted open requests. Supports two-way binding to `open`. */
    readonly openChange = output<boolean>();

    /** Initial open state when uncontrolled. */
    readonly defaultOpen = input(false, { transform: booleanAttribute });

    /** Whether multiple values can be selected. Shorthand for `selectionMode="multiple"`. */
    readonly multipleInput = input<boolean, Multiple>(false, { alias: 'multiple', transform: booleanAttribute });

    /**
     * Selection behavior. `'single'` / `'multiple'` commit a value; `'none'` filters without
     * selecting (a pure search/command UI). Defaults from the `multiple` shorthand.
     */
    readonly selectionMode = input<Mode>();

    /** Resolved selection mode. */
    readonly mode = computed<RdxComboboxSelectionMode>(
        () => this.selectionMode() ?? (this.multipleInput() ? 'multiple' : 'single')
    );

    /** Whether the combobox is in multiple-selection mode. */
    readonly multiple = computed(() => this.mode() === 'multiple');

    /** Whether the visible text input owns native serialization in filter-only mode. */
    readonly inputOwnsFormValue = computed(() => this.mode() === 'none' && this.engine.inputLayout() !== 'inside');

    /** In `'none'` mode, whether pressing an item fills the input with its label. */
    readonly fillInputOnItemPress = input(true, { transform: booleanAttribute });

    /** Text direction. */
    readonly dirInput = input<Direction | undefined>(undefined, { alias: 'dir' });
    readonly dir = injectDirection(this.dirInput);

    /** Whether the combobox is disabled. */
    readonly disabled = input(false, { transform: booleanAttribute });

    /** Whether the combobox is read-only. Base UI prop name. */
    readonly readOnly = input(false, { transform: booleanAttribute });

    /** Whether a value is required (for forms). */
    readonly required = input(false, { transform: booleanAttribute });

    /** Name used when serializing the committed selection into native `FormData`. */
    readonly name = input<string>();

    /** Id of an external form that owns this control. */
    readonly form = input<string>();

    /** Whether keyboard navigation wraps at the list boundaries. */
    readonly loopFocus = input(true, { transform: booleanAttribute });

    /**
     * Auto-highlight behavior:
     * - `false` (default): never auto-highlight;
     * - `true` (also the bare `autoHighlight` attribute) / `'input-change'`: highlight the first match as the query changes;
     * - `'always'`: keep the first navigable item highlighted whenever the popup is open.
     */
    readonly autoHighlight = input(false, { transform: coerceAutoHighlight });

    /** Resolved auto-highlight mode. */
    readonly autoHighlightMode = computed<'off' | 'input-change' | 'always'>(() => {
        const value = this.autoHighlight();
        if (value === 'always') {
            return 'always';
        }
        if (value === true || value === 'input-change') {
            return 'input-change';
        }
        return 'off';
    });

    /**
     * Whether moving the pointer over an item highlights it. `true` (default) paints `data-highlighted`
     * on hover; `false` suppresses hover-driven highlight entirely, letting CSS `:hover` stay distinct
     * from the `data-highlighted` (keyboard) state. Clicking an item still selects it.
     */
    readonly highlightItemOnHover = input(true, { transform: booleanAttribute });

    /**
     * Whether a pointer-driven highlight is kept when the cursor leaves the list. `false` (default)
     * clears the highlight on pointer-leave; `true` retains the last hovered item highlighted. Keyboard
     * navigation and auto-highlight are unaffected.
     */
    readonly keepHighlight = input(false, { transform: booleanAttribute });

    /** Whether clicking the input opens the popup. */
    readonly openOnInputClick = input(true, { transform: booleanAttribute });

    /** Whether the popup is modal: locks page scroll and makes outside content inert while open. */
    readonly modal = input(false, { transform: booleanAttribute });

    /** Whether selecting an item requests submit of the closest form. */
    readonly submitOnItemClick = input(false, { transform: booleanAttribute });

    /**
     * Filter applied to items against the input query.
     * - `undefined` (default): locale-aware "contains" via {@link useFilter};
     * - a function: custom matching;
     * - `null`: built-in filtering disabled (the consumer controls which items exist).
     */
    readonly filter = input<ComboboxFilter<Item> | null | undefined>(undefined);

    /** Locale for the default `contains` filter's string comparison. Defaults to the runtime locale. */
    readonly locale = input<Intl.LocalesArgument>();

    /** Maximum number of matching items to show. `-1` (default) means no limit. */
    readonly limit = input(-1, { transform: numberAttribute });

    /**
     * The full collection of values or groups with an `items` array. Use the filtered collection
     * when rendering data-driven groups, or the flat filtered values for indexed virtualization.
     */
    readonly items = input<RdxComboboxCollection<Item>>();

    /** Caller-filtered values or groups, including an empty result. */
    readonly filteredItemsInput = input<RdxComboboxCollection<Item>>(undefined, { alias: 'filteredItems' });

    /**
     * Whether the list is externally virtualized — only a window of items is rendered, so navigation
     * runs over {@link items}/{@link filteredItems} by index instead of over mounted DOM elements.
     * Requires {@link items}, and {@link itemToStringLabel} for selection labels/filter text. Disabled
     * items outside the rendered window are not skipped by keyboard navigation.
     */
    readonly virtualized = input(false, { transform: booleanAttribute });

    /**
     * Whether the list is laid out as a 2D grid: `ArrowUp`/`ArrowDown` move between rows (keeping the
     * column), `ArrowLeft`/`ArrowRight` move within a row. Wrap items in `RdxComboboxRow`; the list
     * switches to `role="grid"`. Not supported together with {@link virtualized}.
     */
    readonly grid = input(false, { transform: booleanAttribute });

    /** How item values are compared for equality (a comparator function or an object key). Base UI prop name. */
    readonly isItemEqualToValue = input<ItemValueComparator<Item>>();

    /** Converts a value to its display label. Defaults to the matching item's text. */
    readonly itemToStringLabel = input<(value: Item) => string>();

    /** Converts an item value to the string submitted by a native form. */
    readonly itemToStringValue = input<(value: Item) => string>();

    /** Emits before the selection changes; call `eventDetails.cancel()` to veto it. */
    readonly onValueChange = output<RdxComboboxValueChange<Item, Multiple, Mode>>();

    /** Emits before the input text changes; call `eventDetails.cancel()` to veto it. */
    readonly onInputValueChange = output<RdxComboboxInputValueChange>();

    /** Emits when the popup opens or closes. */
    readonly onOpenChange = output<RdxComboboxOpenChange>();

    /**
     * Emits as the highlight moves, with the item's value, its index in {@link filteredItems}, and the
     * reason. In virtualized mode, use `index` to call the virtualizer's `scrollToIndex`.
     */
    readonly onItemHighlighted = output<ComboboxItemHighlightedDetails<Item>>();

    /** Emits after the open/close transition (including any exit animation) finishes. */
    readonly onOpenChangeComplete = output<boolean>();

    private readonly cvaDisabled = signal(false);
    readonly disabledState = computed(
        () => this.disabled() || this.cvaDisabled() || Boolean(this.field?.disabledState())
    );

    private readonly nativeFormValue = computed(() => (this.mode() === 'none' ? this.inputValue() : this.value()));

    private readonly nativeFormControl = useNativeFormControl({
        name: this.name,
        form: this.form,
        disabled: this.disabledState,
        value: this.nativeFormValue,
        serialize: (value) => this.serializeFormValue(value),
        input: {
            type: () => (this.name() || this.requiredState() ? 'text' : 'hidden'),
            name: () => (this.multiple() ? undefined : this.name()),
            value: () => (this.multiple() ? '' : (this.serializeFormValue(this.nativeFormValue())[0] ?? '')),
            required: () =>
                this.requiredState() && (!this.multiple() || this.serializeFormValue(this.value()).length === 0),
            readOnly: this.readOnly,
            anchor: () => this.formFocusTarget(),
            onFocus: () => this.formFocusTarget()?.focus(),
            onInvalid: () => this.markAsTouched()
        },
        hasNativeControl: this.inputOwnsFormValue,
        syncNativeControl: () => {
            const input = this.engine.inputElement();
            if (input && this.inputOwnsFormValue()) {
                input.value = this.inputValue();
            }
        },
        defaultValue: () =>
            this.mode() === 'none'
                ? this.hasExplicitQuery()
                    ? this.inputValue()
                    : (this.defaultInputValue() ?? this.inputValue())
                : this.initialValue(),
        onReset: (value) => {
            if (this.mode() === 'none') {
                this.setLabel(typeof value === 'string' ? value : '');
                this.formUi.resetInteractionState?.();
                return;
            }
            if (!this.resetNgControl(undefined)) this.writeValue(value as ComboboxValue<Item, Multiple, Mode>);
            this.formUi.resetInteractionState?.();
        }
    });

    readonly requiredState = computed(() => this.required() || Boolean(this.field?.requiredState()));
    /** @ignore */
    readonly invalidState = this.formUi.invalidState;
    readonly pendingState = this.formUi.pendingState;
    readonly validState = this.formUi.validState;
    /** @ignore */
    readonly touchedState = this.formUi.touchedState;
    /** @ignore */
    readonly dirtyState = this.formUi.dirtyState;
    private pendingOpenChange?: { open: boolean; commit: () => void; unmount?: boolean };

    /**
     * Whether the input text is a fresh user query rather than the current selection's label. While
     * `false` (just opened, or showing a selected label), the list is unfiltered so the user can
     * browse; it flips `true` on the first keystroke.
     */
    private readonly typed = signal(false);

    /** The active query: the typed text once the user starts typing, otherwise empty (browse mode). */
    private readonly displayLabel = signal('');
    private readonly query = computed(() =>
        this.typed() || this.inputValue() !== this.displayLabel() ? (this.inputValue() ?? '') : ''
    );
    private readonly externalCollection = computed(() =>
        !this.typed() && this.displayLabel() !== '' && this.query() === '' && this.items() !== undefined
            ? undefined
            : this.filteredItemsInput()
    );

    /** Built-in filtering always applies for combobox (the `none` filter is handled inside the engine). */
    private readonly filteringEnabled = signal(true);

    /** The shared engine: item registry, filtering, highlight navigation, and the open-close transition. */
    private readonly engine: ComboboxEngine<Item> = useComboboxEngine<Item>({
        injector: this.injector,
        listIdPrefix: 'rdx-combobox-list-',
        open: this.open,
        query: this.query,
        filteringEnabled: this.filteringEnabled,
        loopFocus: this.loopFocus,
        autoHighlightMode: this.autoHighlightMode,
        virtualized: this.virtualized,
        items: this.items,
        externalItems: this.externalCollection,
        isItemEqual: (a, b) => itemsEqual(a, b, this.isItemEqualToValue()),
        filter: this.filter,
        locale: this.locale,
        limit: this.limit,
        grid: this.grid,
        rowOf: (element) => element.closest('[rdxComboboxRow]'),
        itemToString: (value) => this.labelFor(value),
        onItemHighlighted: (details) => this.onItemHighlighted.emit(details),
        onOpenChangeComplete: (open) => this.onOpenChangeComplete.emit(open)
    });

    /** The list element id referenced by `aria-controls` / `aria-activedescendant` (engine-backed). */
    get listId() {
        return this.engine.listId;
    }

    /** The currently highlighted item (engine-backed; read by parts and tests). */
    get highlightedItem() {
        return this.engine.highlightedItem;
    }

    /** Number of items the list currently shows (engine-backed). */
    get visibleCount() {
        return this.engine.visibleCount;
    }

    /** The filtered item values an external virtualizer should render (engine-backed). */
    get filteredItems() {
        return this.engine.filteredItems;
    }

    /** Filtered data with group metadata and boundaries preserved. */
    readonly filteredCollection = this.engine.filteredCollection;

    /** Highlighted index into {@link filteredItems} in virtualized mode (engine-backed). */
    get highlightedIndex() {
        return this.engine.highlightedIndex;
    }

    /** The active option's id for `aria-activedescendant` (engine-backed). */
    get activeId() {
        return this.engine.activeId;
    }

    /** @internal Portal mount intent follows logical open and an accepted manual exit hold. */
    readonly present = this.engine.lifecycle.present;

    private onChange?: (value: ComboboxValue<Item, Multiple, Mode>) => void;
    private onTouched?: () => void;

    /** @ignore */
    // eslint-disable-next-line no-restricted-syntax -- Observe initial model binding presence (ADR 0071).
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['value']?.currentValue !== undefined) this.hasExplicitValue = true;
    }

    constructor() {
        super();

        // Part directives cross the DI boundary without the template's item type.
        engineRegistry.set(this, this.engine as unknown as ComboboxEngine);

        // Keep the dismissal reference in sync with the input (the anchor) so a press / focus on it counts
        // as "inside" and never dismisses (ADR 0015).
        effect(() => {
            const input = this.engine.inputElement();
            this.floatingContext.setReferenceElement(
                this.engine.inputLayout() === 'inside' ? this.engine.triggerElement : input
            );
            this.popper.anchorOverride.set(
                this.popper.anchor() ? undefined : (this.engine.defaultAnchor() ?? undefined)
            );
        });

        watch([], () => {
            this.value.set(this.initialValue());
            this.uncontrolledOpen.set(this.defaultOpen());
            const initialQuery = this.defaultInputValue();
            this.hasDefaultQuery = initialQuery !== undefined;
            if (initialQuery !== undefined) this.uncontrolledInputValue.set(initialQuery);
            else this.syncSelectionLabel();
        });
        watch(
            [this.value],
            ([value]) => {
                const local = this.localSelection === value;
                this.localSelection = undefined;
                if (!local && !this.hasExplicitQuery() && !this.hasDefaultQuery) this.syncSelectionLabel();
            },
            { defer: true }
        );
        watch([this.inputValue], ([value]) => {
            const pending = this.pendingInputChange;
            this.pendingInputChange = undefined;
            if (pending?.value === value) this.applyInputEdit(value, pending.event);
        });

        let previousOpen = this.open();
        watch([this.open], ([open]) => {
            if (previousOpen === open) return;
            previousOpen = open;
            const pending = this.pendingOpenChange;
            this.pendingOpenChange = undefined;
            if (pending?.open === open) {
                pending.commit();
                if (pending.unmount) this.engine.lifecycle.unmount();
            } else if (this.openInput() !== undefined) {
                this.engine.setInteractionType(open);
            }
        });

        // Virtualized object values can't be labelled from the DOM (items aren't registered) — without
        // `itemToStringLabel`, selection/revert fall back to a generic label. Warn once in dev.
        if (isDevMode()) {
            let warned = false;
            effect(() => {
                if (warned || !this.virtualized() || this.itemToStringLabel()) {
                    return;
                }
                if (this.engine.sourceItems()?.some((value) => value !== null && typeof value === 'object')) {
                    warned = true;
                    console.warn(
                        '[rdxComboboxRoot] `virtualized` with object item values needs `itemToStringLabel` ' +
                            'to render correct selection labels; falling back to a generic label.'
                    );
                }
            });
        }
    }

    private initialValue(): ComboboxValue<Item, Multiple, Mode> {
        return this.hasExplicitValue || this.hasCvaValue || this.value() !== null
            ? this.value()
            : (this.defaultValue() ?? null);
    }

    private serializeFormValue(value: ComboboxValue<Item> | string): readonly string[] {
        if (this.mode() === 'none') return serializeNativeFormValue(value);
        return serializeNativeFormValue(value as ComboboxValue<Item>, this.itemToStringValue(), {
            multiple: this.multiple()
        });
    }

    private formFocusTarget(): HTMLElement | null {
        return this.engine.inputLayout() === 'inside'
            ? this.engine.triggerElement
            : (this.engine.inputElement() ?? this.engine.triggerElement);
    }

    private syncSelectionLabel(): void {
        if (this.mode() !== 'single' || this.engine.inputLayout() === 'inside') return;
        const value = this.value();
        this.setLabel(value === null ? '' : this.labelFor(value as Item), false);
    }

    /** Opens the popup for browsing (resets the query to "pristine" and selects the input text). */
    openForBrowse(
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('combobox.open-change')
    ): void {
        const opening = !this.open();
        this.setOpen(true, reason, event, () => {
            if (opening) this.typed.set(false);
            if (this.engine.inputLayout() === 'outside') this.engine.selectInputText();
            if (this.autoHighlightMode() === 'always') this.engine.setPendingHighlightEdge('first');
        });
    }

    /** Opens the popup and highlights the given edge once the list mounts. */
    openAndHighlight(
        edge: 'first' | 'last',
        reason: RdxComboboxOpenChangeReason = 'list-navigation',
        event: Event = new Event('combobox.open-change')
    ): void {
        const opening = !this.open();
        this.setOpen(true, reason, event, () => {
            if (opening) this.typed.set(false);
            if (this.engine.inputLayout() === 'outside') this.engine.selectInputText();
            this.engine.setPendingHighlightEdge(edge);
        });
    }

    /**
     * Keyboard list navigation shared by the input and the chips: opens the popup and highlights the
     * leading/trailing edge when closed, otherwise steps the highlight. `direction` is `1` (down) or
     * `-1` (up). Centralized so the input and chip key handlers can't drift apart.
     */
    navigateByKeyboard(direction: 1 | -1, event: Event = new Event('combobox.open-change')): void {
        this.engine.setKeyboardActive(true);
        if (!this.open()) {
            this.openAndHighlight(direction === 1 ? 'first' : 'last', 'list-navigation', event);
        } else if (direction === 1) {
            this.engine.highlightNext();
        } else {
            this.engine.highlightPrevious();
        }
    }

    isSelected(value: Item): boolean {
        if (this.mode() === 'none') {
            return false;
        }
        const current = this.value();
        if (this.multiple()) {
            return Array.isArray(current) && current.some((v) => itemsEqual(v, value, this.isItemEqualToValue()));
        }
        return !isNullish(current) && itemsEqual(current as Item, value, this.isItemEqualToValue());
    }

    /** @internal Request an input-driven opening when the user types. */
    openOnInputEdit(event: Event): void {
        this.engine.openOnInputEdit(() => this.setOpen(true, 'input-change', event));
    }

    setOpen(
        open: boolean,
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('combobox.open-change'),
        onCommit?: () => void
    ): boolean {
        if (open === this.open()) {
            onCommit?.();
            return true;
        }

        if (open && (this.disabledState() || this.readOnly())) {
            return false;
        }

        const transaction = this.engine.lifecycle.prepareOpenChange(open, event);
        const interactionType = this.engine.getInteractionType(event);
        const change = this.createOpenChangeEvent(open, reason, event);
        change.eventDetails.preventUnmountOnClose = transaction.preventUnmountOnClose;
        this.onOpenChange.emit(change.payload);

        if (change.eventDetails.isCanceled()) {
            return false;
        }

        const commit = () => {
            this.engine.setInteractionType(open, interactionType);
            transaction.commit();
            onCommit?.();
        };
        if (this.openInput() === undefined) {
            this.uncontrolledOpen.set(open);
            commit();
        } else {
            this.pendingOpenChange = { open, commit };
        }
        this.openChange.emit(open);
        return true;
    }

    /** Finish a pending close after an external animation. */
    unmount(): void {
        if (this.open() && this.pendingOpenChange?.open === false) {
            this.pendingOpenChange.unmount = true;
            return;
        }
        this.engine.lifecycle.unmount();
    }

    closePopup(
        revert = true,
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('combobox.open-change')
    ): void {
        if (!this.open()) {
            return;
        }

        this.setOpen(false, reason, event, () => {
            this.engine.clearHighlightState();
            if (revert) this.revertInputValue();
            this.markAsTouched();
        });
    }

    /** Updates the input text from user typing (marks the query as a fresh user query). Cancelable. */
    setInputValue(value: string, event: Event = new Event('combobox.input-value-change')): boolean {
        const { eventDetails } = createCancelableChangeEventDetails(
            'none',
            event,
            this.resolveOpenChangeTrigger(event)
        );
        this.onInputValueChange.emit({ value, eventDetails });
        if (eventDetails.isCanceled()) {
            return false;
        }
        const previous = this.inputValue();
        if (this.hasExplicitQuery() && value !== previous) {
            this.pendingInputChange = { value, event };
        } else {
            if (!this.hasExplicitQuery()) this.uncontrolledInputValue.set(value);
            this.applyInputEdit(value, event);
        }
        if (value !== previous) this.inputValueChange.emit(value);
        return true;
    }

    private applyInputEdit(value: string, event: Event): void {
        this.typed.set(true);
        // Base UI: emptying the field clears a single selection — but only when the input is OUTSIDE the
        // popup. With the input inside the popup, the search box and the committed value are independent,
        // so clearing the search must not deselect. (multiple keeps its chips; `none` has no committed
        // value.) The guarded `commitValue` is a no-op when read-only / disabled.
        if (
            value === '' &&
            this.mode() === 'single' &&
            !isNullish(this.value()) &&
            this.engine.inputLayout() !== 'inside'
        ) {
            this.commitValue(null, 'input-clear', event);
        }
        // Auto-highlight the first match as the query changes (deferred so it lands after items mount).
        if (this.autoHighlightMode() !== 'off') {
            this.engine.setPendingHighlightEdge('first');
        }
    }

    /**
     * Sets the input text programmatically (a selection label / revert) — not a user query. Emits
     * `onInputValueChange` for observability but is not vetoable (it is a derived sync, not a user edit).
     */
    private setLabel(value: string, emit = true): void {
        const previous = this.inputValue();
        this.displayLabel.set(value);
        if (!this.hasExplicitQuery() || !emit) this.uncontrolledInputValue.set(value);
        this.typed.set(false);
        if (!emit) return;
        const { eventDetails } = createCancelableChangeEventDetails('none', new Event('combobox.input-value-change'));
        this.onInputValueChange.emit({ value, eventDetails });
        if (value !== previous) this.inputValueChange.emit(value);
    }

    /** Resets the input text to the current selection's label (single mode) or empty. */
    private revertInputValue(emit = true): void {
        if (this.multiple()) {
            this.setLabel('', emit);
            return;
        }
        const current = this.value();
        this.setLabel(isNullish(current) ? '' : this.labelFor(current as Item), emit);
    }

    labelFor(value: Item): string {
        const custom = this.itemToStringLabel();
        if (custom) {
            return custom(value);
        }
        const item = this.engine.orderedItems().find((i) => itemsEqual(i.value(), value, this.isItemEqualToValue()));
        return item ? item.textValue() : defaultItemToStringLabel(value);
    }

    handleSelect(item: ComboboxItemRef<Item>, event: Event = new Event('combobox.item-press')): void {
        if (this.disabledState() || this.readOnly() || item.disabled()) {
            return;
        }
        this.handleSelectValue(item.value(), item.textValue() || this.labelFor(item.value()), event);
    }

    /** Selects the filtered item at `index` (virtualized mode). The label comes from {@link labelFor}. */
    selectIndex(index: number, event: Event = new Event('combobox.item-press')): void {
        if (this.disabledState() || this.readOnly()) {
            return;
        }
        const value = this.engine.filteredItems()[index];
        if (value === undefined) {
            return;
        }
        this.handleSelectValue(value, this.labelFor(value), event);
    }

    /** Commits a selection from a resolved value/label, independent of whether a DOM item exists. */
    private handleSelectValue(value: Item, textValue: string, event: Event = new Event('combobox.item-press')): void {
        // Capture focus *before* emitting `onValueChange` so focus restoration can be skipped when the
        // consumer moves focus in that callback (e.g. focusing an external field after an emoji press).
        const activeBefore = typeof document !== 'undefined' ? document.activeElement : null;

        if (this.mode() === 'none') {
            // No value is committed; `onValueChange` fires as a pointer/keyboard activation signal so
            // command-palette consumers can react (cancelable). Optionally fill the input, then close.
            const { eventDetails } = createCancelableChangeEventDetails(
                'item-press',
                event,
                this.resolveOpenChangeTrigger(event)
            );
            this.onValueChange.emit({
                value: value as ComboboxValue<Item, Multiple, Mode>,
                reason: 'item-press',
                eventDetails
            });
            if (eventDetails.isCanceled()) {
                return;
            }
            if (this.fillInputOnItemPress()) {
                this.setLabel(textValue);
            }
            this.closePopup(false, 'item-press', event);
            this.engine.keepExternalInputFocus(activeBefore);
            this.maybeSubmit();
            return;
        }

        if (this.multiple()) {
            const current = Array.isArray(this.value()) ? [...(this.value() as Item[])] : [];
            const index = current.findIndex((v) => itemsEqual(v, value, this.isItemEqualToValue()));
            if (index === -1) {
                current.push(value);
            } else {
                current.splice(index, 1);
            }
            if (!this.commitValue(current, 'item-press', event)) {
                return;
            }
            this.setLabel('');
            // Keep the input focused for adding more values — unless the consumer moved focus.
            if (typeof document === 'undefined' || document.activeElement === activeBefore) {
                this.engine.focusInput();
            }
        } else {
            if (!this.commitValue(value, 'item-press', event)) {
                return;
            }
            this.setLabel(textValue);
            this.closePopup(false, 'item-press', event);
            this.engine.keepExternalInputFocus(activeBefore);
        }

        this.maybeSubmit();
    }

    /** Requests submit of the closest form when `submitOnItemClick` is enabled. */
    private maybeSubmit(): void {
        if (this.submitOnItemClick()) {
            this.nativeFormControl.requestSubmit();
        }
    }

    selectHighlighted(event: Event = new Event('combobox.item-press')): void {
        if (this.virtualized()) {
            const index = this.engine.highlightedIndex();
            if (index >= 0) {
                this.selectIndex(index, event);
            }
            return;
        }
        const item = this.engine.highlightedItem();
        if (item) {
            this.handleSelect(item, event);
        }
    }

    clearSelection(): void {
        // Read-only / disabled comboboxes are not user-mutable (Base UI blocks Clear here too).
        if (this.disabledState() || this.readOnly()) {
            return;
        }
        // In `none` mode there is no committed value to clear — only the input text. Otherwise reset
        // the selection. Also drop any highlight (Base UI resets the active/selected indices here).
        if (this.mode() !== 'none') {
            if (!this.commitValue(this.multiple() ? [] : null, 'clear-press')) return;
        }
        this.setLabel('');
        this.engine.clearHighlightState();
        this.engine.focusInput();
    }

    removeValue(value: Item): void {
        if (!this.multiple() || !Array.isArray(this.value())) {
            return;
        }
        const next = (this.value() as Item[]).filter((v) => !itemsEqual(v, value, this.isItemEqualToValue()));
        this.commitValue(next, 'chip-remove-press');
    }

    removeLastValue(): void {
        if (!this.multiple() || !Array.isArray(this.value())) {
            return;
        }
        const current = this.value() as Item[];
        if (current.length > 0) {
            this.commitValue(current.slice(0, -1), 'chip-remove-press');
        }
    }

    focusInput(): void {
        this.engine.focusInput();
    }

    private chipsFocusLast: (() => boolean) | null = null;

    /** Registered by `RdxComboboxChips` so the input can hand keyboard focus to the chips. */
    registerChipsNav(fn: (() => boolean) | null): void {
        this.chipsFocusLast = fn;
    }

    /** Moves focus to the last chip, if any. Returns whether a chip was focused. */
    focusLastChip(): boolean {
        return this.chipsFocusLast?.() ?? false;
    }

    /** @ignore Bridge the CVA `onTouched` so `markAsTouched()` also notifies Reactive/template forms. */
    protected override formUiTouchTarget(): RdxFormUiTouchTarget {
        return { markAsTouched: () => this.onTouched?.() };
    }

    markAsTouched(): void {
        this.field?.setTouched(true);
        this.formUi.markAsTouched();
    }

    /**
     * The single guarded value-mutation point for all user-driven changes (selection toggle, Clear,
     * chip removal, Backspace). Read-only / disabled comboboxes never mutate here — programmatic form
     * writes go through {@link writeValue}, which is intentionally not guarded. (ADR 0014, Finding 1.)
     */
    private commitValue(
        value: ComboboxValue<Item>,
        reason: RdxComboboxValueChangeReason = 'none',
        event: Event = new Event('combobox.value-change')
    ): boolean {
        if (this.disabledState() || this.readOnly()) {
            return false;
        }
        const { eventDetails } = createCancelableChangeEventDetails(
            reason,
            event,
            this.resolveOpenChangeTrigger(event)
        );
        // The runtime mode determines the selection shape used by callers of this method.
        const selection = value as ComboboxValue<Item, Multiple, Mode>;
        this.onValueChange.emit({ value: selection, reason, eventDetails });
        if (eventDetails.isCanceled()) {
            return false;
        }
        if (selection !== this.value()) this.localSelection = selection;
        this.value.set(selection);
        this.formUi.markDirty();
        this.onChange?.(selection);
        return true;
    }

    private createOpenChangeEvent(
        open: boolean,
        reason: RdxComboboxOpenChangeReason,
        event: Event
    ): RdxComboboxOpenChangeTransaction {
        const change = createCancelableChangeEventDetails(reason, event, this.resolveOpenChangeTrigger(event));

        return {
            payload: {
                open,
                reason,
                event: change.eventDetails.event,
                trigger: change.eventDetails.trigger,
                eventDetails: change.eventDetails
            },
            eventDetails: change.eventDetails
        };
    }

    private resolveOpenChangeTrigger(event: Event): HTMLElement | undefined {
        const target = event.target;

        if (target instanceof HTMLElement) {
            return target;
        }

        return this.engine.triggerElement ?? this.engine.inputElement() ?? undefined;
    }

    // ControlValueAccessor
    writeValue(value: ComboboxValue<Item, Multiple, Mode>): void {
        this.hasCvaValue = true;
        untracked(() => {
            this.value.set(value);
            // A programmatic form write (including reset) must keep the visible text aligned with the
            // committed selection. User commits already set the exact item text and do not echo through
            // this CVA callback; this path handles form-owned writes only.
            this.revertInputValue(false);
        });
    }

    registerOnChange(fn: (value: ComboboxValue<Item, Multiple, Mode>) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.cvaDisabled.set(isDisabled);
    }
}
