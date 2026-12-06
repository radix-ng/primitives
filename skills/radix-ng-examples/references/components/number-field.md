# Number Field

A numeric input with stepper buttons, drag-to-scrub, locale-aware formatting and keyboard control.

> Index — full source of each example is one click away in `../examples/number-field--*.md`; the whole-doc dump is in `../llms-full.txt`.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

## Features

- ✅ Editable numeric value with cancelable change requests and commit events.
- ✅ Stepper buttons with press-and-hold auto-repeat.
- ✅ Keyboard control — arrow keys, `Home`/`End`, plus `Alt` (small) and `Shift` (large) steps.
- ✅ Drag-to-scrub via the Scrub Area (Pointer Lock with an optional virtual cursor).
- ✅ Optional mouse-wheel scrubbing while focused.
- ✅ Locale-aware parsing and formatting (decimal, percent, currency, unit) via `Intl.NumberFormat`.
- ✅ `min`/`max` clamping with optional `allowOutOfRange` for direct text entry, and `snapOnStep`.
- ✅ Works with Angular reactive and template-driven forms.

## Import

```ts
import {
  RdxNumberFieldRoot,
  RdxNumberFieldGroup,
  RdxNumberFieldInput,
  RdxNumberFieldIncrement,
  RdxNumberFieldDecrement,
  RdxNumberFieldScrubArea,
  RdxNumberFieldScrubAreaCursor
} from '@radix-ng/primitives/number-field';
```

## Anatomy

Import all parts and piece them together.

```html
<div rdxNumberFieldRoot>
  <span rdxNumberFieldScrubArea>
    <label>Label</label>
    <span rdxNumberFieldScrubAreaCursor></span>
  </span>
  <div rdxNumberFieldGroup>
    <button rdxNumberFieldDecrement></button>
    <input rdxNumberFieldInput />
    <button rdxNumberFieldIncrement></button>
  </div>
</div>
```

## API Reference

The visible parts are Root, Group, Input, Increment, Decrement, Scrub Area, and Scrub Area Cursor.

| Attribute | Parts | Present when |
| --------- | ----- | ------------ |
| `data-disabled` | All visible parts | The field is disabled, or the stepper is disabled or at its bound. |
| `data-readonly` | All visible parts | The field is read-only. |
| `data-required` | All visible parts | The field is required. |
| `data-scrubbing` | All visible parts | A scrub gesture is in progress. |
| `data-valid` | All visible parts | The displayed validation state is valid. |
| `data-invalid` | All visible parts | The displayed validation state is invalid. |
| `data-touched` | All visible parts | The control's interaction state is touched. |
| `data-dirty` | All visible parts | The control's interaction state is dirty. |
| `data-filled` | All visible parts | The enclosing Field is filled, including when the numeric value is zero. |
| `data-focused` | All visible parts | The enclosing Field reports focus on the visible input. |
| `data-pressed` | Increment, Decrement | The stepper button is held. |

### Root

`RdxNumberFieldRoot` groups all parts and owns the value, parsing/formatting and stepping logic.

The `locale` input takes priority over `provideRadixNG({ locale })` from
`@radix-ng/primitives/config` and Angular's `LOCALE_ID`. Bind `[locale]="undefined"` to resume
inheritance. To keep the previous English formatting in a localized app, set `locale="en"`.

Call `inject(RadixNG).setConfig({ locale: 'de-DE' })` in an injection context to update the
app-wide Radix locale. The `RadixNG.locale()` signal now returns the configured override or
`undefined`. Use `injectLocale()` from the same entry point when you need the effective locale.

### Group

`RdxNumberFieldGroup` groups the input with the stepper buttons (`role="group"`). It reads its
state from the root context and has no inputs.

### Input

Apply `RdxNumberFieldInput` to the text input that displays the formatted value and accepts typed
input. Pass `aria-describedby` to add ID references alongside Field descriptions and visible errors.

### Hidden Input

Import `RdxNumberFieldHiddenInput` from `@radix-ng/primitives/number-field` and place
`<input rdxNumberFieldHiddenInput />` inside the root to render the native number input on the
server. This input takes over validation, autofill and submission from the generated control.

### Increment / Decrement

`RdxNumberFieldIncrement` and `RdxNumberFieldDecrement` step the value up and down. Each accepts an
optional `disabled` input and is automatically disabled when the value reaches `max`/`min`. They are
also natively disabled while the field is read-only.

### Scrub Area

`RdxNumberFieldScrubArea` an interactive area where the user clicks and drags to change the value.

### Scrub Area Cursor

`RdxNumberFieldScrubAreaCursor` an optional custom cursor shown while scrubbing, portaled to the
document body. Hidden on Safari and for touch input. It has no inputs.

## Examples

- [Default](../examples/number-field--default.md)
- [Decimal](../examples/number-field--decimal.md)
- [Percentage](../examples/number-field--percentage.md)
- [Currency](../examples/number-field--currency.md)
- [Scrub Area](../examples/number-field--scrub-area.md)
- [Reactive Forms](../examples/number-field--reactive-forms.md)

## API & styling contract

Machine-readable contracts for this primitive live in the `radix-ng` skill:
- API (selectors, inputs, outputs, two-way bindings): `references/api-contract/number-field.json`
- Styling (parts + `data-*`): `references/styling-contract/number-field.json`
