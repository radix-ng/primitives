# Number Field — parity matrix

Initial inventory: 2026-11-17. Reference pin: **Base UI 1.9.0**,
`cf696d6f6e08c699c5bda24d5a033430909f2285` ([reference manifest](../../../apps/parity-testing/reference.json)).

Primary counterpart: [number-field](https://github.com/mui/base-ui/tree/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/number-field).
Pinned exported parts/functions: `Root`, `Group`, `Increment`, `Decrement`, `Input`, `ScrubArea`, `ScrubAreaCursor`.

**Scope.** Paired browsers cover value initialization, late defaults, text edits and external writes,
keyboard, steppers, wheel, scrub, native forms and Field validation. Chromium covers native IME.
Angular form adapters have focused tests.

**Breaking changes are permitted; backward compatibility does not constrain the target.** Apply the
[state ownership/defaults contract](../../../docs/engineering/state-ownership.md) per field. Inputs,
models, outputs, defaults and part boundaries may change; do not retain compatibility mirrors or
aliases solely for the old API. Review earlier ADR decisions explicitly when replacing them.

## Public surface inventory

Source of truth: [entry barrel](index.ts). These are directly exported decorated classes, not a
claim that inherited/host-directive APIs or every upstream prop have already been compared. Exported
composition bases, guards and internal helpers are not thereby promoted to stable public widget parts.

| Angular declaration                                                      | Selector / role                                    | Direct input/model/output declarations                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`RdxNumberFieldButton`](src/number-field-button.ts)                     | Base/composition directive; inspect its consumers. | `disabled`                                                                                                                                                                                                                                                               |
| [`RdxNumberFieldDecrement`](src/number-field-decrement.ts)               | `button[rdxNumberFieldDecrement]`                  | No direct signal input/model/output declaration.                                                                                                                                                                                                                         |
| [`RdxNumberFieldGroup`](src/number-field-group.ts)                       | `div[rdxNumberFieldGroup]`                         | No direct signal input/model/output declaration.                                                                                                                                                                                                                         |
| [`RdxNumberFieldHiddenInput`](src/number-field-hidden-input.ts)          | `input[rdxNumberFieldHiddenInput]`                 | No direct signal input/model/output declaration.                                                                                                                                                                                                                         |
| [`RdxNumberFieldIncrement`](src/number-field-increment.ts)               | `button[rdxNumberFieldIncrement]`                  | No direct signal input/model/output declaration.                                                                                                                                                                                                                         |
| [`RdxNumberFieldInput`](src/number-field-input.ts)                       | `input[rdxNumberFieldInput]`                       | `aria-label`, `aria-labelledby`, `aria-describedby`                                                                                                                                                                                                                      |
| [`RdxNumberFieldRoot`](src/number-field-root.ts)                         | `div[rdxNumberFieldRoot]`                          | `id`, `min`, `max`, `step`, `smallStep`, `largeStep`, `snapOnStep`, `allowOutOfRange`, `allowWheelScrub`, `format`, `locale`, `disabled`, `readonly`, `required`, `name`, `form`, `defaultValue`, `value` (model), `onValueChange` (output), `onValueCommitted` (output) |
| [`RdxNumberFieldScrubArea`](src/number-field-scrub-area.ts)              | `[rdxNumberFieldScrubArea]`                        | `direction`, `pixelSensitivity`, `teleportDistance`                                                                                                                                                                                                                      |
| [`RdxNumberFieldScrubAreaCursor`](src/number-field-scrub-area-cursor.ts) | `[rdxNumberFieldScrubAreaCursor]`                  | No direct signal input/model/output declaration.                                                                                                                                                                                                                         |

Inherited classes and composed directives may add state/API. Follow those sources when completing
the comparison; similar part names or selector counts do not prove the same contract.

## State ownership and defaults

Ownership class for this entry: **Editable form value and auxiliary state**. The [shared contract](../../../docs/engineering/state-ownership.md)
distinguishes controlled UI requests, editable form models, readonly configuration, native DOM state
and derived/render state. Local writes to required form models are legitimate Angular behavior.
For strict controlled UI state, a request must not mutate the effective value before parent acceptance.

| State field / source                                   | Current declaration           | Ownership review                                                                                               |
| ------------------------------------------------------ | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [`RdxNumberFieldRoot.value`](src/number-field-root.ts) | `model<number \| null>(null)` | Editable form model where the actual Angular control contract requires it; coordinate CVA/native/Signal Forms. |

| Declared default / source                                     | Declaration                | Required comparison                                                                                                                                         |
| ------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`RdxNumberFieldRoot.defaultValue`](src/number-field-root.ts) | `input<number>(undefined)` | Initial supplied/falsy/empty/form priority, initial-only snapshot, late changes and reset baseline. Distinguish state defaults from reactive configuration. |

Always include allowed `false`, `0`, `''`, `[]` and `null` cases; initial parent/CVA/Signal Forms
writes; default changes after initialization; ignored/delayed/replaced controlled requests; cancellation
and native/form reset. Not every case applies to readonly or infrastructure entries: mark those
boundaries explicitly instead of converting all models to readonly inputs.

## Family-specific comparison matrix

“Source” identifies a local implementation fact. “Compare/verify/audit” is pending work. Priorities
describe the target work, not a certificate or a reproduced defect count.

| Area                         | Current observation / required target comparison                                                                                                                                                    | Priority        |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Value ownership and defaults | The model and CVA share one value. The supplied value takes precedence and an uncontrolled default seeds the field once. See [form precedence cases](#form-precedence-cases).                       | Verified subset |
| Draft versus committed value | Paired cases cover [blur](#text-precision-and-blur), paste, caret preservation during external writes, French decimal/group separators, and native IME in Chromium.                                 | Verified subset |
| Numeric interaction          | Paired cases cover precise stepper arithmetic, hold at a bound, canceled keyboard steps, empty negative ranges, wheel commits, and scrub release and unmount.                                       | Verified subset |
| Native forms                 | The generated numeric input handles step and range validity, required, readonly and disabled states, external form ownership, and native submission. See [native form bridge](#native-form-bridge). | Verified subset |

Also compare the actual emitted per-part attributes/CSS variables with both the pinned declaration
files and runtime state mapping. Check native hosts, event reasons/details/default prevention,
accessibility relationships, keyboard/RTL and cleanup where applicable. Angular framework adapters
are permitted; changed observable behavior needs evidence or an explicitly reviewed deviation.

## Form precedence cases

The 2026-11-18 audit found that `defaultValue` overwrote a bound `FormControl(0)` and that external
CVA writes could leave `value()` stale. The [Root](src/number-field-root.ts) now uses its
`model<number | null>` for both form adapters, the visible input and native submission. The
[one-time default contract](../../../docs/adr/0071-menu-initial-model-defaults.md) covers explicit
empty and falsy values. Local edits remain writable through Angular's form model.

| Operation                                              | Verified Angular behavior                                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Initial form or model value with a conflicting default | Explicit `0` renders as `0`. Explicit `null` renders empty. Tests cover model binding, Reactive Forms and Signal Forms.                                            |
| `control.setValue(6)` and `control.reset(3)`           | Form, public model and input agree. External writes emit no user change or commit.                                                                                 |
| Late `defaultValue`                                    | The visible value, model and submitted value follow the last accepted state.                                                                                       |
| Native form reset                                      | A standalone field restores the resolved initial value. A connected Reactive Forms control restores its Angular baseline, including `null` for a nullable control. |

The [paired suite](../../../apps/parity-testing/primitives/number-field/README.md) compares six
initial/default scenarios with the [pinned Number Field Root](https://github.com/mui/base-ui/blob/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/number-field/root/NumberFieldRoot.tsx).
It checks visible text, native serialization through the generated number input, external writes and
keyboard changes with commit counts. [Angular units](__tests__/number-field.spec.ts) cover form
adapters, interaction state and native reset.

## Native form bridge

The ordinary template produces a browser-owned `input[type="number"]` after hydration. For
server-rendered markup, the optional `RdxNumberFieldHiddenInput` can supply this control. The
paired suite checks native submission and `FormData`, retargeting to an external `form`, required
validation and visible input focus, fractional values with `step="any"`, numeric step mismatch,
out-of-range drafts, and disabled and readonly fields.

Resetting an unrelated form or canceling the owning form's reset preserves the current value.
After an uncanceled reset, Angular restores its captured initial value or the connected Angular
form's reset baseline. The pinned Base UI fixture keeps its last accepted value. The reset pair
records the resulting visible and submitted values as reviewed differences.
[Form ownership decision](../../../docs/adr/0025-separate-angular-forms-from-browser-input-bridge.md)
· [Expected differences](../../../apps/parity-testing/primitives/number-field/expected-differences.json)

## Field composition

All visible Number Field parts share Field's validity and interaction attributes. The visible input
registers its ID and focus with Field, merges authored and Field description IDs, and links a Field
Error while it is shown. The numeric input supplies native constraint errors and form data.

Paired checkpoints cover a label click, first blur, clearing a required error with zero, returning
to the initial value, disabling the Field, blocking submit on a step mismatch, successful submit,
and reset. Cursor state is checked where the reference renders it with pointer lock stubbed.
Server rendering covers the label and description associations and the filled state.

Angular's `onBlur` mode reveals a required error after the first blur of an empty field. Base UI
marks that field valid until it has been edited. On native reset the Angular Form also clears
interaction and displayed validation state. The reference retains the edited value and its Field
state. Both differences are tracked at the affected checkpoints.
[Expected differences](../../../apps/parity-testing/primitives/number-field/expected-differences.json)

## Evidence inventory and next checks

- [Local units](__tests__/number-field.spec.ts) cover `value`, form writes, reset, disabled state and numeric interactions.
- [Paired browser comparisons](../../../apps/parity-testing/primitives/number-field/README.md) cover defaults, serialization, keyboard edits, blur, paste, stepper, wheel and scrub commits.
- [Storybook browser regressions](../../../apps/visual-regression/tests/number-field.behavior.spec.ts) cover increment/decrement and press-and-hold.
- [SSR rendering](../../../apps/radix-ssr-testing/src/ssr-rendering.spec.ts) checks form and model precedence in serialized inputs.

Native IME outside Chromium, additional locales, touch and pen holds, and real pointer lock remain open. See the
[verification skill](../../../.agents/skills/radix-testing/SKILL.md),
[matrix index](../../../docs/engineering/parity-matrices.md) and
[upstream preparation guide](../../../docs/engineering/upstream-reference.md).

## Text precision and blur

The pinned cases compare draft text, `FormData`, change reasons and commit counts. With default
formatting, a typed `1.234567890123456` remains the numeric value and is displayed as `1.235` after
blur. A later focus/blur cycle keeps the numeric value and commit count. A compact display such as
`1.2K` uses the supplied numeric value on blur. Explicit rounding options apply to both a typed
value and the value supplied by the parent.
[Browser regressions](../../../apps/parity-testing/primitives/number-field/tests/number-field.parity.spec.ts)
· [Pinned validation](https://github.com/mui/base-ui/blob/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/number-field/utils/validate.ts#L118)

Blurring an untouched empty field emits no commit. An accepted clear emits one commit, while a
canceled clear or canceled rounding request emits none. A partial draft such as `-` leaves the
numeric value in place. Keyboard stepping uses the stored number when the display is synced.
Arithmetic cleanup removes representational noise within a bounded tolerance.
[Pinned blur handler](https://github.com/mui/base-ui/blob/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/number-field/input/NumberFieldInput.tsx#L139)
· [Arithmetic regressions](__tests__/number-field.spec.ts)

During a model-bound draft, writing a value from the parent updates `FormData` and retains the
displayed text and caret. On blur, a lone `-` leaves the parent value in place without a commit.
A parseable draft such as French `1,` normalizes and commits `1`. Reactive Forms
`FormControl.setValue()` and external Signal Forms model writes replace live drafts through the
value accessor. The new form value stays in place on blur.

The native Chromium IME comparisons cover live numeric candidates, confirmation, cancellation,
and rejection of nonnumeric text. A numeric candidate updates the value and `FormData`. Blur
emits the commit. Rejected text leaves the last accepted display and value in place.
[Paired scenarios](../../../apps/parity-testing/primitives/number-field/tests/number-field.parity.spec.ts)

## Stepping and commit metadata

Stepper buttons keep the full numeric value when the display is formatted. A pointer press changes
the value immediately and commits on release. A hold stops stepping at the bound. Canceled keyboard
requests and steps at a boundary emit no commit. An empty field starts at zero clamped to its bounds
without step snapping. Wheel input ignores horizontal gestures and commits an accepted vertical
step immediately. Scrub release commits once. Removing the scrub area clears the scrubbing state.

`onValueCommitted` emits `{ value, eventDetails }` with the reason and native event. The paired
fixtures compare the reason, event type and trust flag with Base UI. Angular forms keep using the
editable value model and form adapters.
[Paired scenarios](../../../apps/parity-testing/primitives/number-field/tests/number-field.parity.spec.ts)
