# Portal hydration regression

Regression coverage for [ADR 0085](../../../docs/adr/0085-hydration-owned-identity-and-view-ranges.md).
The dated [investigation](../../../docs/engineering/mechanisms/portal-hydration-audit.md) preserves
the original findings and documents the Angular cancellation limitation.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs
node apps/radix-ssr-testing/hydration-audit/audit.mjs --project=chromium --case=pending-lazy-retarget
```

Run from the workspace root. The command builds real Angular AOT client/server fixtures and records
browser observations in Chromium, Firefox and WebKit by default. It exits with code 1 when a
regression invariant fails. `--port=4492` selects another unused port; `--skip-build` reuses only
fresh matching client/server builds. The target is also available as
`pnpm exec nx run radix-ssr-testing:hydration` and participates in affected CI browser jobs.

Results, SSR HTML, module hashes, checkpoints and framework-limit observations are written to
`dist/portal-hydration-audit/results/runtime-<engine>.json`. A failed run never passes by falling
back to client rendering: assertions check saved server node identities, values and ID relationships.

Accordion coverage includes `reverse-accordion-presence` and `eager-accordion-retained`. These
check generated IDs, native server-node reuse, pre-bootstrap input edits, initial keyframe
suppression and post-hydration close/reopen. Default Panels recreate children; retained Panels keep
their native input. The reverse case hydrates the second island before the first. These are Angular
hydration regressions, separate from the pinned React comparisons.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=reverse-accordion-presence
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=eager-accordion-retained
```

The `detached-dialog-close-before-trigger-hydration` case closes the eager Dialog Root via its
handle before an external Trigger hydrates. It checks server button identity, stable IDs, the ARIA
update on hydration and a single open request from the next click.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=detached-dialog-close-before-trigger-hydration
```

The `eager-radio` case verifies server node reuse, stable group, input and legend IDs, label and
description associations, focus and form selection. After hydration it checks keyboard selection,
interrupted Indicator exit, removal after completed exit, native label activation and Field
state on accepted and canceled native reset.
Group and item `inputRef` callbacks also resolve to the hydrated inputs and the group follows
post-hydration selection.
The hydrated form blocks an empty required group, focuses the original radio and submits
after a selection.
Moving the hydrated Field outside the native form keeps the original inputs and required focus.
The declaring Form emits the portaled value through its submit callback.
The moved group preserves its selection on canceled reset and restores its default on accepted reset.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-radio
```

The `reverse-checkbox-group` case renders two CheckboxGroups in deferred views. It checks that
hydrating the second group first preserves both groups' generated IDs, native inputs and Field
relationships. It also checks select-all event replay, native label activation and native form reset.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=reverse-checkbox-group
```

The `eager-label` case checks standalone Label with an authored `for`, a wrapping label and a
bound `htmlFor`. It checks server node reuse, stable IDs, accessible names and native activation.
After hydration it exercises disabled controls, nested buttons and links, replacement of the
label and control, and retargeting through `htmlFor`.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-label
```

The `eager-field` case checks server validation messages, combined authored and generated ARIA
relationships, stable IDs and node reuse. After hydration, editing clears the server error and
the native label can be removed and restored while the authored name stays available.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-field
```

The `eager-progress` case verifies reuse of the Progress Root and its four parts, stable generated
IDs and label association. Server text starts in `en-US`. The hydrated view adopts
the browser's locale, accepts value updates and reestablishes its Label after replacement.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-progress
```

The `eager-meter` case checks that Meter keeps its server nodes and IDs, applies the browser locale
to both visible and accessible text, and resizes the fill on a subsequent value change. It also
checks the authored name when the Label unmounts and the new Label association when it remounts.

```sh
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-meter
```

The `eager-separator` case checks the role and both orientation attributes on standalone and Toolbar
separators before and after hydration. It verifies that Angular reuses the server nodes, that Toolbar
distinguishes an omitted orientation from explicit `undefined`, and that clearing the authored
`hr` binding updates the original element.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-separator
```

The Scroll Area cases run under a nonce-only policy for style elements. They check the original
head stylesheet and server nodes, stable part IDs, focus and native scroll offsets.

- `eager-scroll-area` and `eager-scroll-area-no-style` check first paint, fitting and overflowing
  areas, stylesheet deduplication and the `disableStyleElements` opt-out.
- `eager-scroll-area-resize` crosses a media-query breakpoint while client modules are blocked.
  The browser clamps the horizontal offset and preserves vertical scroll. Hydration measures
  the new layout, shows only the vertical track and sets the current overflow distances.
- `eager-scroll-area-stream` performs the same resize after laying out the first HTTP part while
  the response is still open. The audit releases a second part containing Angular transfer
  state, then unblocks client modules. The server splits the HTML string produced by
  [`renderApplication`](https://angular.dev/api/platform-server/renderApplication).
- `interaction-scroll-area` holds the `@defer (hydrate on interaction)` chunk after app bootstrap.
  The original viewport keeps its native scroll during the wait. After the chunk is released,
  the activation replays once and the original trigger keeps focus.

```sh
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-scroll-area
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=eager-scroll-area-no-style
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=eager-scroll-area-resize
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=eager-scroll-area-stream
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=interaction-scroll-area
```

The `eager-slider` case blocks the Angular bundle while checking `edge` geometry for horizontal,
vertical and RTL range sliders. It includes bordered Controls with asymmetric padding and narrower
Tracks. It checks that `edge-client-only` first becomes visible after Angular measures it. After
hydration it verifies node reuse, stable IDs, keyboard edits, dragging both thumbs and native reset.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-slider
```

The `eager-tooltip` and `detached-tooltip` cases check that an initially open tooltip preserves its
server popup and description ID when its portal relocates. The detached trigger hydrates on a
native click and reconnects to the original popup. Both cases verify one popup, precedence
of a controlled closed state, and removal of the description on close.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-tooltip
node apps/radix-ssr-testing/hydration-audit/audit.mjs --skip-build --case=detached-tooltip
```

The `eager-toast` case checks the initial notification and its accessible relationships while
the client bundle is blocked. Hydration moves the original portal, viewport, and notification to
the body with their server IDs and focus intact. F6 and Escape then verify keyboard entry, one
close/remove sequence, and focus restoration. A new notification uses the same viewport and fresh
label IDs.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-toast
```

The `eager-anchored-toast` case checks the server-rendered notification and observes the Positioner's
first visible geometry after relocation to the body. Both anchors and the portal, viewport,
Positioner, Root, Arrow and labelled parts retain their server nodes. Updating `positionerProps`
moves the same toast to the second anchor with the new side, alignment and offsets. F6 and Escape
verify keyboard entry, dismissal once and focus restoration to the second anchor.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=eager-anchored-toast
```

The `interaction-toast` case renders a notification inside `@defer (hydrate on interaction)`.
The portal stays at its declaration after application bootstrap and while the first native Close
click waits for the deferred chunk. Hydration relocates the original portal, viewport and toast to
the body, preserving IDs and ARIA relationships. The replay calls the authored click handler and
starts exit once. Completing the exit removes the toast once, and a new notification uses the same
viewport with fresh label IDs.

```bash
node apps/radix-ssr-testing/hydration-audit/audit.mjs --case=interaction-toast
```
