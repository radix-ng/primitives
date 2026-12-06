# Combobox

A filterable select: a text input that filters a list of options, with the highlighted option tracked via `aria-activedescendant`.

> Index — full source of each example is one click away in `../examples/combobox--*.md`; the whole-doc dump is in `../llms-full.txt`.

> Generated from `@radix-ng/primitives@1.4.3` — if the installed version differs, verify the API against the installed package.

## Features

- ✅ Controlled / uncontrolled selection via `[(value)]` and input text via `[(inputValue)]`.
- ✅ Single and multiple selection (`multiple`) with chips.
- ✅ Built-in locale-aware filtering, a custom `filter` function, or `[filter]="null"` for external/async lists.
- ✅ `autoHighlight`: `'input-change'` (first match while typing) or `'always'` (keep first highlighted).
- ✅ `selectionMode="none"` for filter-only / command-palette UIs (no committed value).
- ✅ Full keyboard support: ArrowDown / ArrowUp (loop via `loopFocus`), Home / End, Enter, Escape, Tab, Backspace.
- ✅ WAI-ARIA `combobox` / `listbox` semantics with `aria-activedescendant` (focus never leaves the input).
- ✅ `RdxComboboxValue` renders the selection in a trigger; `onItemHighlighted` reports the active item.
- ✅ Optional `modal` mode: locks page scroll and makes outside content inert, with a `Backdrop` part.
- ✅ `onOpenChange` is cancellable and emits `{ open, reason, event, trigger, eventDetails }`; a controlled combobox can reject a close or keep the popup mounted during exit.
- ✅ `submitOnItemClick` to submit the form on selection; `onOpenChangeComplete` fires after the transition.
- ✅ `limit` caps how many matches show; arrow-key navigation never fights a resting mouse cursor.
- ✅ Hover behavior: `highlightItemOnHover` (default `true`) and `keepHighlight` (keep the highlight when the pointer leaves the list).
- ✅ External virtualization: `virtualized` + `[items]` drives index navigation and exposes `filteredItems()` for any virtualizer.
- ✅ Forms: `ControlValueAccessor` on the root, Field integration on the input, and native `name` / `form`
  serialization (including repeated entries and `itemToStringValue` for object selections).
- ✅ Headless — state via `data-popup-open`, `data-list-empty`, `data-placeholder`, `data-selected`, `data-highlighted`.

## Import

```typescript
import {
  RdxComboboxAnchor,
  RdxComboboxArrow,
  RdxComboboxBackdrop,
  RdxComboboxChip,
  RdxComboboxChipRemove,
  RdxComboboxChips,
  RdxComboboxClear,
  RdxComboboxEmpty,
  RdxComboboxGroup,
  RdxComboboxGroupLabel,
  RdxComboboxIcon,
  RdxComboboxInput,
  RdxComboboxItem,
  RdxComboboxItemIndicator,
  RdxComboboxLabel,
  RdxComboboxList,
  RdxComboboxPopup,
  RdxComboboxPortal,
  RdxComboboxPositioner,
  RdxComboboxRoot,
  RdxComboboxStatus,
  RdxComboboxTrigger,
  RdxComboboxValue
} from '@radix-ng/primitives/combobox';
```

## Anatomy

The input is the popper anchor and keeps focus; options live in a portalled popup and are filtered in
place (non-matching items are hidden, not destroyed).

```html
<div rdxComboboxRoot>
  <input rdxComboboxInput placeholder="Search…" />
  <button rdxComboboxClear><!-- clear icon --></button>
  <button rdxComboboxTrigger><!-- chevron icon --></button>

  <div *rdxComboboxPortal rdxComboboxPositioner>
    <div rdxComboboxPopup>
      <div rdxComboboxList>
        <div rdxComboboxGroup>
          <div rdxComboboxGroupLabel>Group</div>
          <div value="apple" rdxComboboxItem>
            <span rdxComboboxItemIndicator><!-- check icon --></span>
            Apple
          </div>
        </div>
      </div>
      <div rdxComboboxEmpty>No results.</div>
    </div>
  </div>
</div>
```

An external `rdxComboboxInputGroup` anchors the popup to the full control. With a standalone input,
the input supplies the anchor. Wrap chips and the input in the group to align the popup to both:

```html
<div rdxComboboxInputGroup>
  <div rdxComboboxChips>
    <span value="apple" rdxComboboxChip>
      Apple
      <button rdxComboboxChipRemove><!-- × --></button>
    </span>
  </div>
  <input rdxComboboxInput />
</div>
```

Custom directives that inject the Root context can use the [custom parts contract](#custom-parts-and-di).

## Custom parts and DI

`injectComboboxRootContext()` reads the nearest Combobox or Autocomplete Root in Angular's
declaring injector tree. Shared parts use it for option registration, keyboard navigation,
InputGroup and popup lifetime. Parts can live in a child component's template or in a Portal.
For projected parts, put the Root in their declaring injector tree, for example on the wrapper host.

When migrating a custom Combobox selection, input or Chips directive, use
`injectComboboxSelectionContext()` from `@radix-ng/primitives/combobox`. It exposes
`setInputValue`, `clearSelection`, `labelFor` and the Chips operations. Use
`injectAutocompleteRootContext()` from `@radix-ng/primitives/autocomplete` for text-specific
parts. Both helpers check the nearest Root. A shared directive can narrow the context with
`context.family === 'combobox'` before using Combobox-only members.

For other changes to the injected context, use `filled()` to read the committed-value state and
`registerLabel(id)` with its returned cleanup to register a label. Read the active option through
`highlightedItem()` or `highlightedIndex()`. Invoke `navigateByKeyboard(1, event)` or
`navigateByKeyboard(-1, event)` for the Down or Up Arrow policy. Call `openAndHighlight` on
the Root directive when opening at a specific edge. Custom context providers supply the
`family` discriminator, and custom group providers supply the owning Root context as `owner`.

## Examples

- [Default](../examples/combobox--default.md)
- [Disabled](../examples/combobox--disabled.md)
- [Grouped](../examples/combobox--grouped.md)
- [Grid](../examples/combobox--grid.md)
- [Multiple](../examples/combobox--multiple.md)
- [Async / external filtering](../examples/combobox--async-external-filtering.md)
- [Async with multiple selection](../examples/combobox--async-with-multiple-selection.md)
- [Creatable](../examples/combobox--creatable.md)
- [Input inside the popup](../examples/combobox--input-inside-the-popup.md)
- [Command palette](../examples/combobox--command-palette.md)
- [Modal](../examples/combobox--modal.md)
- [Controlled open state](../examples/combobox--controlled-open-state.md)
- [Reactive forms](../examples/combobox--reactive-forms.md)
- [Validation](../examples/combobox--validation.md)
- [Empty state](../examples/combobox--empty-state.md)
- [Dynamic order](../examples/combobox--dynamic-order.md)
- [Virtualized](../examples/combobox--virtualized.md)

## API & styling contract

Machine-readable contracts for this primitive live in the `radix-ng` skill:
- API (selectors, inputs, outputs, two-way bindings): `references/api-contract/combobox.json`
- Styling (parts + `data-*`): `references/styling-contract/combobox.json`
