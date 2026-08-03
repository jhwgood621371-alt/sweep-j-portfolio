# Minimal Landing Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current obsidian/ember portfolio site with a flat black/white minimal design across all six sections (Hero, About, Music, Gallery, Tour, Contact), each a full-viewport slide, using a new fixed top navbar and Sweep J's own content.

**Architecture:** Introduce a shared black/white/red-500 design system in `app/globals.css` + `app/layout.tsx`, add a new `Nav`/`MobileMenu` pair to replace `SideNav`, rewrite all six section components against that system as `h-screen` slides, delete every component/hook that only served the old decorative effects (particles, comet sweep, bracket frames, crystal dividers, slogan slab, scroll parallax, scramble-reveal text, hover pills), and rewrite `app/page.tsx` to assemble the new tree. Every touched component gets its test file rewritten in the same task.

**Tech Stack:** Next.js 15 (app router), React 19, TypeScript, Tailwind CSS v4 (`@theme` tokens), Vitest + Testing Library, `motion` (framer-motion fork), `lucide-react` (new dependency for Menu/X/Play icons).

## Global Constraints

- Background: `bg-black` (`#000`). Text: `text-white` + `white/90|80|60|50` for muted tiers.
- Accent: Tailwind `red-500` / `red-400` (links, CTA, hover states). Chip background: `#0B0B0B`.
- Fonts: Inter (already loaded via `next/font/google` in `app/layout.tsx`, unchanged) for body/UI; `basis33` pixel font (loaded via external `<link>`, new) behind a `.font-pixel` utility class, used **only** for: hero name's second line ("J"), hero tagline's second line ("SELECTOR"), the brand blurb, the "What I Do"/"Services" labels, the two emphasized headline words (WANTS, MOVES), and the section labels of About/Music/Gallery/Tour/Contact ("About", "Listen", "Gallery", "Tour", "Contact").
- Every section (`Hero`, `About`, `Music`, `Gallery`, `Tour`, `Contact`) is `h-screen w-full` and keeps its existing `id` (`hero`, `about`, `music`, `gallery`, `tour`, `contact`) for anchor scrolling — do not rename these ids, `Nav` depends on them.
- `Nav` is `fixed` at the top across every slide, wordmark "SWEEP J" (plain Inter text, no SVG), 5 links: `ABOUT · MUSIC · GALLERY · TOUR · CONTACT`. No active-link highlighting. Mobile: hamburger → fullscreen overlay menu with staggered link entrance (`100 + i * 60`ms delay).
- Background video (Hero only): `public/assets/hero-bg.mp4` (already added), `<video autoPlay muted loop playsInline>`, `object-cover lg:scale-[1.2]`, `poster={siteContent.hero.photoSrc}`. `muted` must stay on the element — no audio.
- Removed entirely, components + their test files: `ParticleField`, `CometSweep`, `BracketFrame`, `CrystalDivider`, `SloganSlab`, `SideNav`.
- Removed entirely, hooks + their test files: `useParallax` (+ `lib/parallax.ts`/`parallax.test.ts`), `useScrambleReveal`, `useSupportsHover`, `useActiveSection`.
- Kept, unchanged behavior: `Reveal`/`useReveal` (scroll fade-in), `usePrefersReducedMotion` (only consumer left is `IntroSequence`).
- `IntroSequence` keeps its exact animation/session-storage logic — only its Tailwind color classes and canvas particle color change (obsidian/platinum/ice/ember → black/white/red).
- Footer stat numbers in Hero are a placeholder line (`siteContent.footer.statsLine`) — user will edit the real numbers later; do not invent specific counts.

---

### Task 1: Extend `data/site-content.ts` with Hero/Footer content

**Files:**
- Modify: `data/site-content.ts`

**Interfaces:**
- Produces: `siteContent.hero.bgVideoSrc: string`, `siteContent.hero.brandBlurb: string[]`, `siteContent.hero.whatIDo: string`, `siteContent.hero.services: string[]`, `siteContent.footer: { bookingCta: string; statsLine: string }`. All later tasks (Hero, About) read these plus the existing `siteContent.about.stats`, `siteContent.contact.instagramUrl`, `siteContent.music.youtubeUrl`.

- [ ] **Step 1: Add the new fields to the `SiteContent` interface**

In `data/site-content.ts`, change the `hero` interface block and add a `footer` block:

```ts
export interface SiteContent {
  hero: {
    name: string;
    tagline: string;
    photoSrc: string;
    bgVideoSrc: string;
    brandBlurb: string[];
    whatIDo: string;
    services: string[];
  };
  slogan: {
    lineOne: string;
    lineTwo: string;
  };
  about: {
    bio: string;
    stats: { label: string; value: string }[];
  };
  music: {
    spotifyEmbedUrl: string;
    soundcloudUrl: string;
    youtubeUrl: string;
  };
  gallery: GalleryImage[];
  tour: TourDate[];
  contact: {
    email: string;
    instagramUrl: string;
  };
  footer: {
    bookingCta: string;
    statsLine: string;
  };
}
```

(`slogan` stays in the interface/data even though no component renders it anymore after Task 11 — it's harmless leftover data, not worth a breaking removal; leave it as-is.)

- [ ] **Step 2: Add the new values to `siteContent`**

In the `siteContent` object literal, update `hero` and add `footer`:

```ts
  hero: {
    name: 'SWEEP J',
    tagline: 'Electronic / Selector',
    photoSrc: '/assets/profile.jpg',
    bgVideoSrc: '/assets/hero-bg.mp4',
    brandBlurb: [
      'Sweep J is the name I',
      'picked up in 2017 after',
      'falling for EDM at',
      'Ultra Music Festival',
    ],
    whatIDo: 'I produce and play tech house & trance sets built to move a room',
    services: [
      'DJ Sets (Tech House, Trance)',
      'Original Production',
      'Remixes & Edits',
      'Festival & Club Bookings',
      'Radio / Podcast Mixes',
    ],
  },
```

Add after the `contact` block (before the closing `};`):

```ts
  footer: {
    bookingCta: 'Open for bookings, collabs or headline sets.',
    statsLine: '9 years active • Tech House & Trance • Seoul-based',
  },
```

- [ ] **Step 3: Verify the file typechecks**

Run: `npx tsc --noEmit`
Expected: no errors mentioning `data/site-content.ts`.

- [ ] **Step 4: Commit**

```bash
git add data/site-content.ts
git commit -m "Add hero blurb/services and footer content fields"
```

---

### Task 2: Global black/white design system (fonts + tokens)

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

**Interfaces:**
- Produces: `.font-pixel` utility class (basis33), `bg-black`/`text-white`/`red-500` as the site's color vocabulary (all from Tailwind's built-in palette — no new `@theme` color tokens needed). All later component tasks use these directly.

- [ ] **Step 1: Replace the color tokens and dead keyframes in `app/globals.css`**

Replace the entire file with:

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
}
```

This drops `--color-obsidian/--color-charcoal/--color-platinum/--color-ice/--color-ember`,
`--grain-texture`, `.grain-overlay`, `.hero-grain`, `@keyframes blob-drift`/`.animate-blob-drift`,
and `@keyframes scroll-cue`/`.animate-scroll-cue` — none of them have any remaining consumer
once Tasks 5–11 land (verified in Task 13).

- [ ] **Step 2: Add the basis33 font link and update body colors in `app/layout.tsx`**

Replace `app/layout.tsx` with:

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
      <head>
        <link
          href="https://db.onlinewebfonts.com/c/d08bafd725a4cfc309efb5a88e0b63a5?family=basis33"
          rel="stylesheet"
        />
      </head>
      <body className="bg-black text-white antialiased font-sans">{children}</body>
    </html>
  );
}
```

(Inter itself stays on `next/font/google` — self-hosted, already loaded — so the source
spec's separate Google Fonts CDN `<link>` for Inter is intentionally skipped as redundant;
only the non-Google `basis33` link is needed.)

- [ ] **Step 3: Verify the app still builds**

Run: `npx tsc --noEmit`
Expected: no errors mentioning `app/layout.tsx` or `app/globals.css`.

- [ ] **Step 4: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "Switch global design tokens to black/white system, add basis33 font"
```

---

### Task 3: Update `IntroSequence` colors only

**Files:**
- Modify: `components/IntroSequence.tsx`

**Interfaces:**
- Consumes: nothing new. Behavior (session storage flag, timing, keyboard skip) is untouched.

- [ ] **Step 1: Swap the Tailwind color classes**

In `components/IntroSequence.tsx`, make these exact replacements:

```tsx
// before
className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-obsidian"
// after
className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black"
```

```tsx
// before
<span className="absolute left-6 top-6 font-mono text-[10px] text-platinum/60">
// after
<span className="absolute left-6 top-6 font-mono text-[10px] text-white/60">
```

```tsx
// before
className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum/60 transition-colors duration-300 hover:text-ember"
// after
className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors duration-300 hover:text-red-400"
```

```tsx
// before
<div className="mt-4 flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.3em] text-ice">
  <span>/ SWEEP J</span>
  <span className="text-platinum/60">Initializing —</span>
</div>
// after
<div className="mt-4 flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.3em] text-white">
  <span>/ SWEEP J</span>
  <span className="text-white/60">Initializing —</span>
</div>
```

```tsx
// before
ctx!.fillStyle = `rgba(230, 237, 240, ${0.3 + eased * 0.5})`;
// after
ctx!.fillStyle = `rgba(255, 255, 255, ${0.3 + eased * 0.5})`;
```

- [ ] **Step 2: Run the existing IntroSequence tests to confirm no regression**

Run: `npm test -- IntroSequence`
Expected: PASS (these tests don't assert on color classes, so they should be unaffected).

- [ ] **Step 3: Commit**

```bash
git add components/IntroSequence.tsx
git commit -m "Update IntroSequence colors to the black/white system"
```

---

### Task 4: `Nav` + `MobileMenu` components

**Files:**
- Create: `components/Nav.tsx`
- Create: `components/MobileMenu.tsx`
- Create: `components/Nav.test.tsx`

**Interfaces:**
- Produces: `Nav` (no props, self-contained, renders fixed header + mobile overlay), `MobileMenu({ open, links, onClose, onNavigate })` where `links: { id: string; label: string }[]`.
- Consumes: `lucide-react`'s `Menu`/`X` icons (new dependency).

- [ ] **Step 1: Install `lucide-react`**

Run: `npm install lucide-react`
Expected: `package.json` gains a `lucide-react` dependency.

- [ ] **Step 2: Write the failing test for `Nav`**

Create `components/Nav.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { Nav } from './Nav';

beforeEach(() => {
  document.body.innerHTML = '';
  for (const id of ['hero', 'about', 'music', 'gallery', 'tour', 'contact']) {
    const section = document.createElement('section');
    section.id = id;
    document.body.appendChild(section);
  }
  Element.prototype.scrollIntoView = vi.fn();
});

// Note: MobileMenu's links stay mounted (just visually hidden) even when
// closed, so every label exists twice in the DOM — once in the desktop
// <nav aria-label="Primary"> and once in <nav aria-label="Mobile primary">.
// Tests scope queries with `within(...)` to the specific nav landmark to
// avoid "multiple elements found" errors.

describe('Nav', () => {
  it('renders the SWEEP J wordmark as a home button', () => {
    render(<Nav />);
    expect(screen.getByRole('button', { name: 'SWEEP J' })).toBeInTheDocument();
  });

  it('renders all five links in the desktop nav', () => {
    render(<Nav />);
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    for (const label of ['ABOUT', 'MUSIC', 'GALLERY', 'TOUR', 'CONTACT']) {
      expect(within(desktopNav).getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('scrolls to the matching section when a desktop link is clicked', () => {
    render(<Nav />);
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    fireEvent.click(within(desktopNav).getByRole('button', { name: 'MUSIC' }));
    expect(document.getElementById('music')?.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });

  it('opens the mobile menu when the hamburger button is clicked', () => {
    render(<Nav />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByLabelText('Close menu')).toBeInTheDocument();
  });

  it('closes the mobile menu and scrolls when a mobile link is clicked', () => {
    render(<Nav />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile primary' });
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'TOUR' }));
    expect(document.getElementById('tour')?.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });
});
```

- [ ] **Step 3: Run it to verify it fails**

Run: `npm test -- Nav`
Expected: FAIL with "Cannot find module './Nav'" (component doesn't exist yet).

- [ ] **Step 4: Create `components/MobileMenu.tsx`**

```tsx
'use client';

import { X } from 'lucide-react';

interface MobileMenuLink {
  id: string;
  label: string;
}

export function MobileMenu({
  open,
  links,
  onClose,
  onNavigate,
}: {
  open: boolean;
  links: MobileMenuLink[];
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="flex items-center justify-between px-6 py-6">
        <span className="text-sm font-semibold tracking-wide text-white">SWEEP J</span>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="p-2 text-white transition-opacity hover:opacity-70"
        >
          <X size={24} />
        </button>
      </div>
      <nav aria-label="Mobile primary" className="flex flex-1 flex-col items-center justify-center gap-8">
        {links.map((link, i) => (
          <button
            key={link.id}
            type="button"
            onClick={() => {
              onNavigate(link.id);
              onClose();
            }}
            style={{ transitionDelay: open ? `${100 + i * 60}ms` : '0ms' }}
            className={`text-2xl tracking-widest text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
```

- [ ] **Step 5: Create `components/Nav.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { MobileMenu } from './MobileMenu';

const LINKS = [
  { id: 'about', label: 'ABOUT' },
  { id: 'music', label: 'MUSIC' },
  { id: 'gallery', label: 'GALLERY' },
  { id: 'tour', label: 'TOUR' },
  { id: 'contact', label: 'CONTACT' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-6 sm:px-6 md:px-10 lg:px-14">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="text-sm font-semibold tracking-wide text-white transition-opacity hover:opacity-70"
        >
          SWEEP J
        </button>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="text-sm tracking-wide text-white transition-opacity hover:opacity-70"
            >
              {link.label}
            </button>
          ))}
        </nav>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          className="p-2 text-white transition-opacity hover:opacity-70 md:hidden"
        >
          <Menu size={24} />
        </button>
      </header>
      <MobileMenu
        open={menuOpen}
        links={LINKS}
        onClose={() => setMenuOpen(false)}
        onNavigate={scrollToSection}
      />
    </>
  );
}
```

- [ ] **Step 6: Run the test again to verify it passes**

Run: `npm test -- Nav`
Expected: PASS (all 5 tests).

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json components/Nav.tsx components/MobileMenu.tsx components/Nav.test.tsx
git commit -m "Add fixed top Nav with fullscreen mobile menu, replacing SideNav"
```

---

### Task 5: Rewrite `Hero.tsx`, remove old Hero-only effects

**Files:**
- Modify: `components/Hero.tsx`
- Modify: `components/Hero.test.tsx`
- Delete: `components/ParticleField.tsx`, `components/ParticleField.test.tsx`
- Delete: `components/CometSweep.tsx`, `components/CometSweep.test.tsx`
- Delete: `lib/useParallax.ts`, `lib/parallax.ts`, `lib/parallax.test.ts`
- Delete: `lib/useScrambleReveal.ts`, `lib/useScrambleReveal.test.tsx`

**Interfaces:**
- Consumes: `siteContent.hero.{name,tagline,bgVideoSrc,brandBlurb,whatIDo,services,photoSrc}`, `siteContent.about.stats`, `siteContent.music.youtubeUrl`, `siteContent.contact.instagramUrl`, `siteContent.footer.{bookingCta,statsLine}` (all from Task 1). `lucide-react`'s `Play` icon.
- Produces: `Hero` (no props), still rendered at `id="hero"` — `Nav`/`page.tsx` depend on that id existing.

- [ ] **Step 1: Write the failing test for the new Hero**

Replace `components/Hero.test.tsx` with:

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';
import { siteContent } from '@/data/site-content';

describe('Hero', () => {
  it('renders the hero section with id="hero" for anchor navigation', () => {
    render(<Hero />);
    expect(document.getElementById('hero')).toBeInTheDocument();
  });

  it('renders the background video with the configured source', () => {
    render(<Hero />);
    const source = document.querySelector('video source');
    expect(source).toHaveAttribute('src', siteContent.hero.bgVideoSrc);
  });

  it('renders the name split across SWEEP and J', () => {
    render(<Hero />);
    expect(screen.getByText('SWEEP')).toBeInTheDocument();
    expect(screen.getByText('J')).toBeInTheDocument();
  });

  it('renders the brand blurb', () => {
    render(<Hero />);
    expect(screen.getByText(/Sweep J is the name I/)).toBeInTheDocument();
  });

  it('renders the What I Do and Services content', () => {
    render(<Hero />);
    expect(screen.getByText('What I Do')).toBeInTheDocument();
    expect(screen.getByText(siteContent.hero.whatIDo)).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    for (const service of siteContent.hero.services) {
      expect(screen.getByText(service)).toBeInTheDocument();
    }
  });

  it('renders the hero headline with its emphasized words', () => {
    render(<Hero />);
    expect(screen.getByText('WANTS')).toBeInTheDocument();
    expect(screen.getByText('MOVES')).toBeInTheDocument();
  });

  it('renders a PLAY SET button linking to the YouTube channel', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /PLAY SET/ })).toHaveAttribute(
      'href',
      siteContent.music.youtubeUrl
    );
  });

  it('renders a stat chip for every About stat', () => {
    render(<Hero />);
    for (const stat of siteContent.about.stats) {
      expect(screen.getByText(stat.value)).toBeInTheDocument();
    }
  });

  it('renders the Get in touch link pointing at Instagram', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      siteContent.contact.instagramUrl
    );
  });

  it('renders the footer stats line', () => {
    render(<Hero />);
    expect(screen.getByText(siteContent.footer.statsLine)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- Hero`
Expected: FAIL — old Hero doesn't have a `<video>`, doesn't split SWEEP/J, has no headline/services/etc. matching the new assertions.

- [ ] **Step 3: Replace `components/Hero.tsx`**

```tsx
'use client';

import { Play } from 'lucide-react';
import { siteContent } from '@/data/site-content';

export function Hero() {
  const { hero, about, footer, contact, music } = siteContent;

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-black text-white">
      <video
        autoPlay
        muted
        loop
        playsInline
        poster={hero.photoSrc}
        className="absolute inset-0 h-full w-full object-cover lg:scale-[1.2]"
      >
        <source src={hero.bgVideoSrc} type="video/mp4" />
      </video>

      <div className="relative z-10 flex h-full flex-col px-5 pt-24 sm:px-6 md:px-10 lg:px-14">
        <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4 lg:gap-8">
          <div>
            <h2 className="text-lg leading-tight tracking-wide md:text-xl">
              <span className="block font-normal">SWEEP</span>
              <span className="font-pixel block text-2xl md:text-3xl">J</span>
            </h2>
            <p aria-hidden="true" className="mt-3 text-[10px] text-white/50">
              *
            </p>
            <p className="font-pixel mt-1 whitespace-pre-line text-xs leading-relaxed text-white/60">
              {hero.brandBlurb.join('\n')}
            </p>
          </div>

          <div className="text-right lg:text-left">
            <h2 className="text-lg leading-tight tracking-wide md:text-xl">
              <span className="block font-normal">ELECTRONIC</span>
              <span className="font-pixel block text-2xl md:text-3xl">SELECTOR</span>
            </h2>
          </div>

          <div>
            <h3 className="font-pixel mb-3 text-base uppercase tracking-widest text-white/50">
              What I Do
            </h3>
            <p className="max-w-[220px] text-sm leading-relaxed text-white/90">{hero.whatIDo}</p>
          </div>

          <div className="text-right lg:text-left">
            <h3 className="font-pixel mb-3 text-base uppercase tracking-widest text-white/50">
              Services
            </h3>
            <ul className="space-y-0.5 text-sm leading-relaxed text-white/90">
              {hero.services.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex-1" />

        <div className="pb-4">
          <div className="grid grid-cols-1 items-end gap-4 sm:gap-6 lg:grid-cols-2">
            <h1
              className="text-3xl font-normal uppercase tracking-wide sm:text-4xl md:text-5xl lg:text-[3.75rem] xl:text-[4.25rem]"
              style={{ lineHeight: 0.72 }}
            >
              EVERYONE{' '}
              <span className="font-pixel inline-block text-[1.25em] font-normal leading-none align-baseline">
                WANTS
              </span>
              <br />
              EVERYONE&apos;S ONE
              <br />
              A SOUND THAT
              <br />
              <span className="font-pixel inline-block text-[1.25em] font-normal leading-none align-baseline">
                MOVES
              </span>{' '}
              THE ROOM
            </h1>

            <div className="flex flex-col justify-end gap-4 sm:gap-6">
              <a
                href={music.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 self-start border border-white/30 bg-white/5 px-6 py-3 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <Play size={14} fill="white" />
                <span className="text-sm tracking-wider">PLAY SET</span>
              </a>

              <div className="flex flex-wrap items-stretch gap-2 self-start text-sm text-white/80 sm:gap-3 lg:self-end">
                {about.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
                  >
                    <span className="text-sm font-bold sm:text-base">{stat.value}</span>
                    <span className="text-xs text-white/50">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 pt-4 sm:mt-5 sm:grid-cols-2 sm:gap-4">
            <p className="text-xs text-white/60">
              {footer.bookingCta}{' '}
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-red-500 transition-colors hover:text-red-400"
              >
                Get in touch
              </a>
            </p>
            <p className="text-xs text-white/60 sm:text-right">{footer.statsLine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- Hero`
Expected: PASS (all 10 tests).

- [ ] **Step 5: Delete the now-unused Hero-only effects and their tests**

```bash
git rm components/ParticleField.tsx components/ParticleField.test.tsx
git rm components/CometSweep.tsx components/CometSweep.test.tsx
git rm lib/useParallax.ts lib/parallax.ts lib/parallax.test.ts
git rm lib/useScrambleReveal.ts lib/useScrambleReveal.test.tsx
```

- [ ] **Step 6: Run the full suite to confirm nothing else imports the deleted files**

Run: `npm test`
Expected: PASS, no "Cannot find module" errors for any deleted path.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Rewrite Hero as full-bleed video landing, remove particle/comet/parallax/scramble effects"
```

---

### Task 6: Rewrite `About.tsx`

**Files:**
- Modify: `components/About.tsx`
- Modify: `components/About.test.tsx`

**Interfaces:**
- Consumes: `siteContent.about.{bio,stats}`, `Reveal` (unchanged from `components/Reveal.tsx`).

- [ ] **Step 1: Update the failing assertions in `components/About.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('About', () => {
  it('renders the bio text', () => {
    render(<About />);
    expect(screen.getByText(siteContent.about.bio)).toBeInTheDocument();
  });

  it('renders every stat label and value', () => {
    render(<About />);
    for (const stat of siteContent.about.stats) {
      expect(screen.getByText(stat.label)).toBeInTheDocument();
      expect(screen.getByText(stat.value)).toBeInTheDocument();
    }
  });

  it('renders the section with id="about" for anchor navigation', () => {
    render(<About />);
    expect(document.getElementById('about')).toBeInTheDocument();
  });

  it('renders the About label as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- About`
Expected: FAIL — current `About` renders heading text `"[ 01 ] About"`, not `"About"`.

- [ ] **Step 3: Replace `components/About.tsx`**

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section
      id="about"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <Reveal>
          <h2 className="font-pixel mb-3 text-base uppercase tracking-widest text-white/50">
            About
          </h2>
          <p className="text-lg leading-relaxed text-white/90 md:text-xl">
            {siteContent.about.bio}
          </p>
        </Reveal>
        <Reveal delayMs={150}>
          <dl className="flex flex-wrap gap-2 sm:gap-3">
            {siteContent.about.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
              >
                <dt className="text-xs uppercase tracking-widest text-white/50">{stat.label}</dt>
                <dd className="text-sm font-bold text-white sm:text-base">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- About`
Expected: PASS (all 4 tests).

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx
git commit -m "Rewrite About as flat black/white full-viewport slide"
```

---

### Task 7: Rewrite `Music.tsx`

**Files:**
- Modify: `components/Music.tsx`
- Modify: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `siteContent.music.{spotifyEmbedUrl,soundcloudUrl,youtubeUrl}`, `Reveal`. No longer consumes `useSupportsHover` or `BracketFrame`.

- [ ] **Step 1: Update the failing assertions in `components/Music.test.tsx`**

Replace the file with:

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

  it('renders the Listen label as a heading', () => {
    render(<Music />);
    expect(screen.getByRole('heading', { name: 'Listen' })).toBeInTheDocument();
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

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- Music`
Expected: FAIL — current heading text is `"[ 02 ] Music"`, not `"Listen"`.

- [ ] **Step 3: Replace `components/Music.tsx`**

```tsx
'use client';

import Image from 'next/image';
import { siteContent } from '@/data/site-content';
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
    <section
      id="music"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="font-pixel text-base uppercase tracking-widest text-white/50">Listen</h2>
          <div className="border border-white/10">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="352"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {platforms.map((platform) => (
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
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- Music`
Expected: PASS (all 6 tests).

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Rewrite Music as flat black/white full-viewport slide"
```

---

### Task 8: Rewrite `Gallery.tsx`, remove `useSupportsHover`

**Files:**
- Modify: `components/Gallery.tsx`
- Modify: `components/Gallery.test.tsx`
- Delete: `lib/useSupportsHover.ts`, `lib/useSupportsHover.test.tsx`

**Interfaces:**
- Consumes: `siteContent.gallery`, `Reveal`, `motion`/`AnimatePresence` (unchanged). No longer consumes `useSupportsHover` or `BracketFrame`.

- [ ] **Step 1: Update the failing assertions in `components/Gallery.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { Gallery } from './Gallery';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

type MotionDivProps = ComponentProps<'div'> & {
  initial?: unknown;
  animate?: unknown;
  exit?: unknown;
  transition?: unknown;
};

vi.mock('motion/react', () => ({
  motion: {
    div: ({ initial: _initial, animate: _animate, exit: _exit, transition: _transition, children, ...rest }: MotionDivProps) => (
      <div {...rest}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('Gallery', () => {
  it('renders one thumbnail button per gallery image', () => {
    render(<Gallery />);
    expect(screen.getAllByRole('button', { name: /View image:/ })).toHaveLength(
      siteContent.gallery.length
    );
  });

  it('does not show the lightbox dialog until a thumbnail is clicked', () => {
    render(<Gallery />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the lightbox with the clicked image when a thumbnail is clicked', () => {
    render(<Gallery />);
    const firstImage = siteContent.gallery[0];
    fireEvent.click(screen.getByLabelText(`View image: ${firstImage.alt}`));
    expect(screen.getByRole('dialog', { name: firstImage.alt })).toBeInTheDocument();
  });

  it('closes the lightbox when the close button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Close image'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the lightbox when the Escape key is pressed', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the Gallery label as a heading', () => {
    render(<Gallery />);
    expect(screen.getByRole('heading', { name: 'Gallery' })).toBeInTheDocument();
  });

  it('shows the next image when the Next button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('wraps to the first image when Next is clicked on the last image', () => {
    render(<Gallery />);
    const lastIndex = siteContent.gallery.length - 1;
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[lastIndex].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('shows the previous image when the Previous button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.click(screen.getByLabelText('Previous image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('navigates to the next image with the ArrowRight key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('navigates to the previous image with the ArrowLeft key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('does not steal focus back to the close button when navigating images', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    const nextButton = screen.getByLabelText('Next image');
    nextButton.focus();
    fireEvent.click(nextButton);
    expect(document.activeElement).toBe(nextButton);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- Gallery`
Expected: FAIL — current heading text is `"[ 03 ] Gallery"`, not `"Gallery"`.

- [ ] **Step 3: Replace `components/Gallery.tsx`**

```tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const images = siteContent.gallery;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) =>
      current === null ? current : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => (current === null ? current : (current + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      } else if (event.key === 'ArrowLeft') {
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        showNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex !== null, showPrevious, showNext]);

  return (
    <section
      id="gallery"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-5xl">
        <Reveal>
          <h2 className="font-pixel mb-10 text-base uppercase tracking-widest text-white/50">
            Gallery
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((image, index) => (
            <Reveal key={image.src} scale delayMs={index * 80}>
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-square w-full overflow-hidden bg-white/5"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover opacity-90 transition-opacity duration-300 group-hover:opacity-100"
                />
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-8"
            onClick={() => setSelectedIndex(null)}
          >
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close image"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedIndex(null);
              }}
              className="absolute right-8 top-8 text-white transition-opacity hover:opacity-70"
            >
              Close
            </button>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-white/70 transition-opacity hover:opacity-70 md:left-8"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-white/70 transition-opacity hover:opacity-70 md:right-8"
            >
              ›
            </button>
            <motion.div
              key={selectedImage.src}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative h-[80vh] w-full max-w-3xl"
            >
              <Image src={selectedImage.src} alt={selectedImage.alt} fill className="object-contain" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- Gallery`
Expected: PASS (all 12 tests).

- [ ] **Step 5: Delete `useSupportsHover` and its test (no remaining consumer)**

```bash
git rm lib/useSupportsHover.ts lib/useSupportsHover.test.tsx
```

- [ ] **Step 6: Run the full suite**

Run: `npm test`
Expected: PASS, no "Cannot find module" errors.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "Rewrite Gallery as flat black/white full-viewport slide, remove useSupportsHover"
```

---

### Task 9: Rewrite `Tour.tsx`

**Files:**
- Modify: `components/Tour.tsx`
- Modify: `components/Tour.test.tsx`
- Modify: `components/Tour.empty.test.tsx`

**Interfaces:**
- Consumes: `siteContent.tour`, `Reveal`. No longer consumes `BracketFrame` or `useReveal`'s ref for a divider.

- [ ] **Step 1: Update the failing assertions in `components/Tour.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

const mockTour = [
  { date: '2026-08-15', city: 'Seoul, KR', venue: 'Club Vent', ticketUrl: 'https://example.com/tickets/seoul' },
  { date: '2026-09-05', city: 'Busan, KR', venue: 'Neon Room', ticketUrl: 'https://example.com/tickets/busan' },
];

vi.mock('@/data/site-content', () => ({
  siteContent: { tour: mockTour },
}));

describe('Tour with upcoming dates', () => {
  const originalTZ = process.env.TZ;

  beforeAll(() => {
    process.env.TZ = 'America/Los_Angeles';
  });

  afterAll(() => {
    if (originalTZ === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTZ;
    }
  });

  it('renders one ticket link per tour date with venue, city and correct href', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    const rows = screen.getAllByRole('link', { name: 'Tickets' });
    expect(rows).toHaveLength(mockTour.length);

    const first = mockTour[0];
    expect(screen.getByText(`${first.venue} — ${first.city}`)).toBeInTheDocument();
    expect(rows[0]).toHaveAttribute('href', first.ticketUrl);
  });

  it('formats tour dates correctly in UTC to avoid timezone-shift day rollback', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByText('Aug 15, 2026')).toBeInTheDocument();
    expect(screen.getByText('Sep 5, 2026')).toBeInTheDocument();
  });

  it('renders the Tour label as a heading', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByRole('heading', { name: 'Tour' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Update the empty-state test in `components/Tour.empty.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/data/site-content', () => ({
  siteContent: { tour: [] },
}));

describe('Tour with no upcoming dates', () => {
  it('renders an empty-state message instead of a list', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByText('No dates announced — check back soon.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Tickets' })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run both to verify they fail**

Run: `npm test -- Tour`
Expected: FAIL — current heading is `"[ 04 ] Tour"` and empty state is `"Coming Soon"`.

- [ ] **Step 4: Replace `components/Tour.tsx`**

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

function formatTourDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function Tour() {
  const dates = siteContent.tour;

  return (
    <section
      id="tour"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-3xl">
        <Reveal>
          <h2 className="font-pixel mb-10 text-base uppercase tracking-widest text-white/50">
            Tour
          </h2>
        </Reveal>
        <Reveal delayMs={150}>
          {dates.length === 0 ? (
            <p className="text-white/70">No dates announced — check back soon.</p>
          ) : (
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
                    className="shrink-0 border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-red-500 hover:text-red-500"
                  >
                    Tickets
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Run both test files again to verify they pass**

Run: `npm test -- Tour`
Expected: PASS (3 tests in `Tour.test.tsx`, 1 in `Tour.empty.test.tsx`).

- [ ] **Step 6: Commit**

```bash
git add components/Tour.tsx components/Tour.test.tsx components/Tour.empty.test.tsx
git commit -m "Rewrite Tour as flat black/white full-viewport slide"
```

---

### Task 10: Rewrite `Contact.tsx`

**Files:**
- Modify: `components/Contact.tsx`
- Modify: `components/Contact.test.tsx`

**Interfaces:**
- Consumes: `siteContent.contact.{email,instagramUrl}`, `Reveal`. No longer has an inline magnetic-hover effect.

- [ ] **Step 1: Update the failing assertions in `components/Contact.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Contact } from './Contact';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Contact', () => {
  it('renders a mailto link with the configured email address', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: siteContent.contact.email })).toHaveAttribute(
      'href',
      `mailto:${siteContent.contact.email}`
    );
  });

  it('renders an Instagram link pointing at the configured url', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      siteContent.contact.instagramUrl
    );
  });

  it('renders the Contact label as a heading', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- Contact`
Expected: FAIL — current heading is `"[ 05 ] Contact"`, not `"Contact"`.

- [ ] **Step 3: Replace `components/Contact.tsx`**

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Contact() {
  const { email, instagramUrl } = siteContent.contact;

  return (
    <section
      id="contact"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-6">
        <Reveal>
          <h2 className="font-pixel text-base uppercase tracking-widest text-white/50">Contact</h2>
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-6">
          <a
            href={`mailto:${email}`}
            className="text-2xl font-light text-white underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-red-500 md:text-3xl"
          >
            {email}
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-red-500"
          >
            Instagram
          </a>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- Contact`
Expected: PASS (all 3 tests).

- [ ] **Step 5: Commit**

```bash
git add components/Contact.tsx components/Contact.test.tsx
git commit -m "Rewrite Contact as flat black/white full-viewport slide"
```

---

### Task 11: Remove `SideNav`, `BracketFrame`, `CrystalDivider`, `SloganSlab` and `useActiveSection`

**Files:**
- Delete: `components/SideNav.tsx`, `components/SideNav.test.tsx`
- Delete: `components/BracketFrame.tsx`, `components/BracketFrame.test.tsx`
- Delete: `components/CrystalDivider.tsx`, `components/CrystalDivider.test.tsx`
- Delete: `components/SloganSlab.tsx`, `components/SloganSlab.test.tsx`
- Delete: `lib/useActiveSection.ts`, `lib/useActiveSection.test.ts`

**Interfaces:**
- None — by this point (after Tasks 5–10), no remaining component imports any of these. This task is pure deletion + verification.

- [ ] **Step 1: Confirm nothing still imports these modules**

Run: `grep -rl "SideNav\|BracketFrame\|CrystalDivider\|SloganSlab\|useActiveSection" --include="*.tsx" --include="*.ts" components lib app`
Expected: only the files being deleted in this task appear (plus `app/page.tsx`, which is rewritten in Task 12 — if `app/page.tsx` still imports any of these, do Task 12 first, then return here).

- [ ] **Step 2: Delete the files**

```bash
git rm components/SideNav.tsx components/SideNav.test.tsx
git rm components/BracketFrame.tsx components/BracketFrame.test.tsx
git rm components/CrystalDivider.tsx components/CrystalDivider.test.tsx
git rm components/SloganSlab.tsx components/SloganSlab.test.tsx
git rm lib/useActiveSection.ts lib/useActiveSection.test.ts
```

- [ ] **Step 3: Run the full suite**

Run: `npm test`
Expected: PASS, no "Cannot find module" errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "Remove SideNav, BracketFrame, CrystalDivider, SloganSlab and useActiveSection"
```

---

### Task 12: Rewrite `app/page.tsx` to assemble the new tree

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/page.test.tsx`

**Interfaces:**
- Consumes: `IntroSequence` (unchanged), `Nav` (Task 4), `Hero`/`About`/`Music`/`Gallery`/`Tour`/`Contact` (Tasks 5–10).

- [ ] **Step 1: Update the failing assertions in `app/page.test.tsx`**

Replace the file with:

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import Home from './page';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Home page', () => {
  beforeEach(() => {
    sessionStorage.setItem('introPlayed', '1');
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders the intro sequence overlay on a first-ever visit', () => {
    sessionStorage.removeItem('introPlayed');
    render(<Home />);
    expect(screen.getByTestId('intro-sequence')).toBeInTheDocument();
  });

  it('renders all six sections in the expected scroll order', () => {
    render(<Home />);
    const ids = Array.from(document.querySelectorAll('section')).map((el) => el.id);
    expect(ids).toEqual(['hero', 'about', 'music', 'gallery', 'tour', 'contact']);
  });

  it('renders the fixed top navigation with the wordmark and section links', () => {
    render(<Home />);
    expect(screen.getByRole('button', { name: 'SWEEP J' })).toBeInTheDocument();
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(desktopNav).getByRole('button', { name: 'ABOUT' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- page.test`
Expected: FAIL — current `page.tsx` still renders `SideNav`/`SloganSlab`/`CrystalDivider`, doesn't render `Nav`.

- [ ] **Step 3: Replace `app/page.tsx`**

```tsx
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { Nav } from '@/components/Nav';
import { IntroSequence } from '@/components/IntroSequence';

export default function Home() {
  return (
    <>
      <IntroSequence />
      <Nav />
      <main>
        <Hero />
        <About />
        <Music />
        <Gallery />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 4: Run the test again to verify it passes**

Run: `npm test -- page.test`
Expected: PASS (all 3 tests).

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "Assemble new page tree: IntroSequence + Nav + six flat slide sections"
```

---

### Task 13: Full verification pass

**Files:** none (verification only)

- [ ] **Step 1: Grep for any leftover references to removed color tokens or removed components**

Run:
```bash
grep -rn "bg-obsidian\|bg-charcoal\|text-platinum\|text-ice\|text-ember\|bg-ember\|border-ember\|grain-overlay\|hero-grain\|animate-blob-drift\|animate-scroll-cue\|BracketFrame\|CrystalDivider\|SloganSlab\|SideNav\|ParticleField\|CometSweep\|useSupportsHover\|useActiveSection\|useParallax\|useScrambleReveal" --include="*.tsx" --include="*.ts" --include="*.css" app components lib data
```
Expected: no matches (empty output). If anything shows up, fix that file before continuing.

- [ ] **Step 2: Run the full test suite**

Run: `npm test`
Expected: PASS, all test files green.

- [ ] **Step 3: Run the TypeScript compiler**

Run: `npx tsc --noEmit`
Expected: no errors.

- [ ] **Step 4: Build the production bundle**

Run: `npm run build`
Expected: build succeeds with no errors (Next.js may warn about the external `basis33` `<link>` in `<head>` — that's expected and fine, it's the documented approach for third-party non-Google fonts).

- [ ] **Step 5: Manual smoke test in the browser**

Run: `npm run dev`, open `http://localhost:3000`, and check:
- Hero fills the viewport with the looping muted background video, correct meta-grid content, headline, PLAY SET button (opens the YouTube channel), three stat chips, footer line.
- Top nav is fixed and visible on every section while scrolling; on a narrow viewport the hamburger opens the fullscreen menu with staggered link entrance and each link scrolls to and closes on the right section.
- About/Music/Gallery/Tour/Contact each fill the viewport, flat black background, no leftover glow blobs/bracket corners/crystal dividers.
- Gallery lightbox still opens/closes/navigates correctly.
- First-visit still shows the `IntroSequence` boot screen (clear `sessionStorage` or use a private window) with the updated black/white/red colors.

- [ ] **Step 6: Commit (only if Step 5 surfaced fixes)**

If the manual smoke test required any code changes, stage and commit them with a message describing the specific fix. If nothing needed to change, skip this step — there is nothing to commit for verification alone.
