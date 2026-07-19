# VEXON Technique Transplant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring four premium interaction techniques from a reference AI-SaaS landing page (particle background, blur→sharp text reveal, HUD monospace labels, bracket-frame cards) plus a crystalline icon treatment into the existing Sweep J DJ portfolio, without changing its monotone editorial color identity or overall layout.

**Architecture:** Two small reusable primitives (`usePrefersReducedMotion` hook, `BracketFrame` component) get built first as shared foundation, alongside a new monospace font token. Each visual technique then lands in exactly the section decided during design: HUD bracket numbering replaces the existing "01 —" eyebrow text on five section headings, a canvas-based `ParticleField` and a blur-reveal animation land in Hero only, and bracket-framed cards with AI-generated crystal icons replace the plain Music platform links, with matching bracket overlays on Gallery thumbnails.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, `motion` (Framer Motion) 12, Vitest + Testing Library, `next/font/google`.

## Global Constraints

- No new npm dependencies — particle animation uses the plain Canvas API + `requestAnimationFrame`, nothing else.
- Color tokens are frozen: only the existing `obsidian`/`charcoal`/`platinum`/`ice`/`ember` (`app/globals.css`) may be used. Do not add new color tokens.
- All new motion (particle drift, blur reveal) must respect `prefers-reduced-motion: reduce`.
- Particle background applies to the Hero section only — never add it to other sections or a global fixed layer.
- Blur→sharp text reveal applies to the Hero name only — do not extend it to other section headings.
- The HUD bracket numbering format is exactly `[ 0N ]` (monospace) followed by the existing title text — applied to About(01)/Music(02)/Gallery(03)/Tour(04)/Contact(05). Hero keeps no eyebrow numbering.
- Bracket-frame corner decoration applies to Music platform cards and Gallery thumbnails only.
- Crystal icons are original abstract graphics (no platform logos), generated via the `generate_image` MCP tool, styled in platinum/ice tones with an ember rim-light accent — not the reference's blue tone.
- Out of scope, do not implement: intro/loading sequence, custom cursor, page-transition animations, any layout restructuring beyond the Music card grid, mobile/responsive breakpoint redesign.
- `npm test` and `npm run build` must pass after every task that touches source files.

---

### Task 1: `usePrefersReducedMotion` hook

**Files:**
- Create: `lib/usePrefersReducedMotion.ts`
- Test: `lib/usePrefersReducedMotion.test.tsx`

**Interfaces:**
- Produces: `usePrefersReducedMotion(): boolean` — exported from `@/lib/usePrefersReducedMotion`. Returns `false` until the client-side media query resolves, then reflects `window.matchMedia('(prefers-reduced-motion: reduce)').matches`, and stays in sync via the `change` event.

- [ ] **Step 1: Write the failing test**

```tsx
// lib/usePrefersReducedMotion.test.tsx
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

function TestComponent() {
  const prefersReducedMotion = usePrefersReducedMotion();
  return <div data-testid="target" data-reduced={prefersReducedMotion} />;
}

function mockMatchMedia(matches: boolean) {
  return ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe('usePrefersReducedMotion', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('returns false when the user has no reduced-motion preference', () => {
    window.matchMedia = mockMatchMedia(false);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-reduced', 'false');
  });

  it('returns true when the user prefers reduced motion', () => {
    window.matchMedia = mockMatchMedia(true);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-reduced', 'true');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- usePrefersReducedMotion`
Expected: FAIL with a module-not-found error for `./usePrefersReducedMotion`.

- [ ] **Step 3: Write the implementation**

```ts
// lib/usePrefersReducedMotion.ts
'use client';

import { useEffect, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    function handleChange(event: MediaQueryListEvent) {
      setPrefersReducedMotion(event.matches);
    }

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- usePrefersReducedMotion`
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/usePrefersReducedMotion.ts lib/usePrefersReducedMotion.test.tsx
git commit -m "Add usePrefersReducedMotion hook for reduced-motion-aware animations"
```

---

### Task 2: `BracketFrame` component

**Files:**
- Create: `components/BracketFrame.tsx`
- Test: `components/BracketFrame.test.tsx`

**Interfaces:**
- Produces: `BracketFrame(): JSX.Element` — exported from `@/components/BracketFrame`. Renders a `data-testid="bracket-frame"`, `aria-hidden="true"`, `pointer-events-none absolute inset-0` wrapper containing 4 corner `<span>` elements. The parent element must have `className` including `group relative` for the `group-hover:border-ember` corner transition to activate.

- [ ] **Step 1: Write the failing test**

```tsx
// components/BracketFrame.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BracketFrame } from './BracketFrame';

describe('BracketFrame', () => {
  it('renders a decorative, non-interactive corner overlay with 4 corners', () => {
    render(<BracketFrame />);
    const frame = screen.getByTestId('bracket-frame');
    expect(frame).toHaveAttribute('aria-hidden', 'true');
    expect(frame.querySelectorAll('span')).toHaveLength(4);
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- BracketFrame`
Expected: FAIL with a module-not-found error for `./BracketFrame`.

- [ ] **Step 3: Write the implementation**

```tsx
// components/BracketFrame.tsx
'use client';

const CORNER_BASE =
  'absolute h-4 w-4 border-platinum/30 transition-colors duration-300 group-hover:border-ember';

export function BracketFrame() {
  return (
    <div
      aria-hidden="true"
      data-testid="bracket-frame"
      className="pointer-events-none absolute inset-0"
    >
      <span className={`${CORNER_BASE} left-0 top-0 border-l border-t`} />
      <span className={`${CORNER_BASE} right-0 top-0 border-r border-t`} />
      <span className={`${CORNER_BASE} bottom-0 left-0 border-b border-l`} />
      <span className={`${CORNER_BASE} bottom-0 right-0 border-b border-r`} />
    </div>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- BracketFrame`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add components/BracketFrame.tsx components/BracketFrame.test.tsx
git commit -m "Add BracketFrame corner-decoration component"
```

---

### Task 3: IBM Plex Mono font token

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Produces: Tailwind utility `font-mono`, backed by CSS variable `--font-mono` (mirrors how `--font-sans`/`font-sans` already works in this codebase). Any component may add `className="font-mono"` to render text in IBM Plex Mono.

- [ ] **Step 1: Add the font import and variable to the root layout**

Modify `app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import { IBM_Plex_Mono, Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-inter',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
});

export const metadata: Metadata = {
  title: 'Sweep J — Electronic / Selector',
  description: 'Official site of Sweep J. Music, tour dates, and booking.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ibmPlexMono.variable}`}>
      <body className="bg-obsidian text-ice antialiased font-sans">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Register the `--font-mono` theme token**

Modify `app/globals.css` — add a `--font-mono` line to the existing `@theme` block:

```css
@theme {
  --color-obsidian: #0d0e10;
  --color-charcoal: #1e2124;
  --color-platinum: #9fb1bd;
  --color-ice: #e6edf0;
  --color-ember: #c9915a;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-plex-mono), ui-monospace, "SFMono-Regular", monospace;
}
```

- [ ] **Step 3: Verify the build picks up the new font**

Run: `npm run build`
Expected: build succeeds with no font-related errors (Next.js fetches IBM Plex Mono during the build).

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "Add IBM Plex Mono font-mono token for HUD-style labels"
```

---

### Task 4: HUD bracket headings — About, Tour, Contact

**Files:**
- Modify: `components/About.tsx`
- Modify: `components/About.test.tsx`
- Modify: `components/Tour.tsx`
- Modify: `components/Tour.test.tsx`
- Modify: `components/Contact.tsx`
- Modify: `components/Contact.test.tsx`

**Interfaces:**
- Consumes: `font-mono` Tailwind utility (Task 3).
- Produces: Section headings now render accessible name `[ 0N ] Title` (About → `[ 01 ] About`, Tour → `[ 04 ] Tour`, Contact → `[ 05 ] Contact`). Later tasks (Music, Gallery) follow the exact same pattern.

- [ ] **Step 1: Update the failing heading assertions**

In `components/About.test.tsx`, change:

```tsx
  it('renders the section eyebrow numbering as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: '01 — About' })).toBeInTheDocument();
  });
```

to:

```tsx
  it('renders the section eyebrow numbering as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: '[ 01 ] About' })).toBeInTheDocument();
  });
```

In `components/Contact.test.tsx`, change:

```tsx
  it('renders the section eyebrow numbering', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: '05 — Contact' })).toBeInTheDocument();
  });
```

to:

```tsx
  it('renders the section eyebrow numbering', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: '[ 05 ] Contact' })).toBeInTheDocument();
  });
```

In `components/Tour.test.tsx`, add a new test inside the existing `describe('Tour with upcoming dates', ...)` block, after the `'renders a line-drawing divider...'` test:

```tsx
  it('renders the section eyebrow numbering as a heading', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByRole('heading', { name: '[ 04 ] Tour' })).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- About Tour Contact`
Expected: FAIL — `About` and `Contact` fail on the new expected heading name; `Tour` fails because the new heading test can't find `[ 04 ] Tour` yet.

- [ ] **Step 3: Update the heading markup in each component**

In `components/About.tsx`, change:

```tsx
        <h2 className="mb-4 text-sm uppercase tracking-[0.3em] text-platinum">01 — About</h2>
```

to:

```tsx
        <h2 className="mb-4 text-sm uppercase tracking-[0.3em] text-platinum">
          <span className="font-mono">[ 01 ]</span> About
        </h2>
```

In `components/Tour.tsx`, change:

```tsx
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">04 — Tour</h2>
```

to:

```tsx
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 04 ]</span> Tour
          </h2>
```

In `components/Contact.tsx`, change:

```tsx
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">05 — Contact</h2>
```

to:

```tsx
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 05 ]</span> Contact
          </h2>
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- About Tour Contact`
Expected: PASS (all About, Tour, and Contact tests)

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx components/Tour.tsx components/Tour.test.tsx components/Contact.tsx components/Contact.test.tsx
git commit -m "Replace eyebrow numbering with HUD bracket labels on About/Tour/Contact"
```

---

### Task 5: Generate crystal icon assets

**Files:**
- Create: `public/assets/icons/crystal-spotify.png`
- Create: `public/assets/icons/crystal-soundcloud.png`
- Create: `public/assets/icons/crystal-youtube.png`

**Interfaces:**
- Produces: three PNG files at the paths above, each a square, mostly-transparent-or-black-background image of an abstract crystalline glass icon in platinum/ice tones with an ember rim-light accent. Consumed by Task 6 (`Music.tsx`).

- [ ] **Step 1: Load the image-generation tool schema**

Run: `ToolSearch` with query `select:mcp__claude_ai_SWEEP_J__generate_image`
Expected: the tool's full parameter schema is returned and callable.

- [ ] **Step 2: Generate the Spotify-slot icon (crystal play-arrow)**

Call `generate_image` with this prompt:

```
A single abstract 3D-rendered crystal/glass icon shaped like a rounded play-arrow (▶), translucent ice-blue and platinum glass material with subtle inner facets and a warm amber (copper) rim light on one edge, floating in the center of a pure black background, soft volumetric glow, studio product render, minimalist, no text, no logos, square composition, high detail
```

Resolve the returned image (poll `job_status`/use `reveal_generation` if the tool returns a job id rather than a direct URL) to a final image URL, then save it locally:

Run: `curl -L -o public/assets/icons/crystal-spotify.png "<returned-image-url>"`
Expected: `public/assets/icons/crystal-spotify.png` exists and is a valid PNG.

- [ ] **Step 3: Generate the SoundCloud-slot icon (crystal waveform burst)**

Call `generate_image` with this prompt:

```
A single abstract 3D-rendered crystal/glass icon made of 6 sharp faceted shards radiating from a center point like a waveform burst or asterisk, translucent ice-blue and platinum glass material with a warm amber (copper) rim light accent, floating in the center of a pure black background, soft volumetric glow, studio product render, minimalist, no text, no logos, square composition, high detail
```

Run: `curl -L -o public/assets/icons/crystal-soundcloud.png "<returned-image-url>"`
Expected: `public/assets/icons/crystal-soundcloud.png` exists and is a valid PNG.

- [ ] **Step 4: Generate the YouTube-slot icon (crystal sound-spark bolt)**

Call `generate_image` with this prompt:

```
A single abstract 3D-rendered crystal/glass icon shaped like a jagged lightning-bolt or sound-spark, translucent ice-blue and platinum glass material with a warm amber (copper) rim light on one edge, floating in the center of a pure black background, soft volumetric glow, studio product render, minimalist, no text, no logos, square composition, high detail
```

Run: `curl -L -o public/assets/icons/crystal-youtube.png "<returned-image-url>"`
Expected: `public/assets/icons/crystal-youtube.png` exists and is a valid PNG.

- [ ] **Step 5: Verify all three files exist**

Run: `ls -la public/assets/icons/`
Expected: `crystal-spotify.png`, `crystal-soundcloud.png`, `crystal-youtube.png` all present with non-zero size.

- [ ] **Step 6: Commit**

```bash
git add public/assets/icons/crystal-spotify.png public/assets/icons/crystal-soundcloud.png public/assets/icons/crystal-youtube.png
git commit -m "Add generated crystal icon assets for Music platform cards"
```

---

### Task 6: Music section — HUD heading, bracket cards, crystal icons

**Files:**
- Modify: `components/Music.tsx`
- Modify: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `BracketFrame` (Task 2), `font-mono` utility (Task 3), crystal icon assets at `public/assets/icons/crystal-*.png` (Task 5).
- Produces: Music section heading `[ 02 ] Music`; three platform links (`Open on Spotify`, `Listen on SoundCloud`, `Watch on YouTube`) now render as a 3-column bracket-framed card grid, same accessible names and `href`s as before via `aria-label`.

- [ ] **Step 1: Update the failing test expectations**

Replace the full contents of `components/Music.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Music } from './Music';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Music', () => {
  it('renders a Spotify iframe pointing at the configured embed url', () => {
    render(<Music />);
    const iframe = screen.getByTitle('Spotify player') as HTMLIFrameElement;
    expect(iframe.src).toContain(siteContent.music.spotifyEmbedUrl);
  });

  it('renders an Open on Spotify fallback link derived from the embed url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Open on Spotify' })).toHaveAttribute(
      'href',
      siteContent.music.spotifyEmbedUrl.replace('/embed/', '/')
    );
  });

  it('renders a SoundCloud link pointing at the configured url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Listen on SoundCloud' })).toHaveAttribute(
      'href',
      siteContent.music.soundcloudUrl
    );
  });

  it('renders a YouTube link pointing at the configured url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute(
      'href',
      siteContent.music.youtubeUrl
    );
  });

  it('renders the section eyebrow numbering in the heading', () => {
    render(<Music />);
    expect(screen.getByRole('heading', { name: '[ 02 ] Music' })).toBeInTheDocument();
  });

  it('renders a bracket-frame corner overlay on each platform card', () => {
    render(<Music />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(3);
  });

  it('renders a numbered HUD tag on each platform card', () => {
    render(<Music />);
    expect(screen.getByText('[1]')).toBeInTheDocument();
    expect(screen.getByText('[2]')).toBeInTheDocument();
    expect(screen.getByText('[3]')).toBeInTheDocument();
  });

  it('renders a crystal icon image for each platform', () => {
    render(<Music />);
    expect(screen.getByAltText('Crystal play-arrow icon representing Spotify')).toBeInTheDocument();
    expect(
      screen.getByAltText('Crystal waveform icon representing SoundCloud')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Crystal sound-spark icon representing YouTube')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- Music`
Expected: FAIL — heading name mismatch, missing `bracket-frame` test ids, missing numbered tags, missing icon alt text.

- [ ] **Step 3: Rewrite the implementation**

Replace the full contents of `components/Music.tsx`:

```tsx
'use client';

import Image from 'next/image';
import { siteContent } from '@/data/site-content';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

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

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');
  const hrefByKey: Record<(typeof platforms)[number]['key'], string> = {
    spotify: spotifyOpenUrl,
    soundcloud: soundcloudUrl,
    youtube: youtubeUrl,
  };

  return (
    <section id="music" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 02 ]</span> Music
          </h2>
          <div className="rounded-xl shadow-[0_0_40px_-10px_rgba(201,145,90,0.25)]">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="352"
              style={{ borderRadius: 12, border: 0 }}
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {platforms.map((platform, index) => (
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                className="group relative flex flex-col items-center gap-4 border border-platinum/20 px-6 py-8 text-center transition-all duration-300 hover:scale-[1.02] hover:border-ember"
              >
                <BracketFrame />
                <span className="absolute left-3 top-3 font-mono text-[10px] text-platinum/60 transition-colors duration-300 group-hover:text-ember">
                  {`[${index + 1}]`}
                </span>
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <span className="text-xs uppercase tracking-[0.2em] text-ice">{platform.cta}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- Music`
Expected: PASS (all 8 Music tests)

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Rebuild Music platform links as bracket-framed cards with crystal icons"
```

---

### Task 7: Gallery — HUD heading, bracket overlay, numbered tags

**Files:**
- Modify: `components/Gallery.tsx`
- Modify: `components/Gallery.test.tsx`

**Interfaces:**
- Consumes: `BracketFrame` (Task 2), `font-mono` utility (Task 3).
- Produces: Gallery heading `[ 03 ] Gallery`; each thumbnail gets a bracket-frame corner overlay and a `[N]` numbered tag, with all existing lightbox behavior (open/close/prev/next/keyboard/focus) unchanged.

- [ ] **Step 1: Update the failing test expectations**

In `components/Gallery.test.tsx`, change:

```tsx
  it('renders the section eyebrow numbering', () => {
    render(<Gallery />);
    expect(screen.getByRole('heading', { name: '03 — Gallery' })).toBeInTheDocument();
  });
```

to:

```tsx
  it('renders the section eyebrow numbering', () => {
    render(<Gallery />);
    expect(screen.getByRole('heading', { name: '[ 03 ] Gallery' })).toBeInTheDocument();
  });

  it('renders a bracket-frame corner overlay on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(siteContent.gallery.length);
  });

  it('renders a numbered HUD tag on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getByText('[1]')).toBeInTheDocument();
    expect(screen.getByText(`[${siteContent.gallery.length}]`)).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- Gallery`
Expected: FAIL — heading name mismatch, missing `bracket-frame` test ids, missing numbered tags.

- [ ] **Step 3: Update the implementation**

In `components/Gallery.tsx`, add the `BracketFrame` import:

```tsx
import { siteContent } from '@/data/site-content';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';
```

Change the heading:

```tsx
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">03 — Gallery</h2>
        </Reveal>
```

to:

```tsx
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 03 ]</span> Gallery
          </h2>
        </Reveal>
```

Change each thumbnail button:

```tsx
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-square w-full overflow-hidden bg-charcoal"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
              </button>
```

to:

```tsx
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-square w-full overflow-hidden bg-charcoal"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <BracketFrame />
                <span
                  aria-hidden="true"
                  className="absolute left-2 top-2 font-mono text-[10px] text-platinum/70 transition-colors duration-300 group-hover:text-ember"
                >
                  {`[${index + 1}]`}
                </span>
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
              </button>
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- Gallery`
Expected: PASS (all Gallery tests, including the 3 new/updated ones)

- [ ] **Step 5: Commit**

```bash
git add components/Gallery.tsx components/Gallery.test.tsx
git commit -m "Add bracket-frame overlay and HUD numbering to Gallery thumbnails"
```

---

### Task 8: `ParticleField` component

**Files:**
- Create: `components/ParticleField.tsx`
- Test: `components/ParticleField.test.tsx`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` (Task 1).
- Produces: `ParticleField(): JSX.Element` — exported from `@/components/ParticleField`. Renders a `data-testid="particle-field"`, `aria-hidden="true"`, `absolute inset-0` `<canvas>`. When mounted, draws a low-density (80 point) drifting starfield via `requestAnimationFrame`; when `usePrefersReducedMotion()` is `true`, draws a single static frame and never starts the animation loop.

- [ ] **Step 1: Write the failing test**

```tsx
// components/ParticleField.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleField } from './ParticleField';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('ParticleField', () => {
  it('renders a decorative canvas element', () => {
    render(<ParticleField />);
    const canvas = screen.getByTestId('particle-field');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- ParticleField`
Expected: FAIL with a module-not-found error for `./ParticleField`.

- [ ] **Step 3: Write the implementation**

```tsx
// components/ParticleField.tsx
'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const PARTICLE_COUNT = 80;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
}

function createParticles(width: number, height: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.15,
    vy: (Math.random() - 0.5) * 0.15,
    radius: Math.random() * 1.2 + 0.4,
    opacity: Math.random() * 0.4 + 0.15,
  }));
}

export function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = createParticles(width, height);

    function drawFrame() {
      ctx!.clearRect(0, 0, width, height);
      for (const particle of particles) {
        ctx!.beginPath();
        ctx!.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(230, 237, 240, ${particle.opacity})`;
        ctx!.fill();
      }
    }

    if (prefersReducedMotion) {
      drawFrame();
      return;
    }

    let frameId: number;
    function tick() {
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0 || particle.x > width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > height) particle.vy *= -1;
      }
      drawFrame();
      frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);

    function handleResize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width;
      canvas.height = height;
    }
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="particle-field"
      className="absolute inset-0"
    />
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- ParticleField`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add components/ParticleField.tsx components/ParticleField.test.tsx
git commit -m "Add canvas-based ParticleField background component"
```

---

### Task 9: Hero — particle background + blur→sharp name reveal

**Files:**
- Modify: `components/Hero.tsx`
- Modify: `components/Hero.test.tsx`

**Interfaces:**
- Consumes: `ParticleField` (Task 8), `usePrefersReducedMotion` (Task 1).
- Produces: Hero renders `ParticleField` behind the name/tagline text and above the background photo; the Hero name (`h1`) blurs in from `blur(12px)`/`opacity: 0` to `blur(0)`/`opacity: 1` once on mount (skipped when reduced motion is preferred), independent of the existing mouse-tilt and scroll-fade behavior.

- [ ] **Step 1: Update the failing test expectations**

In `components/Hero.test.tsx`, add a new test after the existing `'renders a scroll cue indicator'` test:

```tsx
  it('renders a particle field behind the hero content', () => {
    render(<Hero />);
    expect(screen.getByTestId('particle-field')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Hero`
Expected: FAIL — `getByTestId('particle-field')` finds nothing.

- [ ] **Step 3: Update the implementation**

In `components/Hero.tsx`, add the new imports:

```tsx
'use client';

import { useRef, type MouseEvent } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useParallax } from '@/lib/useParallax';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { siteContent } from '@/data/site-content';
import { ParticleField } from './ParticleField';
import { Reveal } from './Reveal';
```

Add the reduced-motion hook call inside the component, alongside the existing hooks:

```tsx
export function Hero() {
  const bgOffset = useParallax(0.15);
  const textOffset = useParallax(0.4);
  const bgScale = 1 + Math.min(bgOffset, 220) / 1000;
  const textOpacity = Math.max(1 - textOffset / 260, 0);
  const prefersReducedMotion = usePrefersReducedMotion();
```

Insert `<ParticleField />` between the background wrapper `<div>` and the `<Reveal>` block:

```tsx
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${bgOffset}px) scale(${bgScale})` }}
      >
        <Image
          src={siteContent.hero.photoSrc}
          alt={`${siteContent.hero.name} portrait`}
          fill
          priority
          className="object-cover object-top opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
        <div className="hero-grain absolute inset-0" aria-hidden="true" />
      </div>
      <ParticleField />
      <Reveal className="relative z-10 flex h-full flex-col items-start justify-end px-8 pb-24">
```

Wrap the name heading in a `motion.h1` with the blur-reveal animation, replacing:

```tsx
          <h1 className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl">
            {siteContent.hero.name}
          </h1>
```

with:

```tsx
          <motion.h1
            initial={prefersReducedMotion ? false : { filter: 'blur(12px)', opacity: 0 }}
            animate={{ filter: 'blur(0px)', opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl"
          >
            {siteContent.hero.name}
          </motion.h1>
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- Hero`
Expected: PASS (all Hero tests, including the new particle-field test)

- [ ] **Step 5: Commit**

```bash
git add components/Hero.tsx components/Hero.test.tsx
git commit -m "Add particle background and blur-reveal name animation to Hero"
```

---

### Task 10: Final integration verification

**Files:** none (verification only)

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: PASS — all test files green, no regressions in any previously-passing test.

- [ ] **Step 2: Run the production build**

Run: `npm run build`
Expected: build succeeds with no type errors or lint failures.

- [ ] **Step 3: Manually smoke-test in the browser**

Run: `npm run dev`, then open `http://localhost:3000` and confirm:
- Hero: particles drift subtly behind the name, and the name blurs into focus on load.
- About/Music/Gallery/Tour/Contact headings all show `[ 0N ]` bracket-style numbering in monospace.
- Music section shows 3 bracket-framed cards with crystal icons, corners glow ember on hover, and each link still opens the correct platform URL.
- Gallery thumbnails show bracket corners and `[N]` tags, and the lightbox still opens/closes/navigates correctly.

- [ ] **Step 4: Stop the dev server**

No commit needed for this task — it is verification-only and every prior task already committed its own changes.

---

## Self-Review Notes

- **Spec coverage:** Foundation (Task 3, 1, 2) → HUD bracket labels (Task 4, 6, 7) → particle background + blur reveal (Task 8, 9) → crystal icons + bracket cards (Task 5, 6) → bracket frame on Gallery (Task 7). All six spec sections (§2–§6) map to at least one task. Out-of-scope items (§7) are called out in Global Constraints and deliberately have no task.
- **Placeholder scan:** No TBD/TODO markers; every step has literal code, exact file paths, and runnable commands. Task 5's image URLs are the one inherently-unknowable value (only known once the generation tool runs) — the step spells out the exact resolution procedure rather than leaving it vague.
- **Type consistency:** `BracketFrame` (Task 2) is imported identically in Task 6 (`Music.tsx`) and Task 7 (`Gallery.tsx`). `usePrefersReducedMotion` (Task 1) is imported identically in Task 8 (`ParticleField.tsx`) and Task 9 (`Hero.tsx`). Heading format `[ 0N ] Title` is applied identically across Tasks 4, 6, and 7.
