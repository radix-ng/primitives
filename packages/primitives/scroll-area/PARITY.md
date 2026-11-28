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

## Open work

| Priority | Area                  | Follow-up                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P2       | SSR and DOM lifetime  | Compare first paint and hydration with and without overflow. Angular injects the default scrollbar-hiding stylesheet in the browser and preserves hidden tracks and Corner through `display:none`. Base UI includes the stylesheet in Root's render and omits hidden parts by default. Verify CSP, `keepMounted`, live content and viewport resize, and preserved scroll position before deciding the Angular contract. |
| P2       | Overflow distance CSS | Base UI registers these variables as non-inheriting outside WebKit. Angular custom properties inherit. Check descendant masks and composed consumers before changing inheritance.                                                                                                                                                                                                                                       |
| P3       | Real input            | Verify multi-touch, momentum capture and native rubber-band overscroll on physical devices. Browser fixtures use synthetic secondary pointer and overscroll inputs.                                                                                                                                                                                                                                                     |

## Verification

- [Paired Playwright suite](../../../apps/parity-testing/primitives/scroll-area/README.md) covers
  eight cases against the pin and one Angular-only regression in Chromium, Firefox and WebKit.
- [Vitest](__tests__/scroll-area-root.spec.ts) covers host attributes, touch-modality scroll,
  programmatic scroll and CSP. [Storybook behavior tests](../../../apps/visual-regression/tests/scroll-area.behavior.spec.ts)
  exercise layout and Tabs composition in Chromium.
