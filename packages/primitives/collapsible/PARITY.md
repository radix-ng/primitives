# Collapsible — parity matrix

Initial inventory: 2026-11-17. Reference pin: **Base UI 1.9.0**,
`cf696d6f6e08c699c5bda24d5a033430909f2285` ([reference manifest](../../../apps/parity-testing/reference.json)).

Primary counterpart: [collapsible](https://github.com/mui/base-ui/tree/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/collapsible).
Pinned exported parts/functions: `Root`, `Trigger`, `Panel`.

**Scope: initial source inventory and comparison backlog.** Exported local declarations and evidence
locations were inventoried; complete per-handler, per-attribute and browser equivalence has not been
established. A source observation below is not a newly passing runtime or differential result.

**Breaking changes are permitted; backward compatibility does not constrain the target.** Apply the
[state ownership/defaults contract](../../../docs/engineering/state-ownership.md) per field. Inputs,
models, outputs, defaults and part boundaries may change; do not retain compatibility mirrors or
aliases solely for the old API. Review earlier ADR decisions explicitly when replacing them.

## Public surface inventory

Source of truth: [entry barrel](index.ts). These are directly exported decorated classes, not a
claim that inherited/host-directive APIs or every upstream prop have already been compared. Exported
composition bases, guards and internal helpers are not thereby promoted to stable public widget parts.

| Angular declaration                                                                   | Selector / role                | Direct input/model/output declarations                                                                                        |
| ------------------------------------------------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| [`RdxCollapsiblePanelDirective`](src/collapsible-panel.directive.ts)                  | `[rdxCollapsiblePanel]`        | `id`                                                                                                                          |
| [`RdxCollapsiblePanelPresenceDirective`](src/collapsible-panel-presence.directive.ts) | `*rdxCollapsiblePanelPresence` | Options object with `keepMounted` and `hiddenUntilFound`.                                                                     |
| [`RdxCollapsibleRootDirective`](src/collapsible-root.directive.ts)                    | `[rdxCollapsibleRoot]`         | `open`, `openChange` (output), `defaultOpen`, `disabled`, `panelId`, `onOpenChange` (output), `onOpenChangeComplete` (output) |
| [`RdxCollapsibleTriggerDirective`](src/collapsible-trigger.directive.ts)              | `[rdxCollapsibleTrigger]`      | No direct signal input/model/output declaration.                                                                              |

Inherited classes and composed directives may add state/API. Follow those sources when completing
the comparison; similar part names or selector counts do not prove the same contract.

## State ownership and defaults

Ownership class for this entry: **UI request/controlled state**. The [shared contract](../../../docs/engineering/state-ownership.md)
distinguishes controlled UI requests, editable form models, readonly configuration, native DOM state
and derived/render state. Local writes to required form models are legitimate Angular behavior.
For strict controlled UI state, a request must not mutate the effective value before parent acceptance.

| State field / source                                                         | Current declaration       | Ownership review                                                                                            |
| ---------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [`RdxCollapsibleRootDirective.openInput`](src/collapsible-root.directive.ts) | `input` aliased to `open` | Supplied values own the effective state. `openChange` emits accepted requests and supports two-way binding. |

| Declared default / source                                                      | Declaration                           | Required comparison                         |
| ------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------- |
| [`RdxCollapsibleRootDirective.defaultOpen`](src/collapsible-root.directive.ts) | `input<boolean, BooleanInput>(false)` | Read once to initialize uncontrolled state. |

Always include allowed `false`, `0`, `''`, `[]` and `null` cases; initial parent/CVA/Signal Forms
writes; default changes after initialization; ignored/delayed/replaced controlled requests; cancellation
and native/form reset. Not every case applies to readonly or infrastructure entries: mark those
boundaries explicitly instead of converting all models to readonly inputs.

## Family-specific comparison matrix

“Source” identifies a local implementation fact. “Compare/verify/audit” is pending work. Priorities
describe the target work, not a certificate or a reproduced defect count.

| Area            | Current observation / required target comparison                                                                                                                                                                                                          | Priority        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Panel ownership | [Structural Presence](src/collapsible-panel-presence.directive.ts) owns the complete Angular view and shares the Root motion lifecycle. Default close destroys the view, reopening interrupts exit, and retained or findable panels preserve child state. | Compared subset |
| Panel surface   | Compare explicit Panel IDs, local keepMounted/hiddenUntilFound overrides, search reveal cancellation, size variables, initial motion and SSR/hydration.                                                                                                   | P2              |

Also compare the actual emitted per-part attributes/CSS variables with both the pinned declaration
files and runtime state mapping. Check native hosts, event reasons/details/default prevention,
accessibility relationships, keyboard/RTL and cleanup where applicable. Angular framework adapters
are permitted; changed observable behavior needs evidence or an explicitly reviewed deviation.

## Evidence inventory and next checks

- [Panel unit tests](__tests__/collapsible-panel.directive.spec.ts) verify construction, destruction, stable IDs on remount and retained native input state.

- [SSR consumer page](../../../apps/radix-ssr-testing/src/app/components/collapsible/page.ts) exists. Its presence does not prove initial-state, lifecycle or hydration equivalence; inspect actual assertions.

[Root tests](__tests__/collapsible-root.directive.spec.ts) verify that `open=false` takes priority over `defaultOpen=true`, late defaults
leave an uncontrolled Root closed, and a controlled request takes effect after a parent update.
The [paired browser suite](../../../apps/parity-testing/primitives/collapsible/tests/collapsible.parity.spec.ts)
covers initially closed views, CSS exit interruption, default remount and retention in hidden or
findable panels. Search activation and other motion configurations remain separate comparisons.

The Angular `open` input and `openChange` output support `[(open)]`. The Root instance's
`open()` signal reads effective state.
See the
[verification skill](../../../.agents/skills/radix-testing/SKILL.md),
[matrix index](../../../docs/engineering/parity-matrices.md) and
[upstream preparation guide](../../../docs/engineering/upstream-reference.md).
