# Minimal Landing Redesign — Design Spec

Date: 2026-08-03

## Context

The current site (`app/page.tsx`) is a scroll-flow portfolio built from richly animated
components (`Hero` with `ParticleField`/`CometSweep`/mouse tilt/scramble-reveal text,
`SloganSlab`, `About`, `Music`, `Gallery`, `Tour`, `Contact`) on an obsidian/charcoal/
platinum/ice/ember palette, with `IntroSequence` as a boot animation and `SideNav` as a
right-side dot navigator.

The user supplied an exact, highly-detailed spec for a different site's hero screen
("Adam Roberts — Design & Engineering" template: full-bleed background video, 4-column
meta grid, Inter + basis33 pixel-font pairing, minimal flat black/white system, top
navbar with mobile fullscreen menu). That hero spec is adopted as-is structurally; all
identity content (name, brand story, services, awards, video asset) is replaced with
Sweep J's own content per the decisions below. The user then asked to extend the same
minimal visual concept to the rest of the site rather than keep it a single no-scroll
screen.

## Decisions Locked In (from brainstorming Q&A)

1. **Structure**: All six sections (Hero, About, Music, Gallery, Tour, Contact) become
   full-viewport (`h-screen w-full`) slides stacked in normal vertical scroll (no scroll
   snap required, no scroll-jacking). `SloganSlab` is retired as a standalone section —
   its content is folded into the new Hero headline.
2. **Navigation**: The new top navbar (logo + horizontal links + mobile hamburger
   overlay) fully replaces `SideNav`. Links: `ABOUT · MUSIC · GALLERY · TOUR · CONTACT`
   (5, matching the 5 non-hero sections). Fixed/sticky across all slides. No active-link
   indicator (matches the plain hover-only interaction model of the source spec).
3. **Legacy effects removed entirely**: `ParticleField`, `CometSweep`, mouse-tilt,
   scramble-reveal text, grain overlay, `BracketFrame`, `CrystalDivider`, hover "pill"
   tooltips. Replaced by flat black background + opacity-based hover only, per the
   source spec's interaction model (hover → 70% opacity, no glow/blur/tilt).
   `Reveal` (simple scroll fade-in) may be kept for subtle entrance on the five
   below-the-fold sections, without the removed decorative wrappers.
4. **Color system**: Replace `obsidian/charcoal/platinum/ice/ember` tokens with the
   source spec's system: `bg-black`, `text-white`, muted via `white/90|80|60|50`,
   accent `red-500` (links/CTA), chip background `#0B0B0B`. `IntroSequence` gets its
   color classes updated to match (bg-black, white/red instead of obsidian/platinum/
   ember) but its animation logic is untouched.
5. **Fonts**: Inter (already loaded via `next/font/google` in `app/layout.tsx`) stays as
   the sans font. Add `basis33` pixel font via `<link>` in `<head>` (per source spec)
   and a `.font-pixel` utility class in `globals.css`, used only where the source spec
   specifies (name/tagline second line, brand blurb, section labels, two emphasized
   words in the hero headline).
6. **Logo**: Plain "SWEEP J" wordmark text (Inter, tracking-wide), no SVG mark. No new
   icon asset needed.
7. **Background video**: Full-bleed `<video autoPlay muted loop playsInline>` in Hero
   only, `object-cover lg:scale-[1.2]`, no dark overlay. **Source file is pending** —
   user will supply a file/path. Until then, wire the `<video>` element with a src
   pointing at `/assets/hero-bg.mp4` (documented as a TODO) with `poster={siteContent
   .hero.photoSrc}` as fallback so the layout is correct and just needs the asset
   dropped in. Other five sections keep a solid black background (no video).

## Hero Content (replaces "Adam Roberts" content 1:1 in the same slots)

- COL1: "SWEEP" (Inter) / "J" (pixel) → asterisk → brand blurb (pixel, exact line
  breaks):
  ```
  Sweep J is the name I
  picked up in 2017 after
  falling for EDM at
  Ultra Music Festival
  ```
- COL2: "ELECTRONIC" (Inter) / "SELECTOR" (pixel) — reuses `siteContent.hero.tagline`.
- COL3 "What I Do": *"I produce and play tech house & trance sets built to move a
  room"*.
- COL4 "Services":
  - DJ Sets (Tech House, Trance)
  - Original Production
  - Remixes & Edits
  - Festival & Club Bookings
  - Radio / Podcast Mixes
- Hero headline (4 lines, `lineHeight: 0.72`, uppercase), pixel emphasis on **WANTS**
  and **MOVES**:
  ```
  EVERYONE WANTS
  EVERYONE'S ONE
  A SOUND THAT
  MOVES THE ROOM
  ```
- Button: "PLAY SET" (same visual treatment as source "PLAY SHOWREEL"), opens
  `siteContent.music.youtubeUrl` in a new tab.
- Three stat chips (replacing FWA/W./CSSDesignAwards), reusing `siteContent.about
  .stats`:
  1. `9` / `YEARS`
  2. `TECH HOUSE` / `GENRE`
  3. `SEOUL` / `BASED`
- Footer strip left: "Open for bookings, collabs or headline sets. " + red link
  **"Get in touch"** → `siteContent.contact.instagramUrl` (Instagram DM), opens in a
  new tab.
- Footer strip right: placeholder stat line (no real counts supplied yet — user will
  fill in later): `"9 years active • Tech House & Trance • Seoul-based"`.
- Page `<title>`: "Sweep J — Electronic / Selector" (keep existing `layout.tsx`
  metadata, just aligned wording).

## About / Music / Gallery / Tour / Contact (minimal system, one per h-screen slide)

Common shell: `h-screen w-full bg-black text-white flex flex-col justify-center px-5
sm:px-6 md:px-10 lg:px-14`, section label styled `.font-pixel text-base tracking-widest
text-white/50 uppercase mb-3` (mirrors Hero's "What I Do"/"Services" label treatment).

- **About**: label "About", `siteContent.about.bio` as body copy, the same 3 stats as
  the Hero chips (re-rendered here as the primary stat display, dark `#0B0B0B` chips,
  no `BracketFrame`).
- **Music**: label "Listen", Spotify iframe embed (`siteContent.music.spotifyEmbedUrl`)
  kept as-is functionally, restyled with a plain white/10 border instead of the ember
  glow/rounded shadow. Three link cards (Spotify/SoundCloud/YouTube) restyled as flat
  bordered blocks (`border-white/20`, hover → `border-white/50` + opacity, no pill
  tooltip, no crystal icons — replace icons with plain text/lucide icons or keep the
  existing crystal PNGs if the user prefers; default to keeping the existing icons
  since they're already brand-appropriate assets).
- **Gallery**: label "Gallery", 4 images in a `grid-cols-2 md:grid-cols-4` grid
  (unchanged image set), hover → opacity transition only (no scale/pill/bracket).
  Lightbox modal keeps its existing keyboard/focus behavior, restyled to black/white.
- **Tour**: label "Tour", empty-state copy since `siteContent.tour` is `[]`: "No dates
  announced — check back soon." List rendering (when dates exist) restyled flat
  (no `BracketFrame`, no ember hover, ticket link → red-500 hover accent).
- **Contact**: label "Contact", large `mailto:` link (`siteContent.contact.email`) and
  an Instagram link, both restyled flat (no magnetic-hover effect, underline → white/40,
  hover → red-500).

## Removed / Simplified Hooks

- `useParallax`, `useScrambleReveal`: no longer used (only served the old Hero).
- `useSupportsHover` + pill-tooltip pattern in Music/Gallery: removed with the pills.
- `useActiveSection` + `SideNav`: `SideNav` component removed; hook removed if nothing
  else uses it.
- `usePrefersReducedMotion`, `useReveal`: kept (still used by `IntroSequence`/`Reveal`).

## Testing Impact (scope acknowledgement, not solved here)

Every touched component has a co-located test file (`About.test.tsx`, `Hero.test.tsx`,
`Music.test.tsx`, `Gallery.test.tsx`, `Tour.test.tsx`, `Tour.empty.test.tsx`,
`Contact.test.tsx`, `SideNav.test.tsx`, `SloganSlab.test.tsx`, `BracketFrame.test.tsx`,
`CrystalDivider.test.tsx`, `ParticleField.test.tsx`, `CometSweep.test.tsx`). Deleting/
rewriting components means deleting/rewriting their tests in the same pass — this is
implementation-plan scope, not a follow-up.

## Open Items (blocking full polish, not blocking implementation start)

1. Background video file/URL — user to supply; ships with a documented placeholder
   path in the meantime.
2. Real footer stat numbers (shows played / years touring / releases) — user said
   "rough for now, will edit later"; ships with the non-numeric placeholder line above.
