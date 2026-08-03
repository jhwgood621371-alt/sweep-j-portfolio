# Particle Network Background Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a canvas-based, mouse-reactive particle-network background to the five flat-black sections (`About`, `Music`, `Gallery`, `Tour`, `Contact`) that currently have nothing behind their text.

**Architecture:** One new self-contained component, `components/ParticleNetwork.tsx`, renders an absolutely-positioned `<canvas>` that draws drifting dots connected by faint lines when nearby, reacts to cursor proximity, pauses via `IntersectionObserver` when scrolled out of view, and collapses to a single static frame under `prefers-reduced-motion`. It is dropped into each of the five sections as the first child, with the section given `relative` and its content wrapper given `relative z-10` so text stays on top — mirroring the existing `Hero.tsx` video-background pattern.

**Tech Stack:** React 19 / Next.js 15 (client component), Canvas 2D API, existing `usePrefersReducedMotion` hook, Vitest + Testing Library.

## Global Constraints

- Particle and line color stays white/grey only — `rgba(230, 237, 240, <opacity>)` — no red accent color (spec decision: color).
- Connecting-line opacity is capped low (~0.15 max) so lines read as texture, not a competing graphic (spec: visual style).
- Canvas is `pointer-events-none` and `aria-hidden="true"` in every instance — it is decorative and must never intercept clicks or be exposed to assistive tech.
- Under `usePrefersReducedMotion() === true`: no `requestAnimationFrame` loop, no resize/mousemove/mouseleave listeners, no `IntersectionObserver` — draw exactly one static frame and stop (spec: reduced motion).
- `components/ParticleNetwork.tsx` must call `canvas.getContext('2d')` and return early from the effect if it is `null`, *before* creating any `IntersectionObserver` or event listeners. `vitest.setup.ts` globally stubs `HTMLCanvasElement.prototype.getContext` to always return `null`, and none of the five sections' test files mock `IntersectionObserver` (they only mock `@/lib/useReveal`) — without this early return, rendering any of the five sections in tests throws `IntersectionObserver is not defined`.
- Scope is exactly these 5 files: `About.tsx`, `Music.tsx`, `Gallery.tsx`, `Tour.tsx`, `Contact.tsx`. `Hero.tsx` is untouched.

---

### Task 1: Create the `ParticleNetwork` component

**Files:**
- Create: `components/ParticleNetwork.tsx`
- Test: `components/ParticleNetwork.test.tsx`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` from `@/lib/usePrefersReducedMotion` (existing, returns `boolean`).
- Produces: `export function ParticleNetwork(): JSX.Element` — no props. Later tasks import this as `import { ParticleNetwork } from './ParticleNetwork';` and render `<ParticleNetwork />`. Renders a `<canvas data-testid="particle-network" aria-hidden="true" className="absolute inset-0">`.

- [ ] **Step 1: Write the failing test**

Create `components/ParticleNetwork.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleNetwork } from './ParticleNetwork';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('ParticleNetwork', () => {
  it('renders a decorative canvas element', () => {
    render(<ParticleNetwork />);
    const canvas = screen.getByTestId('particle-network');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/ParticleNetwork.test.tsx`
Expected: FAIL — `Failed to resolve import "./ParticleNetwork"` (file doesn't exist yet).

- [ ] **Step 3: Write the component**

Create `components/ParticleNetwork.tsx`:

```tsx
'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const PARTICLE_COUNT = 60;
const CONNECT_DISTANCE = 120;
const MAX_LINE_OPACITY = 0.15;
const MOUSE_RADIUS = 90;
const MOUSE_FORCE = 0.02;
const MAX_SPEED = 0.6;
const SPRING_FACTOR = 0.03;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  opacity: number;
}

function createParticles(width: number, height: number): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, () => {
    const baseVx = (Math.random() - 0.5) * 0.15;
    const baseVy = (Math.random() - 0.5) * 0.15;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: baseVx,
      vy: baseVy,
      baseVx,
      baseVy,
      radius: Math.random() * 0.8 + 0.6,
      opacity: Math.random() * 0.4 + 0.15,
    };
  });
}

export function ParticleNetwork() {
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
    const mouse = { x: -1000, y: -1000 };

    function drawFrame() {
      ctx!.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < CONNECT_DISTANCE) {
            const lineOpacity = (1 - distance / CONNECT_DISTANCE) * MAX_LINE_OPACITY;
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(230, 237, 240, ${lineOpacity})`;
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
        }
      }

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

    let isInView = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    let frameId: number;
    function tick() {
      if (isInView) {
        for (const particle of particles) {
          particle.vx += (particle.baseVx - particle.vx) * SPRING_FACTOR;
          particle.vy += (particle.baseVy - particle.vy) * SPRING_FACTOR;

          const dx = particle.x - mouse.x;
          const dy = particle.y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < MOUSE_RADIUS && distance > 0.01) {
            const force = (1 - distance / MOUSE_RADIUS) * MOUSE_FORCE;
            particle.vx += (dx / distance) * force;
            particle.vy += (dy / distance) * force;
          }

          const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
          if (speed > MAX_SPEED) {
            particle.vx = (particle.vx / speed) * MAX_SPEED;
            particle.vy = (particle.vy / speed) * MAX_SPEED;
          }

          particle.x += particle.vx;
          particle.y += particle.vy;

          if (particle.x < 0 || particle.x > width) {
            particle.vx *= -1;
            particle.baseVx *= -1;
          }
          if (particle.y < 0 || particle.y > height) {
            particle.vy *= -1;
            particle.baseVy *= -1;
          }
        }
        drawFrame();
      }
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

    function handleMouseMove(event: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }
    function handleMouseLeave() {
      mouse.x = -1000;
      mouse.y = -1000;
    }
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="particle-network"
      className="absolute inset-0"
    />
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/ParticleNetwork.test.tsx`
Expected: PASS (1 test). The effect's `if (!ctx) return;` fires immediately because `vitest.setup.ts` stubs `getContext` to return `null`, so no `IntersectionObserver` or listeners are ever created in this test.

- [ ] **Step 5: Add and run the reduced-motion variant test**

Append to `components/ParticleNetwork.test.tsx` (change the top-level mock to a `vi.mock` with a mutable return, or add a second `describe` block with its own mock). Since `vi.mock` factories can't be conditionally toggled per-test in the same file easily, write it as a second file instead:

Create `components/ParticleNetwork.reduced-motion.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleNetwork } from './ParticleNetwork';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

describe('ParticleNetwork with reduced motion', () => {
  it('renders the canvas without throwing when motion is reduced', () => {
    render(<ParticleNetwork />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
});
```

Run: `npx vitest run components/ParticleNetwork.test.tsx components/ParticleNetwork.reduced-motion.test.tsx`
Expected: PASS (2 test files, 2 tests total).

- [ ] **Step 6: Commit**

```bash
git add components/ParticleNetwork.tsx components/ParticleNetwork.test.tsx components/ParticleNetwork.reduced-motion.test.tsx
git commit -m "Add ParticleNetwork canvas background component"
```

---

### Task 2: Integrate into `About`

**Files:**
- Modify: `components/About.tsx`
- Modify: `components/About.test.tsx`

**Interfaces:**
- Consumes: `ParticleNetwork` from `./ParticleNetwork` (Task 1).

- [ ] **Step 1: Write the failing test**

In `components/About.test.tsx`, add inside the `describe('About', ...)` block (after the existing tests):

```tsx
  it('renders the particle network background', () => {
    render(<About />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/About.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="particle-network"]`.

- [ ] **Step 3: Integrate the component**

In `components/About.tsx`, add the import below the existing `Reveal` import:

```tsx
import { ParticleNetwork } from './ParticleNetwork';
```

Change the `<section>` opening tag from:

```tsx
    <section
      id="about"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
```

to:

```tsx
    <section
      id="about"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col gap-10">
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/About.test.tsx`
Expected: PASS (all tests, including the new one).

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx
git commit -m "Add particle network background to About section"
```

---

### Task 3: Integrate into `Music`

**Files:**
- Modify: `components/Music.tsx`
- Modify: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `ParticleNetwork` from `./ParticleNetwork` (Task 1).

- [ ] **Step 1: Write the failing test**

In `components/Music.test.tsx`, add inside the `describe('Music', ...)` block:

```tsx
  it('renders the particle network background', () => {
    render(<Music />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/Music.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="particle-network"]`.

- [ ] **Step 3: Integrate the component**

In `components/Music.tsx`, add the import below the existing `Reveal` import:

```tsx
import { ParticleNetwork } from './ParticleNetwork';
```

Change the `<section>` opening tag from:

```tsx
    <section
      id="music"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
```

to:

```tsx
    <section
      id="music"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-8">
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/Music.test.tsx`
Expected: PASS (all tests, including the new one).

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Add particle network background to Music section"
```

---

### Task 4: Integrate into `Gallery`

**Files:**
- Modify: `components/Gallery.tsx`
- Modify: `components/Gallery.test.tsx`

**Interfaces:**
- Consumes: `ParticleNetwork` from `./ParticleNetwork` (Task 1).

- [ ] **Step 1: Write the failing test**

In `components/Gallery.test.tsx`, add inside the `describe('Gallery', ...)` block:

```tsx
  it('renders the particle network background', () => {
    render(<Gallery />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/Gallery.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="particle-network"]`.

- [ ] **Step 3: Integrate the component**

In `components/Gallery.tsx`, add the import below the existing `Reveal` import:

```tsx
import { ParticleNetwork } from './ParticleNetwork';
```

Change the `<section>` opening tag from:

```tsx
    <section
      id="gallery"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-5xl">
```

to:

```tsx
    <section
      id="gallery"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto w-full max-w-5xl">
```

Leave the rest of `Gallery.tsx` (grid, `AnimatePresence` lightbox) untouched — the lightbox is a separate `fixed inset-0 z-50` layer that already stacks above everything.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/Gallery.test.tsx`
Expected: PASS (all tests, including the new one).

- [ ] **Step 5: Commit**

```bash
git add components/Gallery.tsx components/Gallery.test.tsx
git commit -m "Add particle network background to Gallery section"
```

---

### Task 5: Integrate into `Tour`

**Files:**
- Modify: `components/Tour.tsx`
- Modify: `components/Tour.test.tsx`
- Modify: `components/Tour.empty.test.tsx`

**Interfaces:**
- Consumes: `ParticleNetwork` from `./ParticleNetwork` (Task 1).

- [ ] **Step 1: Write the failing tests**

In `components/Tour.test.tsx`, add inside the `describe('Tour with upcoming dates', ...)` block:

```tsx
  it('renders the particle network background', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

In `components/Tour.empty.test.tsx`, add inside the `describe('Tour with no upcoming dates', ...)` block:

```tsx
  it('renders the particle network background', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

(Match whichever import style — direct `import { Tour } from './Tour'` at the top vs. dynamic `await import('./Tour')` inside the test — the surrounding tests in each file already use; both files currently use the dynamic-import-inside-the-test style for `Tour`, shown above.)

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx vitest run components/Tour.test.tsx components/Tour.empty.test.tsx`
Expected: FAIL — both new tests report `Unable to find an element by: [data-testid="particle-network"]`.

- [ ] **Step 3: Integrate the component**

In `components/Tour.tsx`, add the import below the existing `Reveal` import:

```tsx
import { ParticleNetwork } from './ParticleNetwork';
```

Change the `<section>` opening tag from:

```tsx
    <section
      id="tour"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-3xl">
```

to:

```tsx
    <section
      id="tour"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto w-full max-w-3xl">
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run components/Tour.test.tsx components/Tour.empty.test.tsx`
Expected: PASS (all tests in both files, including the two new ones).

- [ ] **Step 5: Commit**

```bash
git add components/Tour.tsx components/Tour.test.tsx components/Tour.empty.test.tsx
git commit -m "Add particle network background to Tour section"
```

---

### Task 6: Integrate into `Contact`

**Files:**
- Modify: `components/Contact.tsx`
- Modify: `components/Contact.test.tsx`

**Interfaces:**
- Consumes: `ParticleNetwork` from `./ParticleNetwork` (Task 1).

- [ ] **Step 1: Write the failing test**

In `components/Contact.test.tsx`, add inside the `describe('Contact', ...)` block:

```tsx
  it('renders the particle network background', () => {
    render(<Contact />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run components/Contact.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="particle-network"]`.

- [ ] **Step 3: Integrate the component**

In `components/Contact.tsx`, add the import below the existing `Reveal` import:

```tsx
import { ParticleNetwork } from './ParticleNetwork';
```

Change the `<section>` opening tag from:

```tsx
    <section
      id="contact"
      className="flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-6">
```

to:

```tsx
    <section
      id="contact"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-start gap-6">
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run components/Contact.test.tsx`
Expected: PASS (all tests, including the new one).

- [ ] **Step 5: Commit**

```bash
git add components/Contact.tsx components/Contact.test.tsx
git commit -m "Add particle network background to Contact section"
```

---

### Task 7: Full verification and CLAUDE.md update

**Files:**
- Modify: `CLAUDE.md`

**Interfaces:**
- Consumes: nothing new — this task only verifies the whole suite and updates documentation.

- [ ] **Step 1: Run the full test suite**

Run: `npm test`
Expected: all test files pass (17 pre-existing + `ParticleNetwork.test.tsx` + `ParticleNetwork.reduced-motion.test.tsx` = 19 files), no failures.

- [ ] **Step 2: Typecheck**

Run: `npx tsc --noEmit`
Expected: `No errors found`.

- [ ] **Step 3: Production build**

Run: `npm run build`
Expected: `Compiled successfully`, static generation completes for `/` and `/_not-found` as before.

- [ ] **Step 4: Update `CLAUDE.md`'s Design system section**

In `CLAUDE.md`, find this paragraph in the "Design system" section:

```
There is no decorative-effects layer (no particles, comet sweep, glow blobs,
bracket frames, grain overlay) — hover states are flat opacity/color
transitions only.
```

Replace it with:

```
`About`, `Music`, `Gallery`, `Tour`, and `Contact` each render a `ParticleNetwork`
canvas background (`components/ParticleNetwork.tsx`) — drifting white/grey dots
connected by faint lines, mouse-reactive, pausing off-screen via
`IntersectionObserver`, collapsing to a single static frame under
`usePrefersReducedMotion`. `Hero` keeps its video background instead. Beyond
that one layer, there are no other decorative effects (no comet sweep, glow
blobs, bracket frames, grain overlay) — hover states are flat opacity/color
transitions only.
```

- [ ] **Step 5: Commit**

```bash
git add CLAUDE.md
git commit -m "Document ParticleNetwork background in CLAUDE.md design system notes"
```
