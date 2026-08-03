# Pixel Arcade / Glitch Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the site's pixel-neon theme from the `ParticleNetwork` background layer into the component layer — fonts, buttons, cards, and the Music section's platform UI — with an 8bit "notch" frame system, a persistent scanline overlay, and a subtle heading flicker, per `docs/superpowers/specs/2026-08-04-pixel-arcade-glitch-redesign-design.md`.

**Architecture:** All new visual mechanics live in `app/globals.css` as plain (unlayered) CSS classes — `.pixel-notch` (clip-path stencil border, no `border` property involved), `.pixel-btn` (flex layout for notch buttons), `.font-pixel` additions (crisp rendering), `.pixel-asset` (crisp image scaling), `.scanline-overlay` (fixed full-page layer), and `.flicker-text` (heading animation). Because Tailwind v4's utilities are emitted inside `@layer utilities` and these new rules are not layered, they always win the cascade against Tailwind's utility classes regardless of source order — so components keep using Tailwind for spacing/color and only add these classes for the parts Tailwind can't express (clip-path shapes, keyframes).

**Tech Stack:** Next.js 15 (app router), TypeScript, Tailwind CSS v4, Vitest + Testing Library, `generate_image` MCP tool for new icon assets.

## Global Constraints

- Keep the existing violet-500 / indigo-400 accent palette — no new colors introduced.
- Do not use the CSS `border` property for the new notch shape (it breaks under `clip-path`) — use the pseudo-element stencil technique instead.
- All new CSS animations (`.flicker-text`) must fully disable under `@media (prefers-reduced-motion: reduce)`.
- `.pixel-notch` must set `z-index: 0` alongside `position: relative` so its `::before` pseudo-element's `z-index: -1` stays scoped locally and never falls behind unrelated ancestors (e.g. `ParticleNetwork` canvases, section `z-10` wrappers).
- New icon files: `public/assets/icons/pixel-spotify.png`, `pixel-soundcloud.png`, `pixel-youtube.png`. Old `crystal-spotify.png`, `crystal-soundcloud.png`, `crystal-youtube.png` are deleted. `crystal-divider.png` is unused (confirmed via repo-wide grep) and is left untouched.
- `public/assets/hero-bg.mp4`, `gallery-*.jpg`, `profile.jpg` are out of scope — do not touch.
- `.flicker-text` applies to every `font-pixel` **heading** (Hero's `WANTS`/`MOVES` spans, and the `h2` section label in About/Music/Gallery/Tour/Contact) — this is a global CSS mechanism independent of the per-component notch/card decisions, so it still applies to Contact's heading even though Contact gets no notch styling.
- Button/card labels get `font-pixel`; body copy (About bio, stat descriptions) stays on `font-sans` (Inter).

---

### Task 1: `.pixel-notch` / `.pixel-btn` CSS utilities + crisp pixel rendering

**Files:**
- Modify: `app/globals.css`

**Interfaces:**
- Produces: `.pixel-notch` (apply to any element needing an 8bit notch frame; override border color per-usage via the `--pixel-notch-color` custom property, e.g. Tailwind arbitrary property `[--pixel-notch-color:rgba(255,255,255,0.3)]`), `.pixel-btn` (add alongside `.pixel-notch` on interactive buttons/links for flex layout), `.pixel-asset` (apply to `<Image>` icons for crisp scaling). `.font-pixel` gains crisp-rendering properties (no interface change, same class name).
- Consumes: nothing (first task).

- [ ] **Step 1: Add the CSS**

Replace the full contents of `app/globals.css` with:

```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-plex-mono), ui-monospace, "SFMono-Regular", monospace;
}

html {
  scroll-behavior: smooth;
}

.font-pixel {
  font-family: 'basis33', monospace;
  -webkit-font-smoothing: none;
  font-smooth: never;
}

.pixel-asset {
  image-rendering: pixelated;
}

:root {
  --pixel-notch-step: 3px;
  --pixel-notch-border: 3px;
}

.pixel-notch {
  position: relative;
  z-index: 0;
  clip-path: polygon(
    calc(2 * var(--pixel-notch-step)) 0,
    calc(100% - 2 * var(--pixel-notch-step)) 0,
    calc(100% - var(--pixel-notch-step)) 0,
    calc(100% - var(--pixel-notch-step)) var(--pixel-notch-step),
    100% var(--pixel-notch-step),
    100% calc(2 * var(--pixel-notch-step)),
    100% calc(100% - 2 * var(--pixel-notch-step)),
    100% calc(100% - var(--pixel-notch-step)),
    calc(100% - var(--pixel-notch-step)) calc(100% - var(--pixel-notch-step)),
    calc(100% - var(--pixel-notch-step)) 100%,
    calc(100% - 2 * var(--pixel-notch-step)) 100%,
    calc(2 * var(--pixel-notch-step)) 100%,
    var(--pixel-notch-step) 100%,
    var(--pixel-notch-step) calc(100% - var(--pixel-notch-step)),
    0 calc(100% - var(--pixel-notch-step)),
    0 calc(100% - 2 * var(--pixel-notch-step)),
    0 calc(2 * var(--pixel-notch-step)),
    0 var(--pixel-notch-step),
    var(--pixel-notch-step) var(--pixel-notch-step),
    var(--pixel-notch-step) 0
  );
}

.pixel-notch::before {
  content: '';
  position: absolute;
  inset: calc(-1 * var(--pixel-notch-border));
  z-index: -1;
  background: var(--pixel-notch-color, rgba(255, 255, 255, 0.2));
  clip-path: polygon(
    calc(2 * var(--pixel-notch-step)) 0,
    calc(100% - 2 * var(--pixel-notch-step)) 0,
    calc(100% - var(--pixel-notch-step)) 0,
    calc(100% - var(--pixel-notch-step)) var(--pixel-notch-step),
    100% var(--pixel-notch-step),
    100% calc(2 * var(--pixel-notch-step)),
    100% calc(100% - 2 * var(--pixel-notch-step)),
    100% calc(100% - var(--pixel-notch-step)),
    calc(100% - var(--pixel-notch-step)) calc(100% - var(--pixel-notch-step)),
    calc(100% - var(--pixel-notch-step)) 100%,
    calc(100% - 2 * var(--pixel-notch-step)) 100%,
    calc(2 * var(--pixel-notch-step)) 100%,
    var(--pixel-notch-step) 100%,
    var(--pixel-notch-step) calc(100% - var(--pixel-notch-step)),
    0 calc(100% - var(--pixel-notch-step)),
    0 calc(100% - 2 * var(--pixel-notch-step)),
    0 calc(2 * var(--pixel-notch-step)),
    0 var(--pixel-notch-step),
    var(--pixel-notch-step) var(--pixel-notch-step),
    var(--pixel-notch-step) 0
  );
}

.pixel-btn {
  display: inline-flex;
  align-items: center;
}
```

- [ ] **Step 2: Verify the project still builds**

Run: `npx tsc --noEmit`
Expected: no errors (this task touches no TypeScript).

Run: `npm run build`
Expected: build succeeds — confirms the CSS is syntactically valid and Tailwind/PostCSS compiles it without error.

- [ ] **Step 3: Commit**

```bash
git add app/globals.css
git commit -m "Add pixel-notch/pixel-btn clip-path utilities and crisp pixel rendering"
```

---

### Task 2: Persistent scanline overlay

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: `.scanline-overlay` class, rendered once at the root layout.

- [ ] **Step 1: Add the overlay CSS**

Append to `app/globals.css` (after the `.pixel-btn` block from Task 1):

```css
.scanline-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.04) 0px,
    rgba(255, 255, 255, 0.04) 1px,
    transparent 1px,
    transparent 3px
  );
}
```

- [ ] **Step 2: Render it once in the root layout**

In `app/layout.tsx`, add the overlay as the first child of `<body>`:

```tsx
      <body className="bg-black text-white antialiased font-sans">
        <div className="scanline-overlay" aria-hidden="true" />
        {children}
      </body>
```

- [ ] **Step 3: Verify**

Run: `npx tsc --noEmit`
Expected: no errors.

Run: `npm test`
Expected: full suite still passes (no test renders `RootLayout` directly, so this is a build/visual check, not a unit-test check).

Run: `npm run build`
Expected: succeeds.

- [ ] **Step 4: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "Add persistent scanline overlay layer"
```

---

### Task 3: Heading flicker

**Files:**
- Modify: `app/globals.css`
- Modify: `components/Hero.tsx`
- Modify: `components/About.tsx`
- Modify: `components/Music.tsx`
- Modify: `components/Gallery.tsx`
- Modify: `components/Tour.tsx`
- Modify: `components/Contact.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: `.flicker-text` class, applied to every `font-pixel` heading element.

- [ ] **Step 1: Add the keyframes and class**

Append to `app/globals.css`:

```css
@keyframes pixel-flicker {
  0%,
  96%,
  100% {
    opacity: 1;
    text-shadow: none;
  }
  97% {
    opacity: 0.85;
    text-shadow:
      -1px 0 rgba(139, 92, 246, 0.8),
      1px 0 rgba(99, 102, 241, 0.8);
  }
  98% {
    opacity: 1;
    text-shadow: none;
  }
}

.flicker-text {
  animation: pixel-flicker 6s infinite;
}

@media (prefers-reduced-motion: reduce) {
  .flicker-text {
    animation: none;
  }
}
```

- [ ] **Step 2: Apply `flicker-text` to Hero's emphasized words**

In `components/Hero.tsx`, both emphasized `<span>` elements (`WANTS` and `MOVES`) currently read:

```tsx
              <span className="font-pixel inline-block text-[1.25em] font-normal leading-none align-baseline">
                WANTS
              </span>
```

and

```tsx
              <span className="font-pixel inline-block text-[1.25em] font-normal leading-none align-baseline">
                MOVES
              </span>
```

Add `flicker-text` to both className strings:

```tsx
              <span className="font-pixel flicker-text inline-block text-[1.25em] font-normal leading-none align-baseline">
                WANTS
              </span>
```

```tsx
              <span className="font-pixel flicker-text inline-block text-[1.25em] font-normal leading-none align-baseline">
                MOVES
              </span>
```

- [ ] **Step 3: Apply `flicker-text` to each section's `h2` label**

In `components/About.tsx`:

```tsx
          <h2 className="font-pixel mb-3 text-base uppercase tracking-widest text-white/50">
```
→
```tsx
          <h2 className="font-pixel flicker-text mb-3 text-base uppercase tracking-widest text-white/50">
```

In `components/Music.tsx`:

```tsx
          <h2 className="font-pixel text-base uppercase tracking-widest text-white/50">Listen</h2>
```
→
```tsx
          <h2 className="font-pixel flicker-text text-base uppercase tracking-widest text-white/50">Listen</h2>
```

In `components/Gallery.tsx`:

```tsx
          <h2 className="font-pixel mb-10 text-base uppercase tracking-widest text-white/50">
            Gallery
          </h2>
```
→
```tsx
          <h2 className="font-pixel flicker-text mb-10 text-base uppercase tracking-widest text-white/50">
            Gallery
          </h2>
```

In `components/Tour.tsx`:

```tsx
          <h2 className="font-pixel mb-10 text-base uppercase tracking-widest text-white/50">
            Tour
          </h2>
```
→
```tsx
          <h2 className="font-pixel flicker-text mb-10 text-base uppercase tracking-widest text-white/50">
            Tour
          </h2>
```

In `components/Contact.tsx`:

```tsx
          <h2 className="font-pixel text-base uppercase tracking-widest text-white/50">Contact</h2>
```
→
```tsx
          <h2 className="font-pixel flicker-text text-base uppercase tracking-widest text-white/50">Contact</h2>
```

- [ ] **Step 4: Run the full test suite**

Run: `npm test`
Expected: all existing tests still pass — `flicker-text` is an additional class, no accessible names or behavior changed.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css components/Hero.tsx components/About.tsx components/Music.tsx components/Gallery.tsx components/Tour.tsx components/Contact.tsx
git commit -m "Add subtle flicker animation to pixel-font headings"
```

---

### Task 4: Generate pixel-themed platform icons

**Files:**
- Create: `public/assets/icons/pixel-spotify.png`
- Create: `public/assets/icons/pixel-soundcloud.png`
- Create: `public/assets/icons/pixel-youtube.png`
- Delete: `public/assets/icons/crystal-spotify.png`
- Delete: `public/assets/icons/crystal-soundcloud.png`
- Delete: `public/assets/icons/crystal-youtube.png`

**Interfaces:**
- Consumes: nothing.
- Produces: three PNG files consumed by Task 5.

This task produces binary assets, not code — there is no TDD cycle. Follow the same generate → download → save pattern used for the original `crystal-*.png` icons (see `docs/superpowers/plans/2026-07-20-vexon-technique-transplant.md`, commit `ab62c94`).

- [ ] **Step 1: Pick an image model**

Call `models_explore` with `action: "recommend"`, `type: "image"`, `query: "pixel art icon transparent background retro 8-bit glow"`. Use the top-recommended model id for Step 2.

- [ ] **Step 2: Generate the three icons**

Call `generate_image` three times (one per icon), each with `aspect_ratio: "1:1"` and the model id from Step 1:

- Spotify replacement — prompt: `"Pixel art icon of a play-arrow triangle, 8-bit retro style, indigo-to-violet neon gradient glow, crisp hard pixel edges, no anti-aliasing, centered composition, transparent background"`
- SoundCloud replacement — prompt: `"Pixel art icon of an audio waveform, 8-bit retro style, indigo-to-violet neon gradient glow, crisp hard pixel edges, no anti-aliasing, centered composition, transparent background"`
- YouTube replacement — prompt: `"Pixel art icon of a sound spark / speaker burst, 8-bit retro style, indigo-to-violet neon gradient glow, crisp hard pixel edges, no anti-aliasing, centered composition, transparent background"`

- [ ] **Step 3: Download each result into the repo**

For each generation's returned image URL:

```bash
curl -L -o public/assets/icons/pixel-spotify.png "<returned-image-url>"
curl -L -o public/assets/icons/pixel-soundcloud.png "<returned-image-url>"
curl -L -o public/assets/icons/pixel-youtube.png "<returned-image-url>"
```

- [ ] **Step 4: Verify the files**

Run: `ls -la public/assets/icons/pixel-spotify.png public/assets/icons/pixel-soundcloud.png public/assets/icons/pixel-youtube.png`
Expected: all three exist with non-zero size.

- [ ] **Step 5: Remove the old crystal icons**

```bash
git rm public/assets/icons/crystal-spotify.png public/assets/icons/crystal-soundcloud.png public/assets/icons/crystal-youtube.png
```

(`crystal-divider.png` stays — confirmed unused by any component.)

- [ ] **Step 6: Commit**

```bash
git add public/assets/icons/pixel-spotify.png public/assets/icons/pixel-soundcloud.png public/assets/icons/pixel-youtube.png
git commit -m "Replace crystal platform icons with pixel-themed icons"
```

---

### Task 5: Music section — icons, notch cards, notch iframe wrapper

**Files:**
- Modify: `components/Music.tsx`
- Modify: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `.pixel-notch`, `.pixel-asset` (Task 1), `public/assets/icons/pixel-*.png` (Task 4).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Update the test's alt-text expectations first**

In `components/Music.test.tsx`, replace:

```tsx
  it('renders a crystal icon image for each platform', () => {
    render(<Music />);
    expect(screen.getByAltText('Crystal play-arrow icon representing Spotify')).toBeInTheDocument();
    expect(
      screen.getByAltText('Crystal waveform icon representing SoundCloud')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Crystal sound-spark icon representing YouTube')).toBeInTheDocument();
  });
```

with:

```tsx
  it('renders a pixel icon image for each platform', () => {
    render(<Music />);
    expect(screen.getByAltText('Pixel play-arrow icon representing Spotify')).toBeInTheDocument();
    expect(
      screen.getByAltText('Pixel waveform icon representing SoundCloud')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Pixel sound-spark icon representing YouTube')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to see it fail**

Run: `npx vitest run components/Music.test.tsx`
Expected: FAIL — the "renders a pixel icon image for each platform" test can't find the new alt text (component still uses `crystal-*` paths/alts).

- [ ] **Step 3: Update the component**

In `components/Music.tsx`, replace the `platforms` array:

```tsx
const platforms = [
  {
    key: 'spotify',
    cta: 'Open on Spotify',
    icon: '/assets/icons/crystal-spotify.png',
    iconAlt: 'Crystal play-arrow icon representing Spotify',
  },
  {
    key: 'soundcloud',
    cta: 'Listen on SoundCloud',
    icon: '/assets/icons/crystal-soundcloud.png',
    iconAlt: 'Crystal waveform icon representing SoundCloud',
  },
  {
    key: 'youtube',
    cta: 'Watch on YouTube',
    icon: '/assets/icons/crystal-youtube.png',
    iconAlt: 'Crystal sound-spark icon representing YouTube',
  },
] as const;
```

with:

```tsx
const platforms = [
  {
    key: 'spotify',
    cta: 'Open on Spotify',
    icon: '/assets/icons/pixel-spotify.png',
    iconAlt: 'Pixel play-arrow icon representing Spotify',
  },
  {
    key: 'soundcloud',
    cta: 'Listen on SoundCloud',
    icon: '/assets/icons/pixel-soundcloud.png',
    iconAlt: 'Pixel waveform icon representing SoundCloud',
  },
  {
    key: 'youtube',
    cta: 'Watch on YouTube',
    icon: '/assets/icons/pixel-youtube.png',
    iconAlt: 'Pixel sound-spark icon representing YouTube',
  },
] as const;
```

Replace the Spotify iframe wrapper:

```tsx
          <div className="border border-white/10">
            <iframe
```

with:

```tsx
          <div className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.1)] bg-black p-3 sm:p-4">
            <iframe
```

Replace the platform card `<a>` and its children:

```tsx
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                className="flex flex-col items-center gap-4 border border-white/20 px-6 py-8 text-center transition-colors hover:border-white/50"
              >
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <span className="text-xs uppercase tracking-widest text-white">{platform.cta}</span>
              </a>
```

with:

```tsx
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.2)] flex flex-col items-center gap-4 bg-black px-6 py-8 text-center transition-colors hover:[--pixel-notch-color:rgba(255,255,255,0.5)]"
              >
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="pixel-asset h-16 w-16 object-contain"
                />
                <span className="font-pixel text-xs uppercase tracking-widest text-white">
                  {platform.cta}
                </span>
              </a>
```

- [ ] **Step 4: Run the test to confirm it passes, then the full component test file**

Run: `npx vitest run components/Music.test.tsx`
Expected: PASS (all tests in the file).

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Restyle Music section with pixel-notch cards and new pixel icons"
```

---

### Task 6: Hero — notch button and stat chips

**Files:**
- Modify: `components/Hero.tsx`

**Interfaces:**
- Consumes: `.pixel-notch`, `.pixel-btn` (Task 1).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Restyle the PLAY SET button**

Replace:

```tsx
              <a
                href={music.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 self-start border border-white/30 bg-white/5 px-6 py-3 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <Play size={14} fill="white" />
                <span className="text-sm tracking-wider">PLAY SET</span>
              </a>
```

with:

```tsx
              <a
                href={music.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="pixel-notch pixel-btn [--pixel-notch-color:rgba(255,255,255,0.3)] gap-3 self-start bg-white/5 px-6 py-3 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <Play size={14} fill="white" />
                <span className="font-pixel text-sm tracking-wider">PLAY SET</span>
              </a>
```

- [ ] **Step 2: Restyle the stat chips**

Replace:

```tsx
                {about.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
                  >
                    <span className="text-sm font-bold sm:text-base">{stat.value}</span>
                    <span className="text-xs text-white/50">{stat.label}</span>
                  </div>
                ))}
```

with:

```tsx
                {about.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
                  >
                    <span className="text-sm font-bold sm:text-base">{stat.value}</span>
                    <span className="text-xs text-white/50">{stat.label}</span>
                  </div>
                ))}
```

- [ ] **Step 3: Run Hero's tests**

Run: `npx vitest run components/Hero.test.tsx`
Expected: PASS — no accessible name, href, or text content changed, only classes.

- [ ] **Step 4: Commit**

```bash
git add components/Hero.tsx
git commit -m "Restyle Hero PLAY SET button and stat chips with pixel-notch"
```

---

### Task 7: About — notch stat chips

**Files:**
- Modify: `components/About.tsx`

**Interfaces:**
- Consumes: `.pixel-notch` (Task 1).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Restyle the stat chips**

Replace:

```tsx
              <div
                key={stat.label}
                className="flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
              >
                <dt className="text-xs uppercase tracking-widest text-white/50">{stat.label}</dt>
                <dd className="text-sm font-bold text-white sm:text-base">{stat.value}</dd>
              </div>
```

with:

```tsx
              <div
                key={stat.label}
                className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
              >
                <dt className="text-xs uppercase tracking-widest text-white/50">{stat.label}</dt>
                <dd className="text-sm font-bold text-white sm:text-base">{stat.value}</dd>
              </div>
```

- [ ] **Step 2: Run About's tests**

Run: `npx vitest run components/About.test.tsx`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/About.tsx
git commit -m "Restyle About stat chips with pixel-notch"
```

---

### Task 8: Nav + MobileMenu — pixel-font labels

**Files:**
- Modify: `components/Nav.tsx`
- Modify: `components/MobileMenu.tsx`

**Interfaces:**
- Consumes: `.font-pixel` (Task 1's crisp-rendering update).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Update Nav's brand button and link buttons**

In `components/Nav.tsx`, replace:

```tsx
          className="text-sm font-semibold tracking-wide text-white transition-opacity hover:opacity-70"
```

with:

```tsx
          className="font-pixel text-sm font-semibold tracking-wide text-white transition-opacity hover:opacity-70"
```

and replace:

```tsx
              className="text-sm tracking-wide text-white transition-opacity hover:opacity-70"
```

with:

```tsx
              className="font-pixel text-sm tracking-wide text-white transition-opacity hover:opacity-70"
```

- [ ] **Step 2: Update MobileMenu's brand label and link buttons**

In `components/MobileMenu.tsx`, replace:

```tsx
        <span className="text-sm font-semibold tracking-wide text-white">SWEEP J</span>
```

with:

```tsx
        <span className="font-pixel text-sm font-semibold tracking-wide text-white">SWEEP J</span>
```

and replace:

```tsx
            className={`text-2xl tracking-widest text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
```

with:

```tsx
            className={`font-pixel text-2xl tracking-widest text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
```

- [ ] **Step 3: Run Nav's and MobileMenu's tests**

Run: `npx vitest run components/Nav.test.tsx components/MobileMenu.test.tsx`
Expected: PASS — accessible names are unchanged text, only a font class was added.

- [ ] **Step 4: Commit**

```bash
git add components/Nav.tsx components/MobileMenu.tsx
git commit -m "Apply pixel font to Nav and MobileMenu labels"
```

---

### Task 9: Gallery — notch thumbnail frames

**Files:**
- Modify: `components/Gallery.tsx`

**Interfaces:**
- Consumes: `.pixel-notch` (Task 1).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Restyle the thumbnail buttons**

Replace:

```tsx
                className="group relative aspect-square w-full overflow-hidden bg-white/5"
```

with:

```tsx
                className="group relative pixel-notch [--pixel-notch-color:rgba(255,255,255,0.2)] aspect-square w-full overflow-hidden bg-white/5"
```

- [ ] **Step 2: Run Gallery's tests**

Run: `npx vitest run components/Gallery.test.tsx`
Expected: PASS — lightbox behavior, keyboard nav, and labels are untouched.

- [ ] **Step 3: Commit**

```bash
git add components/Gallery.tsx
git commit -m "Frame Gallery thumbnails with pixel-notch"
```

---

### Task 10: Tour — notch row cards and ticket button

**Files:**
- Modify: `components/Tour.tsx`

**Interfaces:**
- Consumes: `.pixel-notch`, `.pixel-btn` (Task 1).
- Produces: nothing new for later tasks.

- [ ] **Step 1: Convert the date list from a divider list to notch cards**

Replace:

```tsx
            <ul className="flex flex-col divide-y divide-white/10">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="flex items-center justify-between gap-4 py-6"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs uppercase tracking-widest text-white/50">
                      {formatTourDate(date.date)}
                    </span>
                    <span className="text-lg text-white">
                      {date.venue} — {date.city}
                    </span>
                  </div>
                  <a
                    href={date.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-violet-500 hover:text-violet-500"
                  >
                    Tickets
                  </a>
                </li>
              ))}
            </ul>
```

with:

```tsx
            <ul className="flex flex-col gap-4">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center justify-between gap-4 bg-black px-4 py-5 sm:px-6"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs uppercase tracking-widest text-white/50">
                      {formatTourDate(date.date)}
                    </span>
                    <span className="text-lg text-white">
                      {date.venue} — {date.city}
                    </span>
                  </div>
                  <a
                    href={date.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-notch pixel-btn [--pixel-notch-color:rgba(255,255,255,0.3)] shrink-0 px-5 py-2 font-pixel text-xs uppercase tracking-widest text-white transition-colors hover:[--pixel-notch-color:#8b5cf6] hover:text-violet-500"
                  >
                    Tickets
                  </a>
                </li>
              ))}
            </ul>
```

- [ ] **Step 2: Run Tour's tests**

Run: `npx vitest run components/Tour.test.tsx components/Tour.empty.test.tsx`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add components/Tour.tsx
git commit -m "Convert Tour date rows to pixel-notch cards"
```

---

### Task 11: Full verification

**Files:** none (verification only).

- [ ] **Step 1: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 2: Full test suite**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: succeeds with no errors.

- [ ] **Step 4: Manual visual check**

Run: `npm run dev`, open the site, and check:
- Scanlines are visible but subtle across every section.
- Section `h2` labels and Hero's `WANTS`/`MOVES` occasionally flicker (wait ~6s).
- Buttons and cards (Hero PLAY SET, stat chips, Music platform cards + Spotify embed wrapper, Gallery thumbnails, Tour rows/Tickets button) show the stepped pixel-notch frame, not a plain rectangle.
- The new pixel platform icons render crisply (not blurred) in the Music section.
- `prefers-reduced-motion: reduce` (via OS/browser setting or DevTools rendering emulation) stops the heading flicker.

- [ ] **Step 5: Update CLAUDE.md design system notes**

Add a short note to the "Design system" section of `CLAUDE.md` documenting the new mechanics (pixel-notch frames, scanline overlay, heading flicker, pixel-font button/card labels) so future sessions don't reintroduce the old flat-border style. Commit alongside any final fixups from the manual check.
