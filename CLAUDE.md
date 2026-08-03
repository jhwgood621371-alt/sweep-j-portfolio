# Sweep J — DJ Portfolio

Next.js 15 (app router) + TypeScript + Tailwind CSS v4 + Vitest/Testing Library.

## Commands

```bash
npm run dev          # dev server
npm test             # vitest run (component tests live next to their source as *.test.tsx)
npx vitest run components/Hero.test.tsx   # run a single test file
npm run build        # production build
npx tsc --noEmit     # typecheck
```

## Content

All copy, links, and data live in `data/site-content.ts` — bio, stats, hero copy,
Spotify/SoundCloud/YouTube links, gallery captions, tour dates, contact info,
footer text. Never hardcode user-facing copy elsewhere; add a field to
`SiteContent` and read it from there.

## Architecture

`app/page.tsx` renders, in order: `IntroSequence` (first-visit boot animation,
gated on `sessionStorage.introPlayed`) → `Nav` (fixed top bar + fullscreen
mobile menu) → six full-viewport (`h-screen`) slide sections in `<main>`:
`Hero`, `About`, `Music`, `Gallery`, `Tour`, `Contact`. Each section keeps a
stable `id` (`hero`/`about`/...) that `Nav`'s links scroll to via
`scrollIntoView`.

`Hero` has a full-bleed muted looping background video
(`public/assets/hero-bg.mp4`, path in `siteContent.hero.bgVideoSrc`) that
falls back to a static poster image when `usePrefersReducedMotion()` is true.

## Design system

Flat black/white: `bg-black`, `text-white` + `white/90|80|60|50` for muted
tiers, `violet-500`/`indigo-400` accent (blue-to-violet neon, replacing the
earlier red). Fonts: Inter (default, via `next/font`) and a pixel font
(`basis33`, loaded via `<link>` in `app/layout.tsx`) behind the `.font-pixel`
class, used only for section labels, the hero name/tagline's second line, the
brand blurb, and the two emphasized hero-headline words.
`About`, `Music`, `Gallery`, `Tour`, and `Contact` each render a `ParticleNetwork`
canvas background (`components/ParticleNetwork.tsx`) — drifting square pixel
dots in an indigo-to-violet gradient with a neon glow, connected by
color-blended faint lines, mouse-reactive, pausing off-screen via
`IntersectionObserver`, collapsing to a single static frame under
`usePrefersReducedMotion`. `Hero` keeps its video background instead. Beyond
that one layer, there are no other decorative effects (no comet sweep, glow
blobs, bracket frames, grain overlay) — hover states are flat opacity/color
transitions only.

## Testing

Every component has a co-located `*.test.tsx`. `useReveal` (scroll fade-in)
is stubbed via `vi.mock('@/lib/useReveal', ...)` in most component tests
rather than relying on a real `IntersectionObserver`. `Nav`/`page.test.tsx`
scope button queries with `within(...)` on the nav landmark's `aria-label`
(`Primary` vs `Mobile primary`) since desktop and mobile menu links share
the same visible text.

## Deployment

Pushing to `master` auto-deploys via Vercel — no separate deploy step. Live at
sweep-j-portfolio.vercel.app.
