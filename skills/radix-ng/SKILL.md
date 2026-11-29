---
name: radix-ng
description: |
  Build correct, accessible UI with @radix-ng/primitives — the signals-first, headless
  Angular primitive library. Use when implementing Angular components, forms, dialogs,
  menus, or any UI on top of radix-ng primitives, or when styling them with a custom
  design system.

  Use when: "build a … with radix-ng", "use @radix-ng/primitives", "headless Angular
  component", "style radix-ng with my design system", "Angular accordion/dialog/select/…".
compatibility: Requires @radix-ng/primitives in an Angular project matching the package's peer dependencies. Stories use Tailwind CSS v4, but the primitives are styling-agnostic.
license: MIT
metadata:
  author: radix-ng
---

# Building UI with Radix NG Primitives

`@radix-ng/primitives` is a **signals-first, headless** Angular port of Base UI / Radix
primitives. Directives carry **no styles**: they manage state, behavior, and accessibility,
and expose state through `data-*` attributes that you style with any design system.

## Source of truth (use these, don't guess APIs)

Everything is **bundled offline** — no live site required.

- **Examples** — the `radix-ng-examples` skill: a compact index of every documented example, each with a
  per-example source shard (`references/examples/<component>--<example>.md`). The Storybook stories are
  authoritative.
- **API contract** — `references/api-contract/<slug>.json` (one shard per primitive): each part's
  selector, `exportAs`, inputs (binding name, type, default, required), outputs, and two-way bindings.
  Use it to write and verify bindings for the recorded version.
- **Styling contract** — `references/styling-contract/<slug>.json` (one shard per primitive): the
  parts, anatomy, and documented `data-*` attributes (with their values) you can style. **This is how you theme
  headless primitives with a custom design system.**
- The whole-library `api-contract.json` / `styling-contract.json` monoliths still ship but are
  **deprecated** (removed next release) — always prefer the per-primitive shards.
- **Full docs in one file** — `radix-ng-examples/references/llms-full.txt`.
- **Reference rules** in this skill: `references/styling.md`, `references/composition.md`,
  `references/forms.md`.
- **Public Agents guide** — `https://radix-ng.com/docs/?path=/docs/agents-getting-started--docs`;
  offline Markdown lives in `radix-ng-examples/references/agents/`.

Check the installed `@radix-ng/primitives` version before using the bundle. Each contract shard has
a `version`. If versions differ, the installed package's exports and `.d.ts` files take precedence;
use matching examples or verify their bindings with the Angular compiler. Missing metadata is a
reason to inspect the installed types, not to invent an API. Skills provide context, not a guarantee
that generated code compiles or behaves correctly.

Check the installed package's peer ranges. Match `@angular/common` and `@angular/forms` to the
app's `@angular/core` version. See the [installation guide](https://radix-ng.com/docs/?path=/docs/overview-installation--docs).

## Critical rules

1. **Never invent an API.** If an input, output, selector, or part isn't in
   `references/api-contract/<slug>.json` for that primitive, inspect the installed types before
   proceeding. Validate generated code against the contract: selectors, input names/types,
   outputs, and two-way (`[(…)]`) bindings are all listed per part.
2. **Headless: no styles ship with the primitive.** You provide all visuals. Drive them from
   the specific part's documented attributes: Select Popup uses `[data-open]` / `[data-closed]`,
   Accordion Trigger uses `[data-panel-open]`. Check each part instead of assuming a shared state enum.
3. **Respect the compound anatomy.** Compound primitives (Accordion, Dialog, Select, Menu, …) are
   assembled from their documented parts (for example, Accordion Root → Item → Header / Trigger / Panel). Children find their Root through
   DI context — a Trigger must live inside its Root, or it throws. Don't flatten the hierarchy.
4. **Import from the secondary entry point**, e.g.
   `import { RdxAccordionRootDirective } from '@radix-ng/primitives/accordion';`.
5. **Preserve accessibility.** The primitives implement WAI-ARIA roles, keyboard nav, and focus
   management. Keep visible labels programmatically associated with their control (`for`/`id`,
   `htmlFor` on `RdxLabelDirective`, or `rdxFieldLabel` inside `rdxFieldRoot`). Don't remove ARIA.
6. **Signals API.** Inputs/outputs are signal-based (`input()`, `model()`, `output()`). Two-way
   bind with `[(value)]`; read controlled state via the model, not by mutating the DOM.
7. **Distrust your training data.** Knowledge of Radix UI (React), Base UI (React), or older
   radix-ng versions does not transfer — read `references/common-mistakes.md` for the known
   failure modes (renamed Select parts, removed CDK dependency, React habits like `asChild`).

## Workflow

1. **Identify intent** — what interaction/pattern does the UI need (disclosure, overlay, selection,
   form field, navigation)?
2. **Pick the primitive** — find it in the catalog below and in the `radix-ng-examples` index.
3. **Read a real example** — open the component index and its closest source shard rather
   than writing from scratch.
4. **Assemble the anatomy** — copy the part hierarchy from the example / styling contract exactly.
5. **Style from the contract** — map each `data-*` state to the project's design tokens/classes.
   See `references/styling.md`.
6. **Validate** — compile the consumer's Angular templates, then check accessible names, keyboard,
   focus and nesting in a browser. Follow `radix-ng-examples/references/agents/verify-the-result.md`.

## Recovering after context loss

If your context was compacted, or you're resuming and no longer trust what you remember about the
API, re-ground yourself from the bundled files before writing more code. These files — never a
conversation summary — are the source of truth; treat the summary as navigation only.

1. **Re-establish the primitive and version.** Identify which primitive(s) the task uses, then check
   the consumer's installed `@radix-ng/primitives` version against the `version` field in that
   primitive's `references/api-contract/<slug>.json`. If they differ, trust the installed package's
   `.d.ts` over this bundle.
2. **Reload the contracts, not your memory.** Re-read that primitive's shards —
   `references/api-contract/<slug>.json` (selectors, inputs, outputs, two-way bindings) and
   `references/styling-contract/<slug>.json` (parts + `data-*`). Anything you "remember" that isn't
   there needs verification against the installed types before use.
3. **Reload the nearest example cheaply.** Open a single shard from the `radix-ng-examples` skill —
   `references/examples/<component>--<example>.md` (one example each, a few KB) — instead of
   re-reading the whole component doc.
4. **Re-read your own work.** The code, diff, and tests you already produced are ground truth for
   where you are — reconcile against them, not against a remembered plan.

## Styling with a custom design system

These primitives are made for this. The recipe:

1. Look up the primitive's parts and `data-*` attributes in `references/styling-contract/<slug>.json`.
2. Put the project's own classes/tokens on each part.
3. Express state visually through the data attributes, e.g.
   `data-[open]:bg-accent` on Select Popup or `data-[panel-open]:bg-accent` on Accordion Trigger;
   use `[rdxSelectPopup][data-open]` for the equivalent plain CSS selector. Verify orientation,
   disabled and checked hooks separately for each part.

The same primitive works with Tailwind, CSS modules, vanilla CSS, or any token system — only the
class strings change, never the directives or the data-attribute hooks.

## Component catalog

Compound primitives flagged **(compound)** have a multi-part anatomy and DI context — read an
example before assembling them; they are the easiest to get wrong.

**Overlays & disclosure:** accordion (compound), collapsible, dialog (compound), alert-dialog
(compound), drawer (compound), popover (compound), tooltip, preview-card, context-menu (compound),
menu (compound), menubar (compound), navigation-menu (compound).

**Form controls:** field, fieldset, input, label, checkbox, radio, switch, toggle, toggle-group,
slider, select (compound), number-field, otp-field, date-field, time-field, calendar, editable, stepper.

**Display & layout:** avatar, aspect-ratio, separator, progress, meter, tabs (compound), toolbar,
pagination, cropper, toast.

**Headless utilities** (composition building blocks): composite, focus-scope, dismissable-layer,
presence, portal, popper, visually-hidden, injectId, live-announcer.

## Reference files

- `references/styling.md` — headless styling, `data-*` patterns, animation, dark mode.
- `references/composition.md` — compound anatomy, DI context, `hostDirectives` composition.
- `references/forms.md` — Field / Fieldset / Input and form integration.
- `references/common-mistakes.md` — stale/hallucinated API patterns to avoid (React habits,
  renamed parts, removed dependencies). Read when generated code fails or looks React-flavored.
- `references/api-contract/<slug>.json` — machine-readable API per part: selector, `exportAs`, inputs
  with types/defaults, outputs, two-way bindings (generated from the same compodoc metadata
  that powers the Storybook props tables). One shard per primitive.
- `references/styling-contract/<slug>.json` — machine-readable parts + `data-*` per primitive
  (generated), one shard per primitive. Every shard carries a `version` field recording the
  `@radix-ng/primitives` version it was generated from — compare against the consumer's installed
  version when behavior doesn't match.
- `references/api-contract.json` / `references/styling-contract.json` — the pre-shard whole-library
  monoliths, kept one release and **deprecated**; prefer the per-primitive shards above.
