# Editable

An inline text field that swaps a read-only preview for an editable input.

> Index — full source of each example is one click away in `../examples/editable--*.md`; the whole-doc dump is in `../llms-full.txt`.

> Generated from `@radix-ng/primitives@1.4.4` — if the installed version differs, verify the API against the installed package.

## Features

- ✅ Binds committed text through `[(value)]` or Angular Signal Forms.
- ✅ Activate by focus, double-click, or a dedicated edit trigger.
- ✅ Submit on blur, `Enter`, or both; cancel on `Escape`.
- ✅ Returns focus to the editing control after an explicit submit or cancel.
- ✅ Optional auto-resizing input that grows with its content.
- ✅ Headless state exposed via `data-*` attributes.

## Import

```typescript
import {
    RdxEditableRoot,
    RdxEditableArea,
    RdxEditablePreview,
    RdxEditableInput,
    RdxEditableEditTrigger,
    RdxEditableSubmitTrigger,
    RdxEditableCancelTrigger
} from '@radix-ng/primitives/editable';
```

All parts are also bundled in `RdxEditableModule`.

## Anatomy

```html
<div rdxEditableRoot defaultValue="Alex Morgan">
    <div rdxEditableArea>
        <span #preview="rdxEditablePreview" rdxEditablePreview>{{ preview.text() }}</span>
        <input rdxEditableInput aria-label="Display name" />
    </div>

    <button rdxEditableEditTrigger>Edit</button>
    <button rdxEditableSubmitTrigger>Save</button>
    <button rdxEditableCancelTrigger>Cancel</button>
</div>
```

In focus and double-click modes, the preview is a keyboard-activatable button. With `activationMode="none"`,
use an explicit Edit trigger. The Input and action buttons follow the current edit session.

## Examples

- [Default](../examples/editable--default.md)
- [Double-click to edit](../examples/editable--double-click-to-edit.md)
- [Auto-resize](../examples/editable--auto-resize.md)

## API & styling contract

Machine-readable contracts for this primitive live in the `radix-ng` skill:
- API (selectors, inputs, outputs, two-way bindings): `references/api-contract/editable.json`
- Styling (parts + `data-*`): `references/styling-contract/editable.json`
