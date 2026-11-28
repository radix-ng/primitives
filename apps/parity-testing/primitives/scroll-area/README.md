# Scroll Area comparisons

Run `pnpm test-parity scroll-area` to compare Angular and pinned Base UI in Chromium, Firefox
and WebKit. The fixtures exercise native keyboard scrolling and focus, thumb and track presses
with scroll snap, pointer ownership and cancellation, short tracks, wheel chaining, and horizontal RTL scrolling.
The overscroll scenario supplies out-of-range scroll offsets to exercise thumb geometry without
relying on hardware gestures.

The resize case covers visibility, `keepMounted`, offset clamping on the axis that stops overflowing,
and preservation on the other axis. The two reviewed differences record Angular's retained hidden
default track and Corner hosts when the pin omits them. The overflow CSS case checks direct reads,
explicit inheritance, and aliases in all three engines. The [Angular hydration audit](../../../radix-ssr-testing/hydration-audit/README.md)
covers server HTML and CSP, resize before bootstrap, streamed HTML delivery, and native offset and
focus retention during eager and deferred hydration.

See the [Scroll Area matrix](../../../../packages/primitives/scroll-area/PARITY.md).
