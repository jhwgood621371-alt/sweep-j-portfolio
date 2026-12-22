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

`app/page.tsx` (`/`) is a light hoo.be-style link-in-bio card (Poppins, white
rounded card, release cards from `siteContent.links.releases`, Spotify embed);
it does not use the design system below. `/links` redirects to it.

`app/full/page.tsx` (`/full`) is the full portfolio and renders, in order: `IntroSequence` (first-visit boot animation,
gated on `sessionStorage.introPlayed`) → `Nav` (fixed top bar + fullscreen
mobile menu) → six sections in `<main>`: `Hero` (`h-screen`), then a
`Marquee` genre band (words in `siteContent.marquee`), then `About`, `Music`,
`Gallery`, `Tour`, `Contact` (each `min-h-screen`, since their editorial
layouts can exceed one viewport). Each section keeps a stable `id`
(`hero`/`about`/...) that `Nav`'s links scroll to via `scrollIntoView`.
Non-hero sections open with `SectionHeader` (giant outlined index `01`–`05`
+ large `h2`; only the title is inside the `h2`, so tests can query
`heading { name: 'About' }`). `Contact` also holds the site footer.

`Hero` has a full-bleed muted looping background video
(`public/assets/hero-bg.mp4`, path in `siteContent.hero.bgVideoSrc`) that
falls back to a static poster image when `usePrefersReducedMotion()` is true.

## Design system

Flat black/white: `bg-black`, `text-white` + `white/90|80|60|50` for muted
tiers, `violet-500`/`indigo-400` accent (blue-to-violet neon, replacing the
earlier red). Fonts: Inter (default, via `next/font`) and a pixel font
(`basis33`, loaded via `<link>` in `app/layout.tsx`) behind the `.font-pixel`
class, used for section labels, the hero name/tagline's second line, the
brand blurb, the two emphasized hero-headline words, `Nav`/`MobileMenu` links,
and button/card labels. Buttons and cards use the `.pixel-notch` clip-path
(`app/globals.css`) — a stepped/staircase corner cut, not a plain rectangle —
in place of the old flat `border` style; it drives the Hero PLAY SET button,
stat chips, Music platform cards and Spotify embed wrapper, Gallery
thumbnails, and Tour rows/Tickets button. A persistent `.scanline-overlay`
(fixed, full-viewport, `app/full/page.tsx`) draws faint horizontal scanlines
over the full portfolio, and section `h2` labels plus the Hero `WANTS`/`MOVES`
words carry `.flicker-text`, a subtle `pixel-flicker` keyframe animation
(brief opacity dip + violet/indigo chromatic-aberration text-shadow every
~6s) that's disabled under `prefers-reduced-motion`.
`About`, `Music`, `Gallery`, `Tour`, and `Contact` each render a `ParticleNetwork`
canvas background (`components/ParticleNetwork.tsx`) — drifting square pixel
dots in an indigo-to-violet gradient with a neon glow, connected by
color-blended faint lines, mouse-reactive, pausing off-screen via
`IntersectionObserver`, collapsing to a single static frame under
`usePrefersReducedMotion`. `Hero` keeps its video background instead. Beyond
that layer plus the pixel-notch frames, scanlines, and heading flicker above,
there are no other decorative effects (no comet sweep, glow blobs, bracket
frames, grain overlay) — hover states are flat opacity/color transitions
only.

## Testing

Every component has a co-located `*.test.tsx`. `useReveal` (scroll fade-in)
is stubbed via `vi.mock('@/lib/useReveal', ...)` in most component tests
rather than relying on a real `IntersectionObserver`. `Nav`/`page.test.tsx`
scope button queries with `within(...)` on the nav landmark's `aria-label`
(`Primary` vs `Mobile primary`) since desktop and mobile menu links share
the same visible text.

## Deployment

Pushing to `master` auto-deploys via Vercel — no separate deploy step. Live at
sweepj.vercel.app (renamed from sweep-j-portfolio.vercel.app, which now
redirects).
