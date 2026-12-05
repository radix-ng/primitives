# Forms

How Radix NG form controls integrate with Angular's form systems.

Radix NG controls are **form-agnostic**. They do not ship a validation engine, a schema layer, or a
submit lifecycle — Angular already owns those. A control's only job is to edit a value and expose its
state; you wire that value into Reactive Forms, template-driven forms, or Signal Forms exactly as you
would for any Angular control.

This keeps the same control usable across every Angular form API, and means the integration code you
write today carries forward as you adopt newer form systems. See [Why this is
forward-compatible](#why-this-is-forward-compatible) for how that holds up against Signal Forms.

> Upgrading from 1.0.10? The [forms migration guide](forms-migration.md) separates
> the additive adapters from the Date and Time Field empty-value breaking change.

## Three parts

Form support in Radix NG is split into independent layers. You can use any on its own, but they are
designed to compose into **Form → Field → Control**.

1. **The control** — owns the value. Every form control exposes its value as a signal `model()`
   (`value` for value controls, `checked` for toggles), and most non-native controls also implement
   `ControlValueAccessor` so `formControl` / `ngModel` work. This is the value I/O layer.
2. **[`Field`](../components/field.md)** — owns presentation and accessibility. It wires a
   label, description, and error message to the control with `for` / `id` / `aria-describedby`, and
   reflects field state through `data-*` attributes. `Field` does not run validation; state reaches it
   through explicit inputs or the small Angular Forms / Signal Forms adapters.
3. **[`Form`](../components/form.md)** — owns the `<form>`. It maps server/external errors
   onto fields by `name`, clears them as the user edits, coordinates submission and first-invalid
   focus, and resets field state on native reset. Controls and adapters own the values and validation.

A control works without `Field`, `Field` works with any control, and `Form` is optional on top. Reach
for `Field` when a control needs a label, description, error text, or shared invalid / disabled /
required state; reach for `Form` when you also need server-error mapping, submit handling, or reset
handling across the whole form.

## Angular forms and browser forms

Angular form integration and browser form participation serve different purposes. A custom control's
`ControlValueAccessor` or Signal Forms `FormValueControl` connects its value, validators and
interaction state to Angular. That connection does not require an additional native input.

The browser separately handles `FormData`, autofill and native constraint validation. A custom Select
made of a button and popup needs a native representation for those capabilities. Its technical input
is a bridge to HTML behavior, used by Angular and React implementations alike. A hidden submission
input can carry a value; a visually hidden text input can also participate in autofill and native
constraints. `type="hidden"` inputs do not participate in constraint validation.

When an existing native input represents the submitted value, the primitive reuses it. The common
`useNativeFormControl` bridge coordinates ownership, attributes, events and cleanup; matching a
browser-autofilled string to a selected item remains the primitive's responsibility.

For Select, prefer `nativeInput()` for signal-based Angular access. Callback `inputRef` is available
as a Base UI naming adaptation. Angular validators and Field state remain the application validation
owners; browser validation is an additional capability. See the
[Select native forms example](?path=/story/primitives-select--native-forms) and
[ADR 0025](https://github.com/radix-ng/primitives/blob/main/docs/adr/0025-separate-angular-forms-from-browser-input-bridge.md)
for the architectural decision.

## Form: server errors, submit, reset

[`Form`](../components/form.md) (`form[rdxFormRoot]`, entry `@radix-ng/primitives/form`)
rides the native `<form>`:

- **Server errors** — bind `[errors]="{ email: 'Already taken' }"`. Each key matches a `Field`'s `name`
  (explicit or inferred by `rdxNgControlField` from `formControlName` / `ngModel`);
  the matched field becomes invalid and its messages flow to `rdxFieldError` (`err.messages()`). Editing
  the field clears its error and `onClearErrors` emits the remaining map (treat it like any `*Change`).
- **Submit** — an invalid registered field blocks submission and receives focus. For application
  handling, bind `(onFormSubmit)` to receive serialized form values and keep the current page.
  For browser submission, set an explicit `action` or submitter `formaction` and leave
  `onFormSubmit` unbound. A form adapter can also own submission.
- **Reset** — native `reset` clears external errors and re-syncs every field's touched/dirty/focused/filled.

`onFormSubmit` vs `(ngSubmit)`: the Form never `stopPropagation`s, so Reactive Forms' `(ngSubmit)` keeps
firing on the same element — **pick one as your source of truth**. Named composite controls (Checkbox,
Checkbox Group, Switch, Radio Group, Toggle Group, Select, Combobox, Autocomplete, Number Field, and
Slider) participate in `FormData` directly. Scalar values produce one entry; array controls produce
repeated entries under the same name. Checkbox and Switch follow native checkbox semantics: the off
state contributes no entry unless `uncheckedValue` is set. For Checkbox Group, put `name` on the group
and `value` on each child.

Bind `[form]` to associate a control with an external form. Native reset restores a control's initial
value through the connected Angular control and clears touched/dirty state; Angular Forms remains the
owner of the model, validation, and interaction state. Optional native Checkbox, Switch, and Radio
input parts are not required for `FormData`; keep them when you need native constraint validation.
Radio item inputs additionally support `<label>` activation and native input/change events.

For object selections, pass `itemToStringValue` to Select or Combobox; conventional `{ value, label }`
items serialize their `value` member by default. Autocomplete normally submits through its visible
text input (and falls back to a hidden entry when that input is portalled), Slider through its range
inputs, and Number Field generates a hidden entry only when its optional native number input is absent.

## Control reference

Every control exposes its value as a signal `model()`, so two-way binding (`[(value)]` /
`[(checked)]`) works everywhere. Controls that additionally integrate with **Reactive Forms and
template-driven forms** do so through `ControlValueAccessor` (`formControl`, `formControlName`,
`ngModel`).

| Control                                                   | Model signal                   | Reactive & template-driven forms   |
| --------------------------------------------------------- | ------------------------------ | ---------------------------------- |
| [Input](../components/input.md)               | `value`                        | ✅ native (`DefaultValueAccessor`) |
| [Checkbox](../components/checkbox.md)         | `checked` (+ `indeterminate`)  | ✅                                 |
| [Checkbox Group](../components/checkbox.md)   | `value` (`string[]`)           | ✅                                 |
| [Switch](../components/switch.md)             | `checked`                      | ✅                                 |
| [Radio Group](../components/radio.md)   | `value`                        | ✅                                 |
| [Slider](../components/slider.md)             | `value` (`number \| number[]`) | ✅                                 |
| [Number Field](../components/number-field.md) | `value`                        | ✅                                 |
| [Toggle Group](../components/toggle-group.md) | `value`                        | ✅                                 |
| [Select](../components/select.md)             | `value`                        | ✅                                 |
| [Combobox](../components/combobox.md)         | `value`                        | ✅                                 |
| [Autocomplete](../components/autocomplete.md) | `value`                        | ✅                                 |
| [Date Field](../components/date-field.md)     | `value`                        | Two-way binding                    |
| [Time Field](../components/time-field.md)     | `value`                        | Two-way binding                    |
| [Editable](../components/editable.md)         | `value`                        | Two-way binding                    |

## Reactive Forms

Bind a control with `formControl` or `formControlName`. Native inputs work through Angular's built-in
`DefaultValueAccessor`; custom controls (Checkbox, Switch, Radio, Slider, Number Field, Toggle Group,
Select, Combobox, and Autocomplete) provide their own `ControlValueAccessor`, so the binding is
identical:

```ts
@Component({
  imports: [ReactiveFormsModule, RdxInputDirective, RdxSwitchRoot /* … */],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input rdxInput formControlName="email" type="email" />

      <button rdxSwitchRoot formControlName="newsletter">
        <span rdxSwitchThumb></span>
      </button>
    </form>
  `
})
export class SignupForm {
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    email: this.fb.control('', [Validators.required, Validators.email]),
    newsletter: this.fb.control(false)
  });

  submit(): void {
    this.form.markAllAsTouched();
  }
}
```

Angular owns validation and submission. To surface the resulting state to the user, wrap the control
in a `Field` (next section).

### Interaction, validation, and reset

Every control in the table with Reactive Forms support also mirrors its same-host `NgControl`
interaction state. `control.dirty` and `control.touched` appear as `data-dirty` and `data-touched` on
the control's state-bearing part (the root, trigger, or input, depending on the primitive). Angular's
default `reset()`, `markAsPristine()`, and `markAsUntouched()` transitions remove those attributes
again. The same bridge is used by `ngModel`.

Validation status follows the same path. `VALID` emits `data-valid`, `INVALID` emits `data-invalid` and
`aria-invalid="true"`, while `PENDING` and `DISABLED` are neutral (neither validity attribute). Angular's
`ValidationErrors` map is normalized on the directive's `validationErrors()` signal as
`{ kind, message? }[]`: the object key becomes `kind`, and a string value or nested `message` is
preserved. Explicit `[invalid]`, `[pending]`, and `[errors]` inputs are merged with the Angular state.
No `data-pending` attribute is added because Base UI does not publish one.

This keeps the control itself synchronized without manual state bindings. To make a wrapping
`rdxFieldRoot` read that same state, add `rdxNgControlField` next to `formControl`, `formControlName`, or
`ngModel` as shown below. The adapter reports actual Angular state; Field's `validationMode` remains the
single display gate. Radix NG does not invent localized messages for Angular's built-in validator keys.

## Template-driven Forms

Use `[(ngModel)]` with `FormsModule`. The same controls that support Reactive Forms support
template-driven forms — they share the `ControlValueAccessor` mechanism:

```ts
@Component({
  imports: [FormsModule, RdxFieldRoot, RdxNgControlField, RdxInputDirective],
  template: `
    <div rdxFieldRoot required>
      <input [(ngModel)]="email" rdxInput rdxNgControlField name="email" required />
    </div>
  `
})
export class Example {
  email = '';
}
```

Select now binds directly through `ngModel` on its root:

```html
<div rdxSelectRoot [(ngModel)]="country" name="country">
  <button rdxSelectTrigger>…</button>
</div>
```

Controls without a `ControlValueAccessor` (Date Field, Time Field, Editable) use two-way binding on
their `value` model instead.

## Surfacing Angular Forms state with Field

`Field` reflects form state as `data-*` attributes for styling and wires accessibility relationships.
Use the explicit `rdxNgControlField` adapter on the control that already carries `formControl`,
`formControlName`, or `ngModel`. It maps `invalid`, `pending`, `disabled`, `dirty`, `touched`, and
normalized validation errors into the enclosing Field without repeating the form-control expression or
state bindings:

> **Validation is owned by Angular's form systems, not by `Field`.** Unlike Base UI's Field — which
> ships its own validation (`validate`, `validationMode`, a `Validity` part over the native
> `ValidityState`) — Radix NG deliberately does **not** port that surface. Reactive, template-driven, and
> Signal Forms already own validation in Angular; `Field` only gates and reflects the result and wires
> ARIA. Its tri-state validity and error matching still follow Base UI semantics.

```html
<div rdxFieldRoot required>
  <label rdxFieldLabel>Email</label>
  <input rdxFieldControl rdxNgControlField type="email" formControlName="email" />
  <p rdxFieldDescription>Use the email connected to your account.</p>
  <p rdxFieldError match="required">Email is required.</p>
  <p rdxFieldError match="email">Enter a valid email address.</p>
</div>
```

The directive is exported from the existing Field entry:

```ts
import { RdxNgControlField } from '@radix-ng/primitives/field';
```

- `validationMode` (`onBlur` by default) decides when actual client invalidity becomes visible. A submit
  through `rdxFormRoot` reveals pristine invalid fields and focuses the first one.
- `PENDING` and `DISABLED` stay tri-state neutral. Explicit/server invalidity still wins, matching Base
  UI's controlled-invalid precedence.
- `rdxFieldError[match]` selects an Angular error key (`required`, `email`, `minlength`, or a custom key).
  Only the visible error id is added to `aria-describedby`.
- Custom validators can return `{ key: { message: '…' } }`; render normalized messages through
  `#error="rdxFieldError"` and `error.messages()`. Form-level server errors use the same messages channel.
- `formControlName` and named `ngModel` infer the Field name for `rdxFormRoot[errors]`. An explicit
  `rdxFieldRoot[name]` wins for nested or remapped server keys. Standalone `[formControl]` has no name, so
  set one on Field when server routing is needed.

The same adapter works on compound-control roots:

```html
<div rdxFieldRoot>
  <label rdxFieldLabel>Country</label>
  <div rdxSelectRoot rdxNgControlField formControlName="country">
    <button rdxSelectTrigger>…</button>
  </div>
</div>
```

For custom form systems, or when intentionally avoiding the adapter, Field's explicit state inputs remain
available:

`Field` inputs and the attributes they project:

| Input                | Attribute       | Meaning                               |
| -------------------- | --------------- | ------------------------------------- |
| `invalid`            | `data-invalid`  | Form model reports client invalidity. |
| `disabled`           | `data-disabled` | Control is disabled.                  |
| `required`           | `data-required` | Control is required.                  |
| `dirty`              | `data-dirty`    | Value changed from its initial value. |
| `touched`            | `data-touched`  | Control was blurred after focus.      |
| `filled` (override)  | `data-filled`   | Control has a non-empty value.        |
| `focused` (override) | `data-focused`  | Control is focused.                   |

`filled` and `focused` are derived automatically for native controls. Override them only when a custom
control's DOM events are not enough for `Field` to infer the state.

`rdxFieldControl` keeps the ARIA wiring (`id`, `aria-describedby`, `aria-invalid`) regardless of which
form API drives the value, so the accessibility layer is the same across all of them.

## Custom controls

A custom control plugs into Reactive / template-driven forms by composing `RdxControlValueAccessor`
from `@radix-ng/primitives/core` as a host directive — the same helper Checkbox, Switch, Slider, and
Number Field use:

```ts
import { RdxControlValueAccessor } from '@radix-ng/primitives/core';

@Component({
  selector: 'my-control',
  hostDirectives: [{ directive: RdxControlValueAccessor, inputs: ['value'] }]
})
export class MyControl {
  private readonly cva = inject(RdxControlValueAccessor);
  // read this.cva.value(), call this.cva.setValue(...) on user interaction
}
```

If the control wraps a native form element, you usually don't need this — Angular's built-in value
accessors already handle it, as `rdxInput` relies on.

## Signal Forms

[Signal Forms](https://angular.dev/guide/forms/signals/overview) (`@angular/forms/signals`) is **stable since
Angular 22**. It is a **parallel** mechanism to `ControlValueAccessor`, not a replacement: a control can
satisfy both at once. Most Radix NG controls are dual; `date-field`, `time-field`, and `editable`
currently expose only the Angular-native Signal Forms value contract. See the
[runtime-verified matrix](../components/signal-forms.md#control-integration-matrix) for the
exact boundary.

Radix NG controls already expose the structural contract Signal Forms binds to:

- **`FormValueControl<T>`** — a `value = model<T>()` member (Input, Radio, Select, Slider, Number /
  Date / Time Field, Editable, Toggle / Checkbox Group, Combobox, Autocomplete).
- **`FormCheckboxControl`** — a `checked = model<boolean>()` member, with no `value` member (Checkbox,
  Switch).

Use a concrete empty value in the Signal Forms model. Angular's `FieldTree` treats an `undefined`
object property as an absent optional child, so `[formField]="form.date"` cannot bind while `date` is
`undefined`. Use `''` for text controls, `[]` for groups/multiple selection, and `null` for nullable
controls such as Radio, Select, Number Field, Combobox, Date Field, and Time Field.

Beyond the required `value` / `checked` model, **every** form control also exposes the optional
`FormUiControl` surface — `invalid`, `pending`, `errors`, `touched` (a `model()` plus a `touch` output),
and `dirty` — and reflects the Base UI validity/interaction contract as `data-invalid` / `data-valid` /
`data-touched` / `data-dirty` and `aria-invalid`. Pending stays neutral (neither valid nor invalid) and
is read directly from Angular's `field().pending()` signal when an application needs progress UI. All
14 controls also participate in `FieldState.reset()`, restoring the value and clearing touched/dirty.

```html
<input rdxInput [formField]="form.email" />
```

(The 14 controls share this surface through a small `RdxFormUiControlBase` in
`@radix-ng/primitives/core`; all `implements FormValueControl` / `FormCheckboxControl` except Slider,
whose `number | number[]` value collides with the shim's scalar `min`/`max` — it ships the same
runtime surface.)

### One recipe, two Angular APIs

The [paired account recipes](../components/signal-forms.md#one-recipe-two-angular-apis) keep
the complete UI and behavior identical across Reactive Forms and Signal Forms: async validation,
pending/submitting feedback, a backend field error, dirty/touched state, successful submission, and
reset. The comparison isolates the Angular-native migration surface instead of introducing a separate
Radix NG form model.

### The Signal Forms adapter

Surfacing field state in `Field` is handled by the **optional** `@radix-ng/primitives/signal-forms`
entry — the only entry that imports `@angular/forms/signals`, so Reactive-only consumers never pull it
in. It ships two directives:

- **`rdxSignalField`** — sits on the control next to `[formField]` and maps the field's
  `invalid` / `pending` / `disabled` / `required` / `dirty` / `touched` and error messages onto the enclosing
  `Field`. The field expression is bound **once** (on `[formField]`); no manual
  `[invalid]` / `[touched]` / `[dirty]` on `rdxFieldRoot`.
- **`rdxSignalForm`** — sits on `form[rdxFormRoot]`, aggregates the form-level `data-*` attributes and
  routes field errors to a `Field` by its `name` (dotted paths like `address.street` resolve).

Per field, surface its errors **one** of two ways: put `rdxSignalField` on the control (per-field), or
give the `Field` a `name` and let `rdxSignalForm` route them (form-level) — no `rdxSignalField` needed.
Both at once is harmless (`messages()` dedupes), but prefer one mode.

```ts
import { form, FormField, required } from '@angular/forms/signals';
import { RdxSignalField, RdxSignalForm } from '@radix-ng/primitives/signal-forms';
```

```html
<form rdxFormRoot [rdxSignalForm]="loginForm">
  <div rdxFieldRoot>
    <label rdxFieldLabel>Email</label>
    <input rdxFieldControl [formField]="loginForm.email" rdxSignalField />
    <p rdxFieldError #err="rdxFieldError">{{ err.messages().join(' ') }}</p>
  </div>
</form>
```

See the [Signal Forms](../components/signal-forms.md) page for a live example. Without the
adapter you can still map Signal Forms state onto `Field` inputs by hand
(`[invalid]="!email().valid()"`, etc.) — the adapter just removes that boilerplate.

Signal Forms owns validity and can own the full `submit()` lifecycle. Add `rdxSignalSubmit` to opt in;
the form must define `submission.action`:

```html
<form rdxFormRoot [rdxSignalForm]="loginForm" rdxSignalSubmit>…</form>
```

Angular then marks fields touched, guards concurrent submits, drives `submitting()`, and attaches
returned submission errors to their target fields. Radix NG keeps error presentation and first-invalid
focus. Without `rdxSignalSubmit`, the existing `rdxFormRoot.onFormSubmit` path is unchanged. The Form's
own `errors` input remains a separate Base UI-compatible eager server-error channel in either mode.
Those external errors continue to block submission until they are cleared on edit.
See ADR 0018 and ADR 0020 for the adapter boundaries.

For reset, let Angular own both the model and interaction state. Prevent the browser from separately
restoring DOM defaults and pass the application initial value to the root field:

```html
<form rdxFormRoot [rdxSignalForm]="profileForm" (reset)="resetProfile($event)">
  <!-- fields -->
  <button type="reset">Reset</button>
</form>
```

```ts
resetProfile(event: Event) {
  event.preventDefault();
  this.profileForm().reset(this.initialProfile);
}
```

The [full lifecycle recipe](../examples/signal-forms--async-validation-and-reset-lifecycle.md)
combines this with `validateAsync`, pending UI, Fieldset composition, and Angular-owned submission.

## Why this is forward-compatible

The two-layer split is what keeps your form code stable as Angular's form APIs evolve:

- **The control's value contract does not change.** `value` / `checked` signal `model()`s are the same
  members Signal Forms binds to, so existing controls are already contract-ready.
- **Existing `ControlValueAccessor`s stay.** Signal Forms is parallel to them; dual controls keep their
  Reactive and template-driven path, while Signal-only controls are called out explicitly in the matrix.
- **`Field` stays form-agnostic.** It maps state via inputs onto `data-*` regardless of which form
  system produced that state, so the presentation and accessibility layer is untouched by a migration.

In practice, moving a form to Signal Forms changes the binding + adapter pair on the control
(`formControlName="email" rdxNgControlField` → `[formField]="form.email" rdxSignalField`). The control
inventory, Field anatomy, `validationMode`, error parts, `data-*` styling contract, and accessibility
wiring all carry over unchanged.
