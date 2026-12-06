# Editable — behavior and ownership matrix

The reference pin is Base UI 1.9.0, `cf696d6f6e08c699c5bda24d5a033430909f2285`.
Editable is an Angular extension. Its state follows the [shared ownership contract](../../../docs/engineering/state-ownership.md)
and the [Signal Forms value-control contract](../../../docs/engineering/signal-forms-readiness.md).

## Public parts

| Part                                                                                                                        | Host                       | Contract                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [Root](src/editable-root.ts)                                                                                                | `[rdxEditableRoot]`        | Committed `value` model, one-time defaults, activation, submit mode, sizing, validation and cancelable `onValueChange`. |
| [Area](src/editable-area.ts)                                                                                                | `[rdxEditableArea]`        | Groups the input and preview and exposes edit-session, validation and sizing attributes.                                |
| [Preview](src/editable-preview.ts)                                                                                          | `span[rdxEditablePreview]` | Exposes `text()` for the displayed value and the sizing content. Handles keyboard and pointer activation.               |
| [Input](src/editable-input.ts)                                                                                              | `input[rdxEditableInput]`  | Native text input bound to the draft, with an explicit or native label.                                                 |
| [Edit](src/editable-edit-trigger.ts), [Submit](src/editable-submit-trigger.ts) and [Cancel](src/editable-cancel-trigger.ts) | `button`                   | Actions are available in the relevant session state. Visible text or an authored `aria-label` supplies the name.        |

## State and behavior

| Area                 | Contract                                                                                                                                                                                                     | Evidence                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initialization       | A defined initial `value`, including `''`, takes precedence over `defaultValue`. Both the default text and `startWithEditMode` are initial snapshots.                                                        | [Editable unit specs](__tests__/editable-root.directive.spec.ts)                                                                                   |
| Draft and form state | Typing changes the draft. An accepted submit writes the model and marks dirty when text changes. A form reset discards the draft and clears interaction state.                                               | [Editable unit specs](__tests__/editable-root.directive.spec.ts)                                                                                   |
| Editing and focus    | Disabled or readonly blocks entry. Enter submits according to `submitMode`, and Escape cancels. An explicit exit restores focus within the editor. An outside dismissal preserves the new focus destination. | [Editable browser checks](../../../apps/visual-regression/tests/editable.behavior.spec.ts)                                                         |
| Auto-resize          | The preview sizes a shared grid track from the draft while editing and from the committed text after exit.                                                                                                   | [Auto-resize example](stories/editable-auto-resize.ts), [Editable browser checks](../../../apps/visual-regression/tests/editable.behavior.spec.ts) |

## Migration

- Use `data-editing` on Area to style the edit session. `data-placeholder-shown` identifies the closed preview when its value is empty.
- Use `preview.text()` for the preview when enabling `autoResize`. The input keeps its authored styles within the shared grid track.
- Label the input with a native label or `aria-label`. Use visible text on action buttons or set `aria-label` for icon-only buttons.
- Handle `blur` as a separate submit reason if the consumer branches on `eventDetails.reason`.
