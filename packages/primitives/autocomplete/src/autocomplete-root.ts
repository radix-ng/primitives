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
    linkedSignal,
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
    ComboboxFilter,
    ComboboxHighlightReason,
    ComboboxInputLayout,
    ComboboxItemHighlightedDetails,
    ComboboxItemRef,
    provideComboboxRootContext,
    RdxComboboxCollection,
    RdxComboboxGroupData,
    RdxComboboxOpenChange,
    RdxComboboxOpenChangeReason,
    RdxComboboxRootContext,
    useComboboxEngine
} from '@radix-ng/primitives/combobox';
import {
    AcceptableValue,
    BooleanInput,
    createCancelableChangeEventDetails,
    createFloatingRootContext,
    itemToStringLabel as defaultItemToStringLabel,
    Direction,
    isItemEqualToValue as itemsEqual,
    ItemValueComparator,
    provideFloatingRootContext,
    provideFloatingTree,
    RdxCancelableChangeEventDetails,
    rdxDevWarning,
    RdxFloatingRootContext,
    RdxFormUiControlBase,
    RdxFormUiTouchTarget,
    RdxFormValueControl,
    serializeNativeFormValue,
    useNativeFormControl,
    watch
} from '@radix-ng/primitives/core';
import { injectDirection } from '@radix-ng/primitives/direction-provider';
import { RdxPopper } from '@radix-ng/primitives/popper';

/** The shared engine instance shape (the `ComboboxEngine` type is not part of combobox's public API). */
type ComboboxEngine<Item extends AcceptableValue = AcceptableValue> = ReturnType<typeof useComboboxEngine<Item>>;

/** A data group with item values and any metadata the template needs. */
export type RdxAutocompleteGroupData<Item extends AcceptableValue = AcceptableValue> = RdxComboboxGroupData<Item>;

/** A flat list of values, or a list of groups with an items array. */
export type RdxAutocompleteCollection<Item extends AcceptableValue = AcceptableValue> = RdxComboboxCollection<Item>;

/**
 * Autocomplete filtering / inline-completion behavior, mirroring Base UI's `mode`:
 * - `'list'` (default): items are filtered by the query; the input text never changes from the active item.
 * - `'both'`: items are filtered **and** the input is inline-completed from the active item.
 * - `'inline'`: items are static (not filtered) but the input is inline-completed from the active item.
 * - `'none'`: items are static and the input is never changed from the active item.
 */
export type AutocompleteMode = 'list' | 'both' | 'inline' | 'none';

/**
 * A custom filter predicate, matching Base UI's signature: the item's raw value (the object for object
 * items), the query, and an `itemToString` resolver. Value-first lets one filter match strings and
 * objects alike (fuzzy / multi-key). The same shape as the shared combobox engine's `ComboboxFilter`.
 */
export type AutocompleteFilter<Item extends AcceptableValue = AcceptableValue> = ComboboxFilter<Item>;

/** Why the input value changed, mirroring Base UI's `onValueChange` details. */
export type AutocompleteChangeReason = 'input-change' | 'item-press' | 'input-clear' | 'none';

/** Payload of {@link RdxAutocompleteRoot.onValueChange}: the new value and why it changed. */
export interface AutocompleteValueChangeDetails {
    /** The new input value. */
    value: string;
    /** What caused the change (e.g. skip `'item-press'` to avoid overwriting an external value). */
    reason: AutocompleteChangeReason;
    /** Cancelable details — call `eventDetails.cancel()` to veto the change. */
    eventDetails: RdxCancelableChangeEventDetails<AutocompleteChangeReason>;
}

/** Re-exported for consumers: the highlight reason and payload shape are shared with the combobox engine. */
export type {
    ComboboxHighlightReason as AutocompleteHighlightReason,
    ComboboxItemHighlightedDetails as AutocompleteItemHighlightedDetails
} from '@radix-ng/primitives/combobox';

// The engine stays private to the root; the context factory (a free function) reads it through this registry.
const engineRegistry = new WeakMap<object, ComboboxEngine>();

/**
 * Builds the {@link RdxComboboxRootContext} the autocomplete parts consume. Autocomplete reuses the
 * combobox parts (List, Popup, Positioner, Item, …) verbatim, so it provides the exact combobox context
 * shape — configured for a single-value, `selectionMode: 'none'` control whose value **is** the input
 * string. The shared engine supplies registry / filtering / highlight / inline; the root supplies the
 * string-value semantics. Autocomplete-specific parts (mode, inline, grid) inject {@link RdxAutocompleteRoot}.
 */
const context = (): RdxComboboxRootContext => {
    const root = inject(RdxAutocompleteRoot);
    const engine = engineRegistry.get(root)!;
    return {
        listId: engine.listId,
        labelId: engine.labelId,
        registerLabel: engine.registerLabel,
        labelControlElement: engine.labelControlElement,
        setLabelId: (id: string | undefined) => engine.setLabelId(id),
        dir: root.dir,
        value: root.value,
        inputValue: root.displayValue,
        name: root.name,
        form: root.form,
        inputOwnsFormValue: root.inputOwnsFormValue,
        open: root.open,
        present: root.present,
        multiple: root.alwaysFalse,
        selectionMode: root.noneMode,
        disabledState: root.disabledState,
        readonly: root.readOnly,
        requiredState: root.requiredState,
        openOnInputClick: root.openOnInputClick,
        modal: root.modal,
        virtualized: root.virtualized,
        grid: root.grid,
        invalidState: root.invalidState,
        pendingState: root.formUi.pendingState,
        validState: root.formUi.validState,
        touchedState: root.touchedState,
        dirtyState: root.dirtyState,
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
        isSelected: (value: AcceptableValue) => root.isSelectedValue(value),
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
        closePopup: (_revert = true, reason?: RdxComboboxOpenChangeReason, event?: Event) =>
            root.closePopup(reason, event),
        setInputValue: (value: string, event?: Event) => root.setQuery(value, event),
        openAndHighlight: (edge: 'first' | 'last', reason?: RdxComboboxOpenChangeReason, event?: Event) =>
            root.openAndHighlight(edge, reason, event),
        navigateByKeyboard: (direction: 1 | -1, event?: Event) => root.navigateByKeyboard(direction, event),
        select: (item: ComboboxItemRef, event?: Event) => root.handleSelect(item, event),
        selectIndex: (index: number, event?: Event) => root.selectIndex(index, event),
        selectHighlighted: (event?: Event) => root.selectHighlighted(event),
        clearSelection: () => root.clearValue(),
        removeValue: () => undefined,
        removeLastValue: () => undefined,
        registerChipsNav: () => undefined,
        focusLastChip: () => false,
        labelFor: (value: AcceptableValue) => root.labelFor(value),
        markAsTouched: () => root.markAsTouched()
        // `value`/`inputValue` are the input string here, not `ComboboxValue`.
    } as RdxComboboxRootContext;
};

type RdxAutocompleteOpenChangeEventDetails = RdxCancelableChangeEventDetails<RdxComboboxOpenChangeReason>;

interface RdxAutocompleteOpenChangeTransaction {
    payload: RdxComboboxOpenChange;
    eventDetails: RdxAutocompleteOpenChangeEventDetails;
}

/**
 * `autoHighlight` transform: pass `'always'` through verbatim, coerce everything else as a boolean
 * attribute (so the bare `autoHighlight` attribute reads `true`). Kept as a named function (compodoc
 * hangs on an inline arrow combined with union-generic `input()`).
 */
function coerceAutoHighlight(value: BooleanInput | 'always'): boolean | 'always' {
    return value === 'always' ? 'always' : booleanAttribute(value);
}

/**
 * Root of an Autocomplete — a text input with a filtered list of suggestions. A thin configuration over
 * the shared combobox engine (ADR 0014) with `selectionMode: 'none'`, so its value **is** the input
 * string: typing, selecting an item, or clearing all change a single string value. Implements
 * `ControlValueAccessor` (the form value is the input string).
 *
 * @group Components
 */
@Directive({
    selector: '[rdxAutocompleteRoot]',
    exportAs: 'rdxAutocompleteRoot',
    providers: [
        provideComboboxRootContext(context),
        { provide: NG_VALUE_ACCESSOR, useExisting: RdxAutocompleteRoot, multi: true },
        // New floating foundation (ADR 0015/0017) — the dismissal capability reads this shared context.
        provideFloatingTree(),
        provideFloatingRootContext(() => inject(RdxAutocompleteRoot).floatingContext)
    ],
    hostDirectives: [RdxPopper],
    host: {
        '[attr.data-disabled]': 'disabledState() ? "" : undefined'
    }
})
export class RdxAutocompleteRoot<Item extends AcceptableValue = AcceptableValue>
    extends RdxFormUiControlBase
    implements ControlValueAccessor, OnChanges, RdxFormValueControl<string>
{
    private readonly injector = inject(Injector);
    private readonly popper = inject(RdxPopper);
    private hasExplicitValueInput = false;
    private hasCvaValue = false;

    /** Per-popup floating root context (ADR 0015) — `open` / `triggers` / reference for the dismissal engine. */
    readonly floatingContext: RdxFloatingRootContext = createFloatingRootContext({
        ownerDocument: inject(ElementRef).nativeElement.ownerDocument,
        open: () => this.open()
    });

    /** The input text. This is the form value (controlled / uncontrolled via {@link defaultValue}). */
    readonly value = model<string>('');

    /** Initial input text when uncontrolled. Read once; an explicit value or form write takes precedence. */
    readonly defaultValue = input<string>();

    /** Controlled popup state. When supplied, the parent owns opening and closing. */
    readonly openInput = input<boolean | undefined, BooleanInput>(undefined, {
        alias: 'open',
        transform: (value) => (value === undefined ? undefined : booleanAttribute(value))
    });
    private readonly uncontrolledOpen = signal(false);
    readonly open = computed(() => this.openInput() ?? this.uncontrolledOpen());
    /** Accepted open-state requests. Supports `[(open)]`. */
    readonly openChange = output<boolean>();
    private pendingOpenChange?: { open: boolean; commit: () => void; unmount?: boolean };

    /** Initial open state when uncontrolled. Read once; an explicit `open=false` takes precedence. */
    readonly defaultOpen = input(false, { transform: booleanAttribute });

    /** Filtering / inline-completion behavior. See {@link AutocompleteMode}. */
    readonly mode = input<AutocompleteMode>('list');

    /** Text direction. */
    readonly dirInput = input<Direction | undefined>(undefined, { alias: 'dir' });
    readonly dir = injectDirection(this.dirInput);

    /** Whether the autocomplete is disabled. */
    readonly disabled = input(false, { transform: booleanAttribute });

    /** Whether the autocomplete is read-only. */
    readonly readOnly = input(false, { alias: 'readOnly', transform: booleanAttribute });

    /** Whether a value is required (for forms). */
    readonly required = input(false, { transform: booleanAttribute });

    /** Name used when serializing this composite control into native `FormData`. */
    readonly name = input<string>();

    /** Id of an external form that owns this control. */
    readonly form = input<string>();

    /** Whether keyboard navigation wraps at the list boundaries. */
    readonly loopFocus = input(true, { transform: booleanAttribute });

    /**
     * Auto-highlight behavior (matches Base UI):
     * - `false` (default): never auto-highlight;
     * - `true` (also the bare `autoHighlight` attribute): highlight the first match as the query changes;
     * - `'always'`: keep the first navigable item highlighted whenever the popup is open.
     */
    readonly autoHighlight = input(false, { transform: coerceAutoHighlight });

    /** Resolved auto-highlight mode. */
    readonly autoHighlightMode = computed<'off' | 'input-change' | 'always'>(() => {
        const value = this.autoHighlight();
        if (value === 'always') {
            return 'always';
        }
        if (value === true) {
            return 'input-change';
        }
        return 'off';
    });

    /** Whether moving the pointer over an item highlights it. */
    readonly highlightItemOnHover = input(true, { transform: booleanAttribute });

    /** Whether a pointer-driven highlight is kept when the cursor leaves the list. */
    readonly keepHighlight = input(false, { transform: booleanAttribute });

    /** Whether clicking the input opens the popup. Defaults to `false` (Base UI default). */
    readonly openOnInputClick = input(false, { transform: booleanAttribute });

    /** Whether the popup is modal: locks page scroll and makes outside content inert while open. */
    readonly modal = input(false, { transform: booleanAttribute });

    /** Whether selecting an item requests submit of the closest form. */
    readonly submitOnItemClick = input(false, { transform: booleanAttribute });

    /** Whether the list is laid out as a 2D grid (enables row/column arrow navigation). */
    readonly grid = input(false, { transform: booleanAttribute });

    /**
     * Filter applied to items against the input query (only when {@link mode} is `'list'` / `'both'`).
     * `undefined` → locale-aware contains; a function → custom `(value, query, itemToString)`; `null` →
     * built-in filtering disabled.
     */
    readonly filter = input<AutocompleteFilter<Item> | null | undefined>(undefined);

    /** Locale for the default `contains` filter's string comparison. Defaults to the runtime locale. */
    readonly locale = input<Intl.LocalesArgument>();

    /** Maximum number of matching items to show. `-1` (default) means no limit. */
    readonly limit = input(-1, { transform: numberAttribute });

    /** The full set of values or groups with an items array. */
    readonly items = input<RdxAutocompleteCollection<Item>>();

    /** Caller-filtered values or groups. A supplied collection bypasses built-in filtering and limits. */
    readonly filteredItemsInput = input<RdxAutocompleteCollection<Item>>(undefined, { alias: 'filteredItems' });

    /** Whether the list is externally virtualized (navigation runs over flat filtered values by index). */
    readonly virtualized = input(false, { transform: booleanAttribute });

    /** How item values are compared for equality (a comparator function or an object key). Base UI prop name. */
    readonly isItemEqualToValue = input<ItemValueComparator<Item>>();

    /** Converts an item value to its string label (filter text + input text on selection). */
    readonly itemToStringValue = input<(value: Item) => string>();

    /** Emits when the input value changes (typing, selection, or clear), with the reason. */
    readonly onValueChange = output<AutocompleteValueChangeDetails>();

    /** Emits when the popup opens or closes. */
    readonly onOpenChange = output<RdxComboboxOpenChange>();

    /** Emits as the highlight moves, with the item's value, its index in {@link filteredItems}, and the reason. */
    readonly onItemHighlighted = output<ComboboxItemHighlightedDetails<Item>>();

    /** Emits after the open/close transition (including any exit animation) finishes. */
    readonly onOpenChangeComplete = output<boolean>();

    /** Constant signals exposed to the combobox context (autocomplete is always single-value). */
    readonly alwaysFalse = signal(false);
    readonly inputOwnsFormValue = computed(() => this.engine.inputLayout() !== 'inside');
    readonly noneMode = signal<'none'>('none');

    private readonly cvaDisabled = signal(false);
    readonly disabledState = computed(() => this.disabled() || this.cvaDisabled());

    private readonly nativeFormControl = useNativeFormControl({
        name: this.name,
        form: this.form,
        disabled: this.disabledState,
        value: this.value,
        serialize: serializeNativeFormValue,
        hasNativeControl: this.inputOwnsFormValue,
        syncNativeControl: () => {
            const input = this.engine.inputElement();
            if (input && this.inputOwnsFormValue()) {
                input.value = this.value();
            }
        },
        defaultValue: () =>
            this.hasExplicitValueInput || this.hasCvaValue ? this.value() : (this.defaultValue() ?? this.value()),
        onReset: (value) => {
            this.writeValue(value);
            if (!this.resetNgControl(value)) {
                this.onChange?.(value);
            }
            this.formUi.resetInteractionState?.();
        }
    });

    readonly requiredState = computed(() => this.required());
    /** @ignore */
    readonly invalidState = this.formUi.invalidState;
    readonly pendingState = this.formUi.pendingState;
    readonly validState = this.formUi.validState;
    /** @ignore */
    readonly touchedState = this.formUi.touchedState;
    /** @ignore */
    readonly dirtyState = this.formUi.dirtyState;

    /** Whether built-in filtering applies in the current mode (`list` / `both`). */
    private readonly filteringMode = computed(() => this.mode() === 'list' || this.mode() === 'both');

    /** Whether inline completion applies in the current mode (`both` / `inline`). */
    readonly inlineMode = computed(() => !this.readOnly() && (this.mode() === 'both' || this.mode() === 'inline'));

    /** The committed input text supplies filtering even before the first user edit. */
    readonly query = computed(() => (this.value() ?? '').trim());

    /** Temporary completion is invalidated by value, mode, read-only and popup changes. */
    private readonly inlinePreviewState = linkedSignal<string | null>(() => {
        this.value();
        this.inlineMode();
        this.open();
        return null;
    });

    readonly inlinePreview = this.inlinePreviewState.asReadonly();

    /** The shared engine: item registry, filtering, highlight navigation (grid) and transition. */
    private readonly engine: ComboboxEngine<Item> = useComboboxEngine<Item>({
        injector: this.injector,
        listIdPrefix: 'rdx-autocomplete-list-',
        open: this.open,
        query: this.query,
        filteringEnabled: this.filteringMode,
        loopFocus: this.loopFocus,
        allowEscape: computed(() => this.autoHighlightMode() === 'off'),
        disabledItemsFocusable: true,
        notifyOnUnchangedHighlight: true,
        preserveHighlightOnQuery: true,
        dir: this.dir,
        autoHighlightMode: this.autoHighlightMode,
        virtualized: this.virtualized,
        items: this.items,
        externalItems: this.filteredItemsInput,
        isItemEqual: (a, b) => itemsEqual(a, b, this.isItemEqualToValue()),
        filter: this.filter,
        locale: this.locale,
        limit: this.limit,
        grid: this.grid,
        rowOf: (element) => element.closest('[rdxAutocompleteRow]'),
        itemToString: (value) => this.labelFor(value),
        onItemHighlighted: (details, queryChanged) => this.handleItemHighlighted(details, queryChanged),
        onOpenChangeComplete: (open) => this.onOpenChangeComplete.emit(open)
    });

    /** What the input element displays: the inline preview if any, else the committed value. */
    readonly displayValue = computed(() => this.inlinePreview() ?? this.value() ?? '');

    // --- engine-backed surface read by the parts / tests ---
    get listId() {
        return this.engine.listId;
    }
    get labelId() {
        return this.engine.labelId;
    }
    get inputElement() {
        return this.engine.inputElement;
    }
    setInputElement(el: HTMLInputElement | null): void {
        this.engine.setInputElement(el);
    }
    setInputLayout(layout: ComboboxInputLayout): void {
        this.engine.setInputLayout(layout);
    }
    setPopupMounted(value: boolean): void {
        this.engine.setPopupMounted(value);
    }
    get inputLayout() {
        return this.engine.inputLayout;
    }
    get openedByTouch() {
        return this.engine.openedByTouch;
    }
    get popupMounted() {
        return this.engine.popupMounted;
    }
    get highlight() {
        return this.engine.highlight;
    }
    get highlightedItem() {
        return this.engine.highlightedItem;
    }
    get highlightedIndex() {
        return this.engine.highlightedIndex;
    }
    get activeId() {
        return this.engine.activeId;
    }
    /** Flat filtered values for indexed navigation and virtualization. */
    get filteredItems() {
        return this.engine.filteredItems;
    }

    /** Filtered data with group metadata and boundaries preserved. */
    readonly filteredCollection = this.engine.filteredCollection;
    get visibleCount() {
        return this.engine.visibleCount;
    }
    get transitionStatus() {
        return this.engine.transitionStatus;
    }
    get registerTransitionElement() {
        return this.engine.registerTransitionElement;
    }
    get triggerElement() {
        return this.engine.triggerElement;
    }

    /** @internal Portal mount intent follows logical open and an accepted manual exit hold. */
    readonly present = this.engine.lifecycle.present;

    private onChange?: (value: string) => void;
    private onTouched?: () => void;

    /** @ignore */
    // eslint-disable-next-line no-restricted-syntax -- Observe model input presence only; state stays signal-owned (ADR 0071).
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['value']?.currentValue !== undefined) this.hasExplicitValueInput = true;
    }

    constructor() {
        super();

        // Part directives cross the DI boundary without the template's item type.
        engineRegistry.set(this, this.engine as unknown as ComboboxEngine);

        // Keep the dismissal reference in sync with the input (the anchor) so a press / focus on it counts
        // as "inside" and never dismisses (ADR 0015).
        effect(() =>
            this.floatingContext.setReferenceElement(
                this.engine.inputLayout() === 'inside' ? this.engine.triggerElement : this.engine.inputElement()
            )
        );

        effect(() =>
            this.popper.anchorOverride.set(
                this.popper.anchor() ? undefined : (this.engine.defaultAnchor() ?? undefined)
            )
        );

        // Apply uncontrolled defaults once.
        watch([], () => {
            if (!this.hasExplicitValueInput && !this.hasCvaValue && this.value() === '') {
                this.value.set(this.defaultValue() ?? '');
            }
            this.uncontrolledOpen.set(this.defaultOpen());
        });

        watch([this.open], ([open]) => {
            const pending = this.pendingOpenChange;
            this.pendingOpenChange = undefined;
            if (pending?.open === open) {
                pending.commit();
                if (pending.unmount) this.engine.lifecycle.unmount();
            } else if (this.openInput() !== undefined) {
                this.engine.setInteractionType(open);
            }
        });

        // Virtualized object values can't be labelled from the DOM — warn once in dev.
        if (isDevMode()) {
            effect(() => {
                if (!this.virtualized() || this.itemToStringValue()) {
                    return;
                }
                if (this.engine.sourceItems()?.some((value) => value !== null && typeof value === 'object')) {
                    rdxDevWarning(
                        'autocomplete/virtualized-item-label',
                        '`rdxAutocompleteRoot` `virtualized` with object item values needs `itemToStringValue` ' +
                            'to render correct labels; falling back to a generic label.',
                        'components/autocomplete'
                    );
                }
            });
        }
    }

    /** Opens the popup for browsing while preserving the committed query and native caret. */
    openForBrowse(
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('autocomplete.open-change')
    ): void {
        this.setOpen(true, reason, event, () => {
            if (this.autoHighlightMode() === 'always') this.engine.setPendingHighlightEdge('first');
        });
    }

    /** Opens the popup and highlights the given edge once the list mounts. */
    openAndHighlight(
        edge: 'first' | 'last',
        reason: RdxComboboxOpenChangeReason = 'list-navigation',
        event: Event = new Event('autocomplete.open-change')
    ): void {
        this.setOpen(true, reason, event, () => this.engine.setPendingHighlightEdge(edge));
    }

    /** Whether the item's value/label matches the current input value (combobox context contract). */
    isSelectedValue(value: Item): boolean {
        const current = this.value();
        return current !== '' && (value === current || this.labelFor(value) === current);
    }

    /** @internal Request an input-driven opening when the user types. */
    openOnInputEdit(event: Event): void {
        this.engine.openOnInputEdit(() => this.setOpen(true, 'input-change', event));
    }

    setOpen(
        open: boolean,
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('autocomplete.open-change'),
        onCommit?: () => void
    ): boolean {
        if (open === this.open()) {
            onCommit?.();
            return true;
        }

        if (open && this.disabledState()) {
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
        reason: RdxComboboxOpenChangeReason = 'none',
        event: Event = new Event('autocomplete.open-change')
    ): void {
        if (!this.open()) {
            return;
        }

        this.setOpen(false, reason, event, () => {
            this.engine.clearHighlightState();
            this.inlinePreviewState.set(null);
            this.markAsTouched();
        });
    }

    private handleItemHighlighted(details: ComboboxItemHighlightedDetails<Item>, queryChanged: boolean): void {
        const valueBefore = this.value();
        this.onItemHighlighted.emit(details);
        if (details.reason === 'pointer' || this.value() !== valueBefore) return;
        if (!this.inlineMode()) {
            this.inlinePreviewState.set(null);
            return;
        }
        // The accepted controlled value wins over completion generated by the same edit. A later
        // navigation or collection notification can create a preview without changing the model.
        if (queryChanged && details.reason === 'none' && (this.hasExplicitValueInput || this.hasCvaValue)) return;
        this.inlinePreviewState.set(details.value === null ? null : this.labelFor(details.value));
    }

    /** Commits an edit; the configured auto-highlight policy owns automatic navigation. */
    setQuery(value: string, event: Event = new Event('autocomplete.value-change')): boolean {
        if (!this.commitValue(value, 'input-change', event)) return false;
        this.inlinePreviewState.set(null);
        if (this.autoHighlightMode() !== 'off' && this.query() !== '') {
            this.engine.setPendingHighlightEdge('first');
        } else {
            this.engine.setPendingHighlightEdge(null);
            this.engine.clearHighlightState();
        }
        return true;
    }

    labelFor(value: Item): string {
        const custom = this.itemToStringValue();
        if (custom) {
            return custom(value);
        }
        const item = this.engine.orderedItems().find((i) => itemsEqual(i.value(), value, this.isItemEqualToValue()));
        return item?.textValue() || defaultItemToStringLabel(value);
    }

    itemId(index: number): string {
        return this.engine.itemId(index);
    }

    isVisible(item: ComboboxItemRef<Item>): boolean {
        return this.engine.isVisible(item);
    }

    registerItem(item: ComboboxItemRef<Item>): void {
        this.engine.registerItem(item);
    }

    unregisterItem(item: ComboboxItemRef<Item>): void {
        this.engine.unregisterItem(item);
    }

    handleSelect(item: ComboboxItemRef<Item>, event: Event = new Event('autocomplete.item-press')): void {
        if (this.disabledState() || this.readOnly() || item.disabled()) {
            return;
        }
        this.commitSelection(item.textValue() || this.labelFor(item.value()), event);
    }

    /** Selects the filtered item at `index` (virtualized mode). */
    selectIndex(index: number, event: Event = new Event('autocomplete.item-press')): void {
        if (this.disabledState() || this.readOnly()) {
            return;
        }
        const value = this.engine.filteredItems()[index];
        if (value === undefined) {
            return;
        }
        this.commitSelection(this.labelFor(value), event);
    }

    /** Commits a selection: the input value becomes the item's label, the popup closes. */
    private commitSelection(label: string, event: Event = new Event('autocomplete.item-press')): void {
        // Capture focus before `commitValue` emits `onValueChange`, so restoration is skipped when the
        // consumer moves focus in that callback (e.g. focusing a message field after an emoji press).
        const activeBefore = typeof document !== 'undefined' ? document.activeElement : null;
        if (!this.commitValue(label, 'item-press', event)) return;
        this.inlinePreviewState.set(null);
        this.closePopup('item-press', event);
        this.engine.keepExternalInputFocus(activeBefore);
        this.maybeSubmit();
    }

    private maybeSubmit(): void {
        if (this.submitOnItemClick()) {
            this.nativeFormControl.requestSubmit();
        }
    }

    selectHighlighted(event: Event = new Event('autocomplete.item-press')): void {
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

    // --- highlight navigation facade (delegates to the engine; grid-aware) ---

    navigateByKeyboard(direction: 1 | -1, event: Event = new Event('autocomplete.open-change')): void {
        this.engine.setKeyboardActive(true);
        if (!this.open()) {
            if (this.autoHighlightMode() === 'off') {
                this.openForBrowse('list-navigation', event);
            } else {
                const edge = this.autoHighlightMode() === 'always' || direction === 1 ? 'first' : 'last';
                this.openAndHighlight(edge, 'list-navigation', event);
            }
        } else if (!this.grid() && !this.loopFocus() && !this.activeId()) {
            this.engine.highlightFirst();
        } else if (direction === 1) {
            this.engine.highlightNext();
        } else {
            this.engine.highlightPrevious();
        }
    }

    moveDown(): void {
        this.engine.highlightNext();
    }
    moveUp(): void {
        this.engine.highlightPrevious();
    }
    moveRight(): void {
        this.engine.highlightNextColumn();
    }
    moveLeft(): void {
        this.engine.highlightPreviousColumn();
    }
    highlightFirst(reason: ComboboxHighlightReason = 'keyboard'): void {
        this.engine.highlightFirst(reason);
    }
    highlightLast(reason: ComboboxHighlightReason = 'keyboard'): void {
        this.engine.highlightLast(reason);
    }
    highlightIndex(index: number, reason: ComboboxHighlightReason): void {
        this.engine.highlightIndex(index, reason);
    }
    setHighlight(item: ComboboxItemRef<Item>, reason: ComboboxHighlightReason): void {
        this.engine.setHighlight(item, reason);
    }
    clearHighlightState(reason: ComboboxHighlightReason = 'none'): void {
        this.engine.clearHighlightState(reason);
    }

    isKeyboardActive(): boolean {
        return this.engine.isKeyboardActive();
    }
    setKeyboardActive(value: boolean): void {
        this.engine.setKeyboardActive(value);
    }

    clearValue(): void {
        if (this.disabledState() || this.readOnly()) {
            return;
        }
        if (!this.commitValue('', 'input-clear')) return;
        this.inlinePreviewState.set(null);
        this.engine.clearHighlightState();
        this.engine.focusInput();
    }

    focusInput(): void {
        this.engine.focusInput();
    }

    /** @ignore Bridge the CVA `onTouched` so `markAsTouched()` also notifies Reactive/template forms. */
    protected override formUiTouchTarget(): RdxFormUiTouchTarget {
        return { markAsTouched: () => this.onTouched?.() };
    }

    markAsTouched(): void {
        this.formUi.markAsTouched();
    }

    private commitValue(
        value: string,
        reason: AutocompleteChangeReason,
        event: Event = new Event('autocomplete.value-change')
    ): boolean {
        // Mirror combobox's guarded commit: never mutate the value while disabled or read-only
        // (the input is the form value here, so Clear / item-press / typing must all be inert).
        if (this.disabledState() || this.readOnly()) {
            return false;
        }
        this.inlinePreviewState.set(null);
        const { eventDetails } = createCancelableChangeEventDetails(
            reason,
            event,
            this.resolveOpenChangeTrigger(event)
        );
        this.onValueChange.emit({ value, reason, eventDetails });
        if (eventDetails.isCanceled()) {
            return false;
        }
        this.value.set(value);
        this.formUi.markDirty();
        this.onChange?.(value);
        return true;
    }

    private createOpenChangeEvent(
        open: boolean,
        reason: RdxComboboxOpenChangeReason,
        event: Event
    ): RdxAutocompleteOpenChangeTransaction {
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

    // ControlValueAccessor (the form value is the input string)
    writeValue(value: string | null): void {
        this.hasCvaValue = true;
        untracked(() => this.value.set(value ?? ''));
    }

    registerOnChange(fn: (value: string) => void): void {
        this.onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this.onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this.cvaDisabled.set(isDisabled);
    }
}
