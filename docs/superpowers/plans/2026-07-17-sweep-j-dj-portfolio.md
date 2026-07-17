# Sweep J DJ Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a one-page Next.js portfolio site for DJ "Sweep J" with a Midnight Platinum luxury dark-minimal aesthetic, six scroll sections (Hero, About, Music, Gallery, Tour, Contact), and a side dot navigation — content-driven from a single data file so placeholders can be swapped for real content later.

**Architecture:** Next.js 15 App Router + TypeScript, single route (`app/page.tsx`) composed of independent presentational components under `components/`, all reading from one typed content object in `data/site-content.ts`. Two shared client hooks (`lib/useActiveSection.ts`, `lib/useReveal.ts`) provide scroll-spy navigation and fade/slide-in reveal behavior; a small pure function (`lib/parallax.ts`) drives the hero's subtle parallax. Styling is Tailwind CSS v4 with custom theme tokens for the Midnight Platinum palette, plus a single Inter font family (loaded via `next/font/google`) spanning both headline and body weights — consistent with the approved "Midnight Platinum" mockup, which paired one geometric sans across the whole page rather than a serif/sans combo. Reveal and parallax use plain `IntersectionObserver`/scroll-listener hooks rather than GSAP: the spec's "절제된 미니멀리즘" requirement is just a one-time fade+slide and a linear scroll offset, both trivially expressed without pulling in an animation library, keeping the bundle smaller and every animation unit-testable without a DOM layout engine. No backend, no forms, no database — fully static, deployable to Vercel as-is.

**Tech Stack:** Next.js ^15, React ^19, TypeScript ^5.6, Tailwind CSS ^4, Vitest ^2 + @testing-library/react ^16 for tests, vite-tsconfig-paths for `@/*` alias resolution in tests.

## Global Constraints

- DJ name renders exactly as `SWEEP J` (hero wordmark) / `Sweep J` (prose) — casing from the approved design spec.
- Language: English only, no i18n scaffolding.
- Palette (exact hex, from spec section 3): background `#0d0e10` (obsidian) → `#1e2124` (charcoal); accent `#9fb1bd` (platinum); text/ice `#e6edf0` (ice).
- No contact form and no backend/API routes — contact section is link-only (`mailto:` + Instagram).
- No unit tests beyond what's specified per task — this is a content-driven static site, not a testing-heavy application (per spec section 6 QA approach). Every task still follows TDD for the logic it introduces: the spec waives *heavy* test infrastructure (no e2e/CI pipeline), not correctness checks — each test below is a small, fast, colocated unit test that also gives subagents a concrete definition of done.
- Node.js >= 18.18 (Next.js 15 requirement).
- All placeholder content lives only in `data/site-content.ts` — no hardcoded copy in components.

---

### Task 1: Project Scaffold & Content Data Model

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next-env.d.ts`
- Create: `next.config.ts`
- Create: `postcss.config.mjs`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `data/site-content.ts`
- Test: `data/site-content.test.ts`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `siteContent: SiteContent` default export-free named export from `data/site-content.ts`, with shape:
  ```ts
  interface SiteContent {
    hero: { name: string; tagline: string; photoSrc: string };
    about: { bio: string; stats: { label: string; value: string }[] };
    music: { spotifyEmbedUrl: string; soundcloudUrl: string };
    gallery: { src: string; alt: string }[];
    tour: { date: string; city: string; venue: string; ticketUrl: string }[];
    contact: { email: string; instagramUrl: string };
  }
  ```
  This is the single source of content every later component task consumes.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "sweep-j-portfolio",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.6.0",
    "@testing-library/react": "^16.0.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.0",
    "@tailwindcss/postcss": "^4.0.0",
    "jsdom": "^25.0.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.6.0",
    "vite-tsconfig-paths": "^5.0.0",
    "vitest": "^2.1.0"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: installs without error, creates `package-lock.json` and `node_modules/`.

- [ ] **Step 3: Create TypeScript and build config files**

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`next-env.d.ts`:
```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />
```

`next.config.ts`:
```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
```

`postcss.config.mjs`:
```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: false,
  },
});
```

`vitest.setup.ts`:
```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 4: Create app shell and global styles**

`app/globals.css`:
```css
@import "tailwindcss";

@theme {
  --color-obsidian: #0d0e10;
  --color-charcoal: #1e2124;
  --color-platinum: #9fb1bd;
  --color-ice: #e6edf0;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
}

html {
  scroll-behavior: smooth;
}
```

`app/layout.tsx`:
```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Sweep J — Electronic / Selector',
  description: 'Official site of Sweep J. Music, tour dates, and booking.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-obsidian text-ice antialiased font-sans">{children}</body>
    </html>
  );
}
```

`app/page.tsx` (temporary placeholder — replaced in Task 11):
```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-light tracking-[0.2em] text-ice">SWEEP J</h1>
    </main>
  );
}
```

- [ ] **Step 5: Verify the toolchain builds**

Run: `npm run build`
Expected: build completes successfully, ending with a route summary that includes `/`.

- [ ] **Step 6: Write the failing content data test**

`data/site-content.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { siteContent } from './site-content';

describe('siteContent', () => {
  it('has a non-empty hero name and tagline', () => {
    expect(siteContent.hero.name.length).toBeGreaterThan(0);
    expect(siteContent.hero.tagline.length).toBeGreaterThan(0);
  });

  it('has a non-empty bio and at least one stat', () => {
    expect(siteContent.about.bio.length).toBeGreaterThan(0);
    expect(siteContent.about.stats.length).toBeGreaterThan(0);
  });

  it('has a spotify embed url and a soundcloud url', () => {
    expect(siteContent.music.spotifyEmbedUrl).toMatch(/^https:\/\//);
    expect(siteContent.music.soundcloudUrl).toMatch(/^https:\/\//);
  });

  it('has at least one gallery image with alt text', () => {
    expect(siteContent.gallery.length).toBeGreaterThan(0);
    for (const image of siteContent.gallery) {
      expect(image.alt.length).toBeGreaterThan(0);
    }
  });

  it('has tour dates sorted chronologically ascending', () => {
    const dates = siteContent.tour.map((t) => new Date(t.date).getTime());
    const sorted = [...dates].sort((a, b) => a - b);
    expect(dates).toEqual(sorted);
  });

  it('has a valid contact email and instagram url', () => {
    expect(siteContent.contact.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(siteContent.contact.instagramUrl).toMatch(/^https:\/\//);
  });
});
```

- [ ] **Step 7: Run the test to verify it fails**

Run: `npx vitest run data/site-content.test.ts`
Expected: FAIL — `Cannot find module './site-content'` (file doesn't exist yet).

- [ ] **Step 8: Implement the content data model**

`data/site-content.ts`:
```ts
export interface TourDate {
  date: string;
  city: string;
  venue: string;
  ticketUrl: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
}

export interface SiteContent {
  hero: {
    name: string;
    tagline: string;
    photoSrc: string;
  };
  about: {
    bio: string;
    stats: { label: string; value: string }[];
  };
  music: {
    spotifyEmbedUrl: string;
    soundcloudUrl: string;
  };
  gallery: GalleryImage[];
  tour: TourDate[];
  contact: {
    email: string;
    instagramUrl: string;
  };
}

export const siteContent: SiteContent = {
  hero: {
    name: 'SWEEP J',
    tagline: 'Electronic / Selector',
    photoSrc: '/assets/profile.jpg',
  },
  about: {
    bio: 'Sweep J is an electronic music selector known for weaving deep, driving grooves into sets built for late nights and dark rooms. Rooted in the underground, refined for the main stage.',
    stats: [
      { label: 'Years Active', value: '5+' },
      { label: 'Genre', value: 'Electronic' },
      { label: 'Based In', value: 'Seoul' },
    ],
  },
  music: {
    spotifyEmbedUrl: 'https://open.spotify.com/embed/artist/placeholder',
    soundcloudUrl: 'https://soundcloud.com/sweepj',
  },
  gallery: [
    { src: '/assets/gallery-1.jpg', alt: 'Sweep J performing live at a club show' },
    { src: '/assets/gallery-2.jpg', alt: 'Sweep J behind the decks during a set' },
    { src: '/assets/gallery-3.jpg', alt: 'Crowd shot from a Sweep J performance' },
    { src: '/assets/gallery-4.jpg', alt: 'Sweep J portrait in the booth' },
  ],
  tour: [
    { date: '2026-08-15', city: 'Seoul, KR', venue: 'Club Vent', ticketUrl: 'https://example.com/tickets/seoul' },
    { date: '2026-09-05', city: 'Busan, KR', venue: 'Neon Room', ticketUrl: 'https://example.com/tickets/busan' },
  ],
  contact: {
    email: 'sweepj.kr@gmail.com',
    instagramUrl: 'https://instagram.com/sweepj',
  },
};
```

- [ ] **Step 9: Run the test to verify it passes**

Run: `npx vitest run data/site-content.test.ts`
Expected: PASS — 6 tests passed.

- [ ] **Step 10: Add `.vercel` to `.gitignore`**

Append to `.gitignore`:
```
.vercel
```

- [ ] **Step 11: Commit**

```bash
git add package.json package-lock.json tsconfig.json next-env.d.ts next.config.ts postcss.config.mjs vitest.config.ts vitest.setup.ts app/globals.css app/layout.tsx app/page.tsx data/site-content.ts data/site-content.test.ts .gitignore
git commit -m "Scaffold Next.js + Tailwind + Vitest toolchain and content data model"
```

---

### Task 2: `useActiveSection` Scroll-Spy Hook

**Files:**
- Create: `lib/useActiveSection.ts`
- Test: `lib/useActiveSection.test.ts`

**Interfaces:**
- Consumes: nothing from earlier tasks (uses `document.getElementById` and `IntersectionObserver` directly).
- Produces: `useActiveSection(sectionIds: string[]): string` — returns the id of the section currently most visible in the viewport. Consumed by Task 4 (`SideNav`).

- [ ] **Step 1: Write the failing tests**

`lib/useActiveSection.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useActiveSection } from './useActiveSection';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  // @ts-expect-error test override of global
  global.IntersectionObserver = MockIntersectionObserver;
  document.body.innerHTML = `
    <div id="hero"></div>
    <div id="about"></div>
  `;
});

describe('useActiveSection', () => {
  it('defaults to the first section id before any intersection fires', () => {
    const { result } = renderHook(() => useActiveSection(['hero', 'about']));
    expect(result.current).toBe('hero');
  });

  it('updates to the section reported as most visible by the observer', () => {
    const { result } = renderHook(() => useActiveSection(['hero', 'about']));
    const observer = MockIntersectionObserver.instances[0];

    act(() => {
      observer.callback(
        [
          {
            target: document.getElementById('about'),
            isIntersecting: true,
            intersectionRatio: 0.8,
          } as IntersectionObserverEntry,
        ],
        observer as unknown as IntersectionObserver
      );
    });

    expect(result.current).toBe('about');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/useActiveSection.test.ts`
Expected: FAIL — `Cannot find module './useActiveSection'`.

- [ ] **Step 3: Implement the hook**

`lib/useActiveSection.ts`:
```ts
'use client';

import { useEffect, useState } from 'react';

export function useActiveSection(sectionIds: string[]): string {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? '');

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sectionIds]);

  return activeId;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/useActiveSection.test.ts`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Commit**

```bash
git add lib/useActiveSection.ts lib/useActiveSection.test.ts
git commit -m "Add useActiveSection scroll-spy hook"
```

---

### Task 3: `useReveal` Scroll-In Reveal Hook

**Files:**
- Create: `lib/useReveal.ts`
- Test: `lib/useReveal.test.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `useReveal<T extends HTMLElement>(): { ref: React.RefObject<T | null>; isVisible: boolean }`. `ref` is attached to the section's animated wrapper; `isVisible` flips to `true` once and stays `true`. Consumed by Tasks 5–10 (Hero, About, Music, Gallery, Tour, Contact).

- [ ] **Step 1: Write the failing tests**

`lib/useReveal.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { useReveal } from './useReveal';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

function TestComponent() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  return <div ref={ref} data-testid="target" data-visible={isVisible} />;
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  // @ts-expect-error test override of global
  global.IntersectionObserver = MockIntersectionObserver;
});

describe('useReveal', () => {
  it('starts not visible', () => {
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-visible', 'false');
  });

  it('becomes visible once the observed element intersects', () => {
    render(<TestComponent />);
    const observer = MockIntersectionObserver.instances[0];

    act(() => {
      observer.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
    });

    expect(screen.getByTestId('target')).toHaveAttribute('data-visible', 'true');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run lib/useReveal.test.tsx`
Expected: FAIL — `Cannot find module './useReveal'`.

- [ ] **Step 3: Implement the hook**

`lib/useReveal.ts`:
```ts
'use client';

import { useEffect, useRef, useState } from 'react';

export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run lib/useReveal.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Commit**

```bash
git add lib/useReveal.ts lib/useReveal.test.tsx
git commit -m "Add useReveal scroll-in fade/slide reveal hook"
```

---

### Task 4: `SideNav` Component

**Files:**
- Create: `components/SideNav.tsx`
- Test: `components/SideNav.test.tsx`

**Interfaces:**
- Consumes: `useActiveSection(sectionIds: string[]): string` from `lib/useActiveSection.ts` (Task 2).
- Produces: `SideNav(): JSX.Element` named export from `components/SideNav.tsx`. Renders a fixed `<nav aria-label="Section navigation">` with one button per section, ids `hero`, `about`, `music`, `gallery`, `tour`, `contact`. Consumed by Task 11 (page assembly).

- [ ] **Step 1: Write the failing tests**

`components/SideNav.test.tsx`:
```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SideNav } from './SideNav';

vi.mock('@/lib/useActiveSection', () => ({
  useActiveSection: () => 'music',
}));

beforeEach(() => {
  document.body.innerHTML = `
    <div id="hero"></div>
    <div id="about"></div>
    <div id="music"></div>
    <div id="gallery"></div>
    <div id="tour"></div>
    <div id="contact"></div>
  `;
  Element.prototype.scrollIntoView = vi.fn();
});

describe('SideNav', () => {
  it('renders one dot per section', () => {
    render(<SideNav />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
  });

  it('marks the active section dot with aria-current', () => {
    render(<SideNav />);
    expect(screen.getByLabelText('Go to Music')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByLabelText('Go to About')).not.toHaveAttribute('aria-current');
  });

  it('scrolls the target section into view when a dot is clicked', () => {
    render(<SideNav />);
    fireEvent.click(screen.getByLabelText('Go to Gallery'));
    expect(document.getElementById('gallery')!.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/SideNav.test.tsx`
Expected: FAIL — `Cannot find module './SideNav'`.

- [ ] **Step 3: Implement the component**

`components/SideNav.tsx`:
```tsx
'use client';

import { useActiveSection } from '@/lib/useActiveSection';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'music', label: 'Music' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'tour', label: 'Tour' },
  { id: 'contact', label: 'Contact' },
];

export function SideNav() {
  const activeId = useActiveSection(SECTIONS.map((s) => s.id));

  function handleClick(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-4 md:flex"
    >
      {SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          aria-label={`Go to ${section.label}`}
          aria-current={activeId === section.id ? 'true' : undefined}
          onClick={() => handleClick(section.id)}
          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
            activeId === section.id ? 'bg-ice' : 'bg-platinum/40'
          }`}
        />
      ))}
    </nav>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/SideNav.test.tsx`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/SideNav.tsx components/SideNav.test.tsx
git commit -m "Add SideNav dot navigation component"
```

---

### Task 5: `Hero` Component (with parallax)

**Files:**
- Create: `lib/parallax.ts`
- Create: `lib/useParallax.ts`
- Create: `components/Hero.tsx`
- Test: `lib/parallax.test.ts`
- Test: `components/Hero.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` from `lib/useReveal.ts` (Task 3); `siteContent.hero` from `data/site-content.ts` (Task 1).
- Produces: `computeParallaxOffset(scrollY: number, factor: number): number` and `useParallax(factor?: number): number` from `lib/`; `Hero(): JSX.Element` named export from `components/Hero.tsx`, rendering `<section id="hero">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing parallax test**

`lib/parallax.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { computeParallaxOffset } from './parallax';

describe('computeParallaxOffset', () => {
  it('scales scroll position by the given factor', () => {
    expect(computeParallaxOffset(100, 0.3)).toBeCloseTo(30);
    expect(computeParallaxOffset(0, 0.3)).toBe(0);
  });

  it('returns 0 when factor is 0 regardless of scroll position', () => {
    expect(computeParallaxOffset(500, 0)).toBe(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run lib/parallax.test.ts`
Expected: FAIL — `Cannot find module './parallax'`.

- [ ] **Step 3: Implement the pure function and hook**

`lib/parallax.ts`:
```ts
export function computeParallaxOffset(scrollY: number, factor: number): number {
  return scrollY * factor;
}
```

`lib/useParallax.ts`:
```ts
'use client';

import { useEffect, useState } from 'react';
import { computeParallaxOffset } from './parallax';

export function useParallax(factor: number = 0.3): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    function handleScroll() {
      setOffset(computeParallaxOffset(window.scrollY, factor));
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [factor]);

  return offset;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run lib/parallax.test.ts`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Write the failing Hero component tests**

`components/Hero.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/lib/useParallax', () => ({
  useParallax: () => 0,
}));

describe('Hero', () => {
  it('renders the DJ name and tagline from site content', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { name: 'SWEEP J' })).toBeInTheDocument();
    expect(screen.getByText('Electronic / Selector')).toBeInTheDocument();
  });

  it('renders the hero section with id="hero" for anchor navigation', () => {
    render(<Hero />);
    expect(document.getElementById('hero')).toBeInTheDocument();
  });
});
```

- [ ] **Step 6: Run tests to verify they fail**

Run: `npx vitest run components/Hero.test.tsx`
Expected: FAIL — `Cannot find module './Hero'`.

- [ ] **Step 7: Implement the component**

`components/Hero.tsx`:
```tsx
'use client';

import Image from 'next/image';
import { useReveal } from '@/lib/useReveal';
import { useParallax } from '@/lib/useParallax';
import { siteContent } from '@/data/site-content';

export function Hero() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const offset = useParallax(0.15);

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-obsidian">
      <div className="absolute inset-0" style={{ transform: `translateY(${offset}px)` }}>
        <Image
          src={siteContent.hero.photoSrc}
          alt={`${siteContent.hero.name} portrait`}
          fill
          priority
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
      </div>
      <div
        ref={ref}
        className={`relative z-10 flex h-full flex-col items-start justify-end gap-3 px-8 pb-24 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h1 className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl">
          {siteContent.hero.name}
        </h1>
        <p className="text-sm uppercase tracking-[0.3em] text-platinum">
          {siteContent.hero.tagline}
        </p>
      </div>
    </section>
  );
}
```

- [ ] **Step 8: Run tests to verify they pass**

Run: `npx vitest run components/Hero.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 9: Commit**

```bash
git add lib/parallax.ts lib/parallax.test.ts lib/useParallax.ts components/Hero.tsx components/Hero.test.tsx
git commit -m "Add Hero section with parallax background and reveal animation"
```

---

### Task 6: `About` Component

**Files:**
- Create: `components/About.tsx`
- Test: `components/About.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` (Task 3); `siteContent.about` (Task 1).
- Produces: `About(): JSX.Element` named export, `<section id="about">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

`components/About.test.tsx`:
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
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/About.test.tsx`
Expected: FAIL — `Cannot find module './About'`.

- [ ] **Step 3: Implement the component**

`components/About.tsx`:
```tsx
'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function About() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();

  return (
    <section id="about" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto flex max-w-3xl flex-col gap-10 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <p className="text-lg leading-relaxed text-ice/90 md:text-xl">{siteContent.about.bio}</p>
        <dl className="grid grid-cols-3 gap-6 border-t border-platinum/20 pt-8">
          {siteContent.about.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <dt className="text-xs uppercase tracking-[0.2em] text-platinum">{stat.label}</dt>
              <dd className="text-2xl font-light text-ice">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/About.test.tsx`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx
git commit -m "Add About section with bio and stats"
```

---

### Task 7: `Music` Component

**Files:**
- Create: `components/Music.tsx`
- Test: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` (Task 3); `siteContent.music` (Task 1).
- Produces: `Music(): JSX.Element` named export, `<section id="music">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

`components/Music.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Music } from './Music';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Music', () => {
  it('renders a Spotify iframe pointing at the configured embed url', () => {
    render(<Music />);
    const iframe = screen.getByTitle('Spotify player') as HTMLIFrameElement;
    expect(iframe.src).toContain('/embed/artist/placeholder');
  });

  it('renders an Open on Spotify fallback link derived from the embed url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Open on Spotify' })).toHaveAttribute(
      'href',
      'https://open.spotify.com/artist/placeholder'
    );
  });

  it('renders a SoundCloud link pointing at the configured url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Listen on SoundCloud' })).toHaveAttribute(
      'href',
      'https://soundcloud.com/sweepj'
    );
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/Music.test.tsx`
Expected: FAIL — `Cannot find module './Music'`.

- [ ] **Step 3: Implement the component**

`components/Music.tsx`:
```tsx
'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function Music() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const { spotifyEmbedUrl, soundcloudUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');

  return (
    <section id="music" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto flex max-w-3xl flex-col gap-8 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">Music</h2>
        <iframe
          title="Spotify player"
          src={spotifyEmbedUrl}
          width="100%"
          height="352"
          style={{ borderRadius: 12, border: 0 }}
          loading="lazy"
        />
        <div className="flex flex-wrap gap-4">
          <a
            href={spotifyOpenUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
          >
            Open on Spotify
          </a>
          <a
            href={soundcloudUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
          >
            Listen on SoundCloud
          </a>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/Music.test.tsx`
Expected: PASS — 3 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Add Music section with Spotify embed and SoundCloud fallback link"
```

---

### Task 8: `Gallery` Component (with lightbox)

**Files:**
- Create: `components/Gallery.tsx`
- Test: `components/Gallery.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` (Task 3); `siteContent.gallery` (Task 1).
- Produces: `Gallery(): JSX.Element` named export, `<section id="gallery">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

`components/Gallery.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Gallery } from './Gallery';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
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
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/Gallery.test.tsx`
Expected: FAIL — `Cannot find module './Gallery'`.

- [ ] **Step 3: Implement the component**

`components/Gallery.tsx`:
```tsx
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function Gallery() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const images = siteContent.gallery;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  return (
    <section id="gallery" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-5xl transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">Gallery</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`View image: ${image.alt}`}
              onClick={() => setSelectedIndex(index)}
              className="relative aspect-square overflow-hidden bg-charcoal"
            >
              <Image src={image.src} alt={image.alt} fill className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {selectedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 p-8"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            aria-label="Close image"
            onClick={() => setSelectedIndex(null)}
            className="absolute right-8 top-8 text-ice"
          >
            Close
          </button>
          <div className="relative h-[80vh] w-full max-w-3xl">
            <Image src={selectedImage.src} alt={selectedImage.alt} fill className="object-contain" />
          </div>
        </div>
      )}
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/Gallery.test.tsx`
Expected: PASS — 4 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/Gallery.tsx components/Gallery.test.tsx
git commit -m "Add Gallery section with click-to-expand lightbox"
```

---

### Task 9: `Tour` Component (with empty state)

**Files:**
- Create: `components/Tour.tsx`
- Test: `components/Tour.test.tsx`
- Test: `components/Tour.empty.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` (Task 3); `siteContent.tour` (Task 1).
- Produces: `Tour(): JSX.Element` named export, `<section id="tour">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing happy-path test**

`components/Tour.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Tour } from './Tour';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Tour', () => {
  it('renders one ticket link per tour date with venue, city and correct href', () => {
    render(<Tour />);
    const rows = screen.getAllByRole('link', { name: 'Tickets' });
    expect(rows).toHaveLength(siteContent.tour.length);

    const first = siteContent.tour[0];
    expect(screen.getByText(`${first.venue} — ${first.city}`)).toBeInTheDocument();
    expect(rows[0]).toHaveAttribute('href', first.ticketUrl);
  });
});
```

- [ ] **Step 2: Write the failing empty-state test**

`components/Tour.empty.test.tsx`:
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
    expect(screen.getByText('No upcoming dates — check back soon.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Tickets' })).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run: `npx vitest run components/Tour.test.tsx components/Tour.empty.test.tsx`
Expected: FAIL — `Cannot find module './Tour'`.

- [ ] **Step 4: Implement the component**

`components/Tour.tsx`:
```tsx
'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

function formatTourDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function Tour() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const dates = siteContent.tour;

  return (
    <section id="tour" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto max-w-3xl transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">Tour</h2>
        {dates.length === 0 ? (
          <p className="text-ice/70">No upcoming dates — check back soon.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-platinum/20">
            {dates.map((date) => (
              <li
                key={`${date.date}-${date.venue}`}
                className="flex items-center justify-between gap-4 py-6"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-[0.2em] text-platinum">
                    {formatTourDate(date.date)}
                  </span>
                  <span className="text-lg text-ice">
                    {date.venue} — {date.city}
                  </span>
                </div>
                <a
                  href={date.ticketUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 border border-platinum/40 px-5 py-2 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
                >
                  Tickets
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx vitest run components/Tour.test.tsx components/Tour.empty.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 6: Commit**

```bash
git add components/Tour.tsx components/Tour.test.tsx components/Tour.empty.test.tsx
git commit -m "Add Tour section with ticket links and empty state"
```

---

### Task 10: `Contact` Component

**Files:**
- Create: `components/Contact.tsx`
- Test: `components/Contact.test.tsx`

**Interfaces:**
- Consumes: `useReveal<T>()` (Task 3); `siteContent.contact` (Task 1).
- Produces: `Contact(): JSX.Element` named export, `<section id="contact">`. Consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

`components/Contact.test.tsx`:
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
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/Contact.test.tsx`
Expected: FAIL — `Cannot find module './Contact'`.

- [ ] **Step 3: Implement the component**

`components/Contact.tsx`:
```tsx
'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function Contact() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const { email, instagramUrl } = siteContent.contact;

  return (
    <section id="contact" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto flex max-w-3xl flex-col items-start gap-6 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">Contact</h2>
        <a
          href={`mailto:${email}`}
          className="text-2xl font-light text-ice underline decoration-platinum/40 underline-offset-8 transition-colors duration-300 hover:decoration-ice md:text-3xl"
        >
          {email}
        </a>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs uppercase tracking-[0.2em] text-platinum transition-colors duration-300 hover:text-ice"
        >
          Instagram
        </a>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/Contact.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Commit**

```bash
git add components/Contact.tsx components/Contact.test.tsx
git commit -m "Add Contact section with mailto and Instagram links"
```

---

### Task 11: Page Assembly

**Files:**
- Modify: `app/page.tsx`
- Test: `app/page.test.tsx`

**Interfaces:**
- Consumes: `SideNav` (Task 4), `Hero` (Task 5), `About` (Task 6), `Music` (Task 7), `Gallery` (Task 8), `Tour` (Task 9), `Contact` (Task 10) — all named exports.
- Produces: default export `Home(): JSX.Element` from `app/page.tsx`, the assembled one-page site.

- [ ] **Step 1: Write the failing integration test**

`app/page.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import Home from './page';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/lib/useParallax', () => ({
  useParallax: () => 0,
}));

vi.mock('@/lib/useActiveSection', () => ({
  useActiveSection: () => 'hero',
}));

describe('Home page', () => {
  it('renders all six sections in the expected scroll order', () => {
    render(<Home />);
    const ids = Array.from(document.querySelectorAll('section')).map((el) => el.id);
    expect(ids).toEqual(['hero', 'about', 'music', 'gallery', 'tour', 'contact']);
  });

  it('renders the side navigation alongside the sections', () => {
    render(<Home />);
    expect(document.querySelector('nav[aria-label="Section navigation"]')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run app/page.test.tsx`
Expected: FAIL — section ids from the current placeholder `app/page.tsx` don't match (no `<section>` elements exist yet).

- [ ] **Step 3: Replace the placeholder page with the full assembly**

`app/page.tsx`:
```tsx
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';

export default function Home() {
  return (
    <>
      <SideNav />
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

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run app/page.test.tsx`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Run the full test suite**

Run: `npm test`
Expected: all test files pass (Tasks 1–11 combined).

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "Assemble full one-page site from Hero through Contact"
```

---

### Task 12: Accessibility & Responsive Polish, Deployment Docs

**Files:**
- Create: `public/assets/.gitkeep`
- Create: `README.md`

**Interfaces:**
- Consumes: nothing new — this task verifies and documents the site built in Tasks 1–11.
- Produces: `README.md` documentation; no new runtime code.

- [ ] **Step 1: Create the assets directory placeholder**

`public/assets/.gitkeep`: (empty file — reserves the directory in git until real images are added)

- [ ] **Step 2: Write the README**

`README.md`:
```markdown
# Sweep J — DJ Portfolio

Personal brand site for Sweep J, built with Next.js, TypeScript, and Tailwind CSS.

## Development

npm install
npm run dev

## Testing

npm test

## Replacing placeholder content

All copy, links, and data live in `data/site-content.ts`. Edit that file to update
the bio, Spotify/SoundCloud links, tour dates, gallery captions, and contact info.

## Adding real images

Add these files to `public/assets/`:
- `profile.jpg` — hero background photo
- `gallery-1.jpg` through `gallery-4.jpg` — gallery grid photos (or update the
  `gallery` array in `data/site-content.ts` to match your file names)

Until real files are added, these image slots will show as broken-image
placeholders in the browser — this is expected during the placeholder-first
build phase and does not affect `npm run build` or `npm test`.

## Deployment

1. Push this repository to GitHub.
2. Import the repository at https://vercel.com/new.
3. Vercel auto-detects Next.js — no configuration needed. Click Deploy.
4. Optionally connect a custom domain from the Vercel project's Domains settings.
```

- [ ] **Step 3: Run the full verification suite**

Run: `npm run build && npm test`
Expected: build completes successfully and all tests pass.

- [ ] **Step 4: Manual responsive and Lighthouse pass**

Run: `npm run start` (serves the production build), then in Chrome:
1. Open `http://localhost:3000` with DevTools device toolbar and check the mobile (375px), tablet (768px), and desktop (1440px) breakpoints — confirm the side dot nav is hidden below `md` (per `components/SideNav.tsx`'s `hidden md:flex`) and no section overflows horizontally.
2. Open DevTools → Lighthouse → run an Accessibility + Performance audit in mobile mode.
3. Note any Accessibility score below 90 and fix the flagged issue (commonly missing `alt` text or color contrast) before shipping; this is a manual gate, not part of `npm test`.

This step has no automated pass/fail — record the Lighthouse scores in the PR description or commit message when done.

- [ ] **Step 5: Commit**

```bash
git add public/assets/.gitkeep README.md
git commit -m "Add asset placeholder directory and project README"
```

---
