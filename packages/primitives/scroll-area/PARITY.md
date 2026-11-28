# Scroll Area — parity matrix

The 2026-11-28 audit compares Radix NG with **Base UI 1.9.0** at
`cf696d6f6e08c699c5bda24d5a033430909f2285`
([reference manifest](../../../apps/parity-testing/reference.json),
[pinned source](https://github.com/mui/base-ui/tree/cf696d6f6e08c699c5bda24d5a033430909f2285/packages/react/src/scroll-area)).

## Parts and state

Both implementations expose Root, Viewport, Content, Scrollbar, Thumb and Corner.
The native Viewport owns `scrollTop` and `scrollLeft`. Its measurements determine the
thumb position, overflow state and corner size. See the [entry point](index.ts).

Root accepts `overflowEdgeThreshold` in numeric and per-edge forms. Angular reads direction
through DI or the `dir` input and the nonce through `CSP_NONCE`. Scrollbar accepts
`orientation` and `keepMounted`. Both libraries expose the same names for the overflow
flags and the size and distance CSS variables.

## Verified behavior

| Area                | Paired coverage                                                                                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pointer lifetime    | A single captured pointer owns the drag. Another pointer's thumb press, move, and cancellation have no effect. Cancelling or moving without the primary button restores the inline snap setting and releases capture. |
| Scroll snap         | Track presses suspend snapping before the native scroll position changes. Thumb and track drags can land between snap points. Release restores snapping.                                                              |
| Focus and semantics | Tab reaches an overflowing Viewport with no default role. The Viewport scrolls by keyboard. Pressing the Thumb or Scrollbar preserves focus. Scrollbar and Corner default to `aria-hidden`.                           |
| Track geometry      | A track shorter than its minimum Thumb length allows neither an inverted drag nor a click-to-scroll jump. Horizontal track presses and drags move in the expected direction in RTL.                                   |
| Wheel               | Scrolling over the track moves the Viewport, and scrolling outward at the boundary chains to the page.                                                                                                                |
| Overscroll          | Injected out-of-range offsets shorten the vertical and RTL horizontal Thumb and keep it pinned at the affected edge. The resting size returns when the native scroll range resumes.                                   |

Angular also restores the Viewport's inline snap value and priority when a captured Thumb is
removed. An unrelated track press cannot reposition an active drag. These cases have local
browser coverage. The Storybook smoke tests cover Viewport and Tabs composition, including
the tab list role and arrow navigation.

## Resize, CSS and server rendering

- The resize comparison checks `keepMounted`, track and Corner visibility, tab order and the
  native scroll position. On the axis that stops overflowing the browser clamps the offset. The
  other axis keeps its position. Angular keeps consumer-declared Scrollbar and Corner hosts
  hidden in the DOM. The pin omits them by default. These are the two reviewed DOM differences.
- Chromium and Firefox use registered non-inheriting overflow distances. WebKit keeps ordinary
  inheritance, as in the pin. The paired suite checks Viewport values, the direct-child
  `inherit` override and an inheriting alias. Storybook checks the vertical fade and the mask
  on a composed Tabs list.
- Angular emits one scrollbar-hiding style element in the document head on the server. The pin
  emits its stylesheet during Root rendering. The Angular-only
  [hydration audit](../../../apps/radix-ssr-testing/hydration-audit/README.md) verifies first paint
  under CSP, the opt-out, and reuse of the style and part nodes.
- A responsive resize before client modules load clamps only the horizontal offset and
  preserves focus and vertical scroll. Hydration measures the current size and updates the
  tracks, Corner and overflow distances. A streamed HTTP case sends the serialized view first
  and holds transfer state until after the browser has laid out and resized the view.
- A `hydrate on interaction` case keeps the server viewport and offsets while the island
  chunk is held. The activation replays exactly once after hydration and retains focus on
  the original trigger.

## Open work

- Verify multi-touch, momentum capture and native rubber-band overscroll on physical devices.
  The paired fixtures supply synthetic secondary pointer events and out-of-range offsets.

## Verification

- [Paired Playwright suite](../../../apps/parity-testing/primitives/scroll-area/README.md) covers
  ten cases against the pin and one Angular-only regression in Chromium, Firefox and WebKit.
- The five Scroll Area [hydration cases](../../../apps/radix-ssr-testing/hydration-audit/README.md)
  run in Chromium, Firefox and WebKit.
- [Vitest](__tests__/scroll-area-root.spec.ts) covers host attributes, touch-modality scroll,
  programmatic scroll and CSP. [Storybook behavior tests](../../../apps/visual-regression/tests/scroll-area.behavior.spec.ts)
  exercise layout, masks and Tabs composition in the same three engines.
