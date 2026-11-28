# Scroll Area comparisons

Run `pnpm test-parity scroll-area` to compare Angular and pinned Base UI in Chromium, Firefox
and WebKit. The fixtures exercise native keyboard scrolling and focus, thumb and track presses
with scroll snap, pointer ownership and cancellation, short tracks, wheel chaining, and horizontal RTL scrolling.
The overscroll scenario supplies out-of-range scroll offsets to exercise thumb geometry without
relying on hardware gestures.

See the [Scroll Area matrix](../../../../packages/primitives/scroll-area/PARITY.md).
