# Particle Network Background — Design Spec

Date: 2026-08-04

## Context

Following the minimal landing redesign (`2026-08-03-minimal-landing-redesign-design.md`),
five of the six sections — `About`, `Music`, `Gallery`, `Tour`, `Contact` — render on a
flat solid `bg-black` with no imagery behind the content, per that spec's decision to
strip all decorative-effects layers (`ParticleField`, `CometSweep`, `BracketFrame`,
glow blobs, grain). Only `Hero` has a background (its looping video).

The user reviewed a screenshot of the `About` section and found the surrounding black
space too empty, and explicitly asked to reintroduce a particle/animation background —
overriding the "no decorative effects" principle from `CLAUDE.md` for this specific case.
`CLAUDE.md` will be updated after implementation to reflect that these five sections now
carry a particle-network background layer as part of the design system, rather than
leaving the doc silently out of date.

A canvas-based `ParticleField` component (slow-drifting dots, no connecting lines, no
mouse interaction) existed prior to the redesign and was deleted wholesale in
`d9940ab`. This spec supersedes it with a new, purpose-built component rather than
resurrecting the old one, since the interaction/visual requirements differ (connecting
lines, mouse repulsion, multi-instance performance).

## Decisions Locked In (from brainstorming Q&A)

1. **Scope**: Applied identically to all five flat-black sections — `About`, `Music`,
   `Gallery`, `Tour`, `Contact`. `Hero` is untouched (keeps its video background).
2. **Visual style**: Drifting dots with connecting lines between nearby dots (network/
   constellation effect), not plain drifting dots and not a glow-blob wash.
3. **Color**: White/grey only (matches the existing flat black/white system), no red
   accent color in the particles or lines.
4. **Mouse interaction**: Enabled — particles within a small radius of the cursor react
   (nudged away), reverting to normal drift once the cursor moves on.
5. **Reduced motion**: When `usePrefersReducedMotion()` is true, render one static frame
   (dots + connecting lines as they are at mount) with no animation loop and no mouse
   interaction at all — consistent with the old `ParticleField`'s reduced-motion
   behavior and the project's existing `usePrefersReducedMotion` usage elsewhere.

## Component: `components/ParticleNetwork.tsx`

- Self-contained, no props. Renders a single `<canvas>`:
  `absolute inset-0 pointer-events-none`, `aria-hidden="true"`,
  `data-testid="particle-network"`.
- **Particle model**: ~60 particles, radius 0.6–1.4px, random start position, slow
  random drift velocity (comparable magnitude to the old `ParticleField`'s
  `±0.15px/frame`), reflecting off the canvas edges (velocity sign flip), fill color
  `rgba(230, 237, 240, opacity)` where opacity is per-particle (~0.15–0.55), matching
  the old component's palette.
- **Connecting lines**: each frame, after moving particles, check every pair within a
  fixed `CONNECT_DISTANCE` (~120px); draw a line between them with stroke opacity that
  falls off linearly with distance, capped at a low max (~0.15) so lines read as a
  faint texture, not a graphic element competing with text.
- **Mouse interaction**: a single `mousemove`/`mouseleave` listener on `window` (not the
  canvas, since the canvas is `pointer-events-none`) tracks cursor position relative to
  the canvas's bounding rect (recomputed on resize). Each frame, particles within a
  `MOUSE_RADIUS` (~90px) get a small outward velocity nudge away from the cursor;
  velocity magnitude is clamped each frame so particles settle back into their normal
  drift rather than accelerating indefinitely.
- **Visibility pause**: an `IntersectionObserver` on the canvas element pauses the
  `requestAnimationFrame` loop when the section scrolls out of view and resumes it when
  back in view, so having five concurrent instances mounted stays cheap.
- **Reduced motion path**: skip the RAF loop, the resize/mousemove listeners, and the
  `IntersectionObserver` entirely; draw dots + connecting lines for the initial random
  layout once and stop, mirroring the old component's early-return pattern.
- **Lifecycle**: canvas sized from `clientWidth`/`clientHeight` on mount and on window
  resize; RAF cancelled and all listeners/observers removed on unmount.

## Integration into the five sections

For each of `About.tsx`, `Music.tsx`, `Gallery.tsx`, `Tour.tsx`, `Contact.tsx`:

- Add `relative` to the `<section>` element's existing class string (needed so the
  absolutely-positioned canvas anchors to the section, not the page).
- Render `<ParticleNetwork />` as the section's first child, immediately inside
  `<section>`.
- Add `relative z-10` to the section's inner content wrapper `div` (the
  `mx-auto flex ...` container) so content stacks above the canvas — this mirrors the
  existing `Hero.tsx` pattern of an absolute background element followed by a
  `relative z-10` content wrapper.

No other markup, copy, or behavior in these sections changes.

## Testing

- New `components/ParticleNetwork.test.tsx` (mirrors the deleted
  `ParticleField.test.tsx`):
  - Renders and finds the canvas via `data-testid="particle-network"`, asserts
    `tagName === 'CANVAS'` and `aria-hidden="true"`.
  - A second test mocks `usePrefersReducedMotion` to return `true` and asserts the
    component still renders the canvas without throwing (covers the static-frame path
    where jsdom's `getContext('2d')` returns `null`).
- One assertion added to each of `About.test.tsx`, `Music.test.tsx`, `Gallery.test.tsx`,
  `Tour.test.tsx`, `Contact.test.tsx` confirming
  `screen.getByTestId('particle-network')` is present, so a future edit can't silently
  drop the background.
- Existing tests in these five files are otherwise unaffected — no copy, roles, or link
  targets change.

## Follow-up (not part of this implementation)

- Update `CLAUDE.md`'s "Design system" section to note that About/Music/Gallery/Tour/
  Contact carry a `ParticleNetwork` canvas background, so the "no decorative-effects
  layer" line no longer overstates the current state.
