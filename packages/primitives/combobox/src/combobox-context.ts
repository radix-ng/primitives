import { type Signal } from '@angular/core';
import {
    type AcceptableValue,
    createContext,
    type Direction,
    type RdxFormUiStateContext,
    type RdxLabelRegistry,
    type RdxPopupLifecycle,
    type RdxRenderLifecycle,
    type RdxTransitionStatus
} from '@radix-ng/primitives/core';
import type { RdxInteractionType } from '@radix-ng/primitives/floating-focus-manager';
import type { ComboboxEngine, ComboboxHighlightReason, ComboboxInputLayout, ComboboxItemRef } from './combobox-engine';
import type { ComboboxValue, RdxComboboxOpenChangeReason, RdxComboboxSelectionMode } from './combobox-root';

interface ComboboxSharedContext extends RdxLabelRegistry, RdxFormUiStateContext {
    readonly listId: string;
    readonly dir: Signal<Direction>;
    readonly name: Signal<string | undefined>;
    readonly form: Signal<string | undefined>;
    readonly inputOwnsFormValue: Signal<boolean>;
    readonly open: Signal<boolean>;
    readonly present: Signal<boolean>;
    readonly multiple: Signal<boolean>;
    readonly selectionMode: Signal<RdxComboboxSelectionMode>;
    readonly disabledState: Signal<boolean>;
    readonly readonly: Signal<boolean>;
    readonly requiredState: Signal<boolean>;
    readonly filled: Signal<boolean>;
    readonly openOnInputClick: Signal<boolean>;
    readonly modal: Signal<boolean>;
    readonly virtualized: Signal<boolean>;
    readonly grid: Signal<boolean>;
    readonly filteredItems: Signal<readonly AcceptableValue[]>;
    readonly highlightedItem: Signal<ComboboxItemRef | null>;
    readonly highlightedIndex: Signal<number>;
    readonly activeId: Signal<string | undefined>;
    readonly visibleCount: Signal<number>;
    readonly highlightItemOnHover: Signal<boolean>;
    readonly keepHighlight: Signal<boolean>;
    readonly inputGroupElement: Signal<HTMLElement | null>;
    readonly inputElement: Signal<HTMLInputElement | null>;
    readonly inputLayout: Signal<ComboboxInputLayout>;
    readonly openedByTouch: Signal<boolean>;
    readonly openInteractionType: Signal<RdxInteractionType>;
    readonly closeInteractionType: Signal<RdxInteractionType>;
    readonly popupMounted: Signal<boolean>;
    readonly renderLifecycle: RdxRenderLifecycle;
    readonly transitionStatus: Signal<RdxTransitionStatus>;
    readonly registerPresence: RdxPopupLifecycle['registerPresence'];
    readonly registerTransitionElement: RdxPopupLifecycle['registerElement'];

    labelControlElement(): HTMLElement | null;
    itemId(index: number): string;
    isKeyboardActive(): boolean;
    setKeyboardActive(value: boolean): void;
    isVisible(item: ComboboxItemRef): boolean;
    isSelected(value: AcceptableValue): boolean;
    registerItem(item: ComboboxItemRef): void;
    unregisterItem(item: ComboboxItemRef): void;
    highlightNextColumn(): void;
    highlightPreviousColumn(): void;
    highlightFirst(): void;
    highlightLast(): void;
    highlightIndex(index: number, reason: ComboboxHighlightReason): void;
    setHighlight(item: ComboboxItemRef, reason: ComboboxHighlightReason): void;
    clearHighlight(reason?: ComboboxHighlightReason): void;
    registerInputGroup(element: HTMLElement): () => void;
    setInputElement(element: HTMLInputElement | null): void;
    setInputLayout(layout: ComboboxInputLayout): void;
    triggerElement(): HTMLElement | null;
    recordTriggerPointerType(pointerType: string): void;
    setPopupMounted(value: boolean): void;
    registerTrigger(element: HTMLElement | null): void;
    focusInput(): void;
    openOnInputEdit(event: Event): void;
    openForBrowse(reason?: RdxComboboxOpenChangeReason, event?: Event): void;
    closePopup(revert?: boolean, reason?: RdxComboboxOpenChangeReason, event?: Event): void;
    navigateByKeyboard(direction: 1 | -1, event?: Event): void;
    select(item: ComboboxItemRef, event?: Event): void;
    selectIndex(index: number, event?: Event): void;
    selectHighlighted(event?: Event): void;
}

/** Context for parts that edit or display a Combobox selection. */
export interface RdxComboboxSelectionContext extends ComboboxSharedContext {
    readonly family: 'combobox';
    readonly value: Signal<ComboboxValue>;
    readonly inputValue: Signal<string>;
    setInputValue(value: string, event?: Event): boolean;
    clearSelection(): void;
    removeValue(value: AcceptableValue): void;
    removeLastValue(): void;
    registerChipsNav(navigate: (() => boolean) | null): void;
    focusLastChip(): boolean;
    labelFor(value: AcceptableValue): string;
}

/** Context for parts that edit or display Autocomplete text. */
export interface RdxAutocompleteRootContext extends ComboboxSharedContext {
    readonly family: 'autocomplete';
    readonly value: Signal<string>;
    readonly displayValue: Signal<string>;
    readonly mode: Signal<'list' | 'both' | 'inline' | 'none'>;
    readonly inlineMode: Signal<boolean>;
    setQuery(value: string, event?: Event): boolean;
    clearValue(): void;
    moveLeft(): void;
    moveRight(): void;
}

/** The nearest logical Root for shared popup and collection parts. */
export type RdxComboboxRootContext = RdxComboboxSelectionContext | RdxAutocompleteRootContext;

export const [injectComboboxRootContext, provideComboboxRootContext] = createContext<RdxComboboxRootContext>(
    'RdxComboboxRootContext',
    'components/combobox'
);

export function injectComboboxSelectionContext(): RdxComboboxSelectionContext {
    const context = injectComboboxRootContext();
    if (context.family === 'combobox') return context;
    throw new Error('This Combobox part requires the nearest Root to be rdxComboboxRoot.');
}

interface ComboboxPartsOwner<Item extends AcceptableValue> extends Pick<
    ComboboxSharedContext,
    | 'dir'
    | 'name'
    | 'form'
    | 'inputOwnsFormValue'
    | 'open'
    | 'disabledState'
    | 'requiredState'
    | 'invalidState'
    | 'pendingState'
    | 'validState'
    | 'touchedState'
    | 'dirtyState'
    | 'openOnInputClick'
    | 'modal'
    | 'virtualized'
    | 'grid'
    | 'highlightItemOnHover'
    | 'keepHighlight'
    | 'openOnInputEdit'
    | 'openForBrowse'
    | 'navigateByKeyboard'
    | 'selectIndex'
    | 'selectHighlighted'
    | 'markAsTouched'
> {
    readonly readOnly: Signal<boolean>;
    handleSelect(item: ComboboxItemRef<Item>, event?: Event): void;
}

type ComboboxContextOptions<Item extends AcceptableValue> = Pick<
    ComboboxSharedContext,
    'multiple' | 'selectionMode' | 'filled' | 'closePopup'
> & {
    isSelected(value: Item): boolean;
};

/** @internal Adapts the owner's typed collection to separately declared parts at the DI boundary. */
export function createComboboxSharedContext<Item extends AcceptableValue>(
    owner: ComboboxPartsOwner<Item>,
    engine: ComboboxEngine<Item>,
    options: ComboboxContextOptions<Item>
): ComboboxSharedContext {
    const itemForOwner = (item: ComboboxItemRef) => item as ComboboxItemRef<Item>;

    return {
        listId: engine.listId,
        labelId: engine.labelId,
        registerLabel: engine.registerLabel,
        labelControlElement: engine.labelControlElement,
        dir: owner.dir,
        name: owner.name,
        form: owner.form,
        inputOwnsFormValue: owner.inputOwnsFormValue,
        open: owner.open,
        present: engine.lifecycle.present,
        multiple: options.multiple,
        selectionMode: options.selectionMode,
        filled: options.filled,
        disabledState: owner.disabledState,
        readonly: owner.readOnly,
        requiredState: owner.requiredState,
        invalidState: owner.invalidState,
        pendingState: owner.pendingState,
        validState: owner.validState,
        touchedState: owner.touchedState,
        dirtyState: owner.dirtyState,
        openOnInputClick: owner.openOnInputClick,
        modal: owner.modal,
        virtualized: owner.virtualized,
        grid: owner.grid,
        filteredItems: engine.filteredItems,
        highlightedItem: engine.highlightedItem,
        highlightedIndex: engine.highlightedIndex,
        activeId: engine.activeId,
        itemId: engine.itemId,
        isKeyboardActive: engine.isKeyboardActive,
        setKeyboardActive: engine.setKeyboardActive,
        renderLifecycle: engine.lifecycle.renderLifecycle,
        registerPresence: engine.lifecycle.registerPresence,
        transitionStatus: engine.transitionStatus,
        registerTransitionElement: engine.registerTransitionElement,
        visibleCount: engine.visibleCount,
        isVisible: (item) => engine.isVisible(itemForOwner(item)),
        isSelected: (value) => options.isSelected(value as Item),
        registerItem: (item) => engine.registerItem(itemForOwner(item)),
        unregisterItem: (item) => engine.unregisterItem(itemForOwner(item)),
        highlightNextColumn: () => engine.highlightNextColumn('keyboard'),
        highlightPreviousColumn: () => engine.highlightPreviousColumn('keyboard'),
        highlightFirst: () => engine.highlightFirst('keyboard'),
        highlightLast: () => engine.highlightLast('keyboard'),
        highlightIndex: engine.highlightIndex,
        setHighlight: (item, reason) => engine.setHighlight(itemForOwner(item), reason),
        clearHighlight: engine.clearHighlightState,
        highlightItemOnHover: owner.highlightItemOnHover,
        keepHighlight: owner.keepHighlight,
        inputGroupElement: engine.inputGroupElement,
        registerInputGroup: engine.registerInputGroup,
        inputElement: engine.inputElement,
        setInputElement: engine.setInputElement,
        inputLayout: engine.inputLayout,
        setInputLayout: engine.setInputLayout,
        openedByTouch: engine.openedByTouch,
        openInteractionType: engine.openInteractionType,
        closeInteractionType: engine.closeInteractionType,
        triggerElement: () => engine.triggerElement,
        recordTriggerPointerType: engine.recordTriggerPointerType,
        popupMounted: engine.popupMounted,
        setPopupMounted: engine.setPopupMounted,
        registerTrigger: engine.setTrigger,
        focusInput: engine.focusInput,
        openOnInputEdit: (event) => owner.openOnInputEdit(event),
        openForBrowse: (reason, event) => owner.openForBrowse(reason, event),
        closePopup: options.closePopup,
        navigateByKeyboard: (direction, event) => owner.navigateByKeyboard(direction, event),
        select: (item, event) => owner.handleSelect(itemForOwner(item), event),
        selectIndex: (index, event) => owner.selectIndex(index, event),
        selectHighlighted: (event) => owner.selectHighlighted(event),
        markAsTouched: () => owner.markAsTouched()
    };
}
