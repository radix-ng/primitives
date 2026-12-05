# Avatar — parity matrix

Initial inventory: 2026-11-17. Reference pin: **Base UI 1.9.0**,
`cf696d6f6e08c699c5bda24d5a033430909f2285` ([reference manifest](../../../apps/parity-testing/reference.json)).

Primary counterpart: [avatar](https://github.com/mui/base-ui/tree/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/avatar).
Pinned exported parts/functions: `Root`, `Image`, `Fallback`.

**Scope: public surface inventory and paired native image loading cases.** The browser suite compares
the Angular image host with Base UI `Avatar.Image keepMounted`.

**Breaking changes are permitted; backward compatibility does not constrain the target.** Apply the
[state ownership/defaults contract](../../../docs/engineering/state-ownership.md) per field. Inputs,
models, outputs, defaults and part boundaries may change; do not retain compatibility mirrors or
aliases solely for the old API. Review earlier ADR decisions explicitly when replacing them.

## Public surface inventory

Source of truth: [entry barrel](index.ts). These are directly exported decorated classes, not a
claim that inherited/host-directive APIs or every upstream prop have already been compared. Exported
composition bases, guards and internal helpers are not thereby promoted to stable public widget parts.

| Angular declaration                                              | Selector / role           | Direct input/model/output declarations                                                      |
| ---------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------- |
| [`RdxAvatarFallbackDirective`](src/avatar-fallback.directive.ts) | `span[rdxAvatarFallback]` | `delayMs`                                                                                   |
| [`RdxAvatarImageDirective`](src/avatar-image.directive.ts)       | `img[rdxAvatarImage]`     | `src`, `srcSet`, `sizes`, `crossOrigin`, `referrerPolicy`, `onLoadingStatusChange` (output) |
| [`RdxAvatarRootDirective`](src/avatar-root.directive.ts)         | `span[rdxAvatarRoot]`     | No direct signal input/model/output declaration.                                            |

Inherited classes and composed directives may add state/API. Follow those sources when completing
the comparison; similar part names or selector counts do not prove the same contract.

## State ownership and defaults

Ownership class for this entry: **Readonly data/configuration**. The [shared contract](../../../docs/engineering/state-ownership.md)
distinguishes controlled UI requests, editable form models, readonly configuration, native DOM state
and derived/render state. Local writes to required form models are legitimate Angular behavior.
For strict controlled UI state, a request must not mutate the effective value before parent acceptance.

No direct open/value/checked/pressed model was found in the exported decorated classes.
This is **not** a claim of statelessness: composition, services, native DOM or internal signals can
own state. The family-specific matrix below identifies the relevant boundary.

No explicit default-prefixed signal input/model was found in these local declarations. Inherited
defaults still require inspection. Readonly input/configuration defaults are not uncontrolled state
seeds; do not add dummy defaultValue/valueChange APIs to satisfy a template.

Always include allowed `false`, `0`, `''`, `[]` and `null` cases; initial parent/CVA/Signal Forms
writes; default changes after initialization; ignored/delayed/replaced controlled requests; cancellation
and native/form reset. Not every case applies to readonly or infrastructure entries: mark those
boundaries explicitly instead of converting all models to readonly inputs.

## Family-specific comparison matrix

“Source” identifies a local implementation fact. “Compare/verify/audit” is pending work. Priorities
describe the target work, not a certificate or a reproduced defect count.

| Area                  | Current observation / required target comparison                                                                                      | Priority |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Loading state         | The rendered image owns request timing and load status. The browser defers a distant lazy image until scrolling brings it into range. | Covered  |
| Fallback lifecycle    | Compare delayed fallback, cached/broken images, src replacement, stale load events and destruction during a pending delay.            | P2       |
| Native image contract | Compare alt/accessibility, ref/host adaptation, load callbacks and SSR initial image/fallback output.                                 | P2       |

Also compare the actual emitted per-part attributes/CSS variables with both the pinned declaration
files and runtime state mapping. Check native hosts, event reasons/details/default prevention,
accessibility relationships, keyboard/RTL and cleanup where applicable. Angular framework adapters
are permitted; changed observable behavior needs evidence or an explicitly reviewed deviation.

## Evidence inventory and next checks

- [Local unit files](__tests__): **2 files discovered**; not a passing-test count.
- [Pinned Avatar suite](../../../apps/parity-testing/primitives/avatar) checks network requests before
  and after scroll, fallback visibility, source replacement and error recovery in Chromium, Firefox
  and WebKit.
- [SSR consumer page](../../../apps/radix-ssr-testing/src/app/components/avatar/page.ts) checks that the
  lazy image and fallback are present in server HTML.

Extend paired coverage for delayed fallback, cached images and hydration. See the
[verification skill](../../../.agents/skills/radix-testing/SKILL.md),
[matrix index](../../../docs/engineering/parity-matrices.md) and
[upstream preparation guide](../../../docs/engineering/upstream-reference.md).
