# ParticleNetwork Pixel-Neon Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the `ParticleNetwork` background canvas to pixel (square dot)
shapes with an indigo-to-violet neon gradient/glow, and replace the site-wide
`red-500`/`red-400` accent with the same indigo/violet pair, so the background
effect matches the site's existing pixel-font brand concept instead of
clashing with it.

**Architecture:** Single visual-only change to `components/ParticleNetwork.tsx`'s
canvas drawing code (square `fillRect` dots instead of `arc` circles, color
interpolated per-particle between two fixed RGB anchors, `shadowBlur` glow on
dots only), plus a mechanical class-name swap across 4 components, plus a
CLAUDE.md doc update. No new dependencies, no changes to animation physics,
no new automated tests (jsdom has no real canvas rendering, so existing
structural tests are the regression check).

**Tech Stack:** Next.js 15 / React 19 / TypeScript, Tailwind CSS v4 utility
classes, HTML5 Canvas 2D API, Vitest + Testing Library.

## Global Constraints

- Color anchors (exact, do not deviate): indigo-500 = `rgb(99, 102, 241)`,
  violet-500 = `rgb(139, 92, 246)`.
- Site-wide UI accent (buttons/links/hover, NOT the canvas gradient): solid
  `violet-500` base / `indigo-400` hover — no gradient text.
- Do not change `PARTICLE_COUNT`, `CONNECT_DISTANCE`, `MAX_LINE_OPACITY`,
  `MOUSE_RADIUS`, `MOUSE_FORCE`, `MAX_SPEED`, `SPRING_FACTOR`, the
  `IntersectionObserver` pause logic, or the `usePrefersReducedMotion` static-
  frame path.
- Connecting lines stay smooth (not pixelated) — only the dots become
  squares. Only dots get `shadowBlur` glow, not lines.
- No new test files. `ParticleNetwork.test.tsx` and
  `ParticleNetwork.reduced-motion.test.tsx` assert only canvas
  tag/`aria-hidden`/render-without-throwing — they must keep passing unchanged
  since jsdom cannot assert on canvas pixel output.
- No component's existing tests assert on `red-` class names (verified via
  grep before this plan was written) — the accent swap in Task 2 must not
  need any test file changes.

---

### Task 1: Pixel-dot + neon gradient rendering in ParticleNetwork

**Files:**
- Modify: `components/ParticleNetwork.tsx`
- Test (no changes, regression check only): `components/ParticleNetwork.test.tsx`, `components/ParticleNetwork.reduced-motion.test.tsx`

**Interfaces:**
- Consumes: nothing new (self-contained component, same public export `ParticleNetwork()`)
- Produces: no change to the component's public signature or `data-testid="particle-network"` — later tasks don't depend on anything new here

- [ ] **Step 1: Replace the `Particle` interface and `createParticles`**

In `components/ParticleNetwork.tsx`, replace:

```ts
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
```

with:

```ts
const COLOR_A = { r: 99, g: 102, b: 241 }; // indigo-500
const COLOR_B = { r: 139, g: 92, b: 246 }; // violet-500

function lerpColor(t: number) {
  return {
    r: Math.round(COLOR_A.r + (COLOR_B.r - COLOR_A.r) * t),
    g: Math.round(COLOR_A.g + (COLOR_B.g - COLOR_A.g) * t),
    b: Math.round(COLOR_A.b + (COLOR_B.b - COLOR_A.b) * t),
  };
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  size: number;
  opacity: number;
  t: number;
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
      size: Math.random() * 1.5 + 1.5,
      opacity: Math.random() * 0.4 + 0.15,
      t: Math.random(),
    };
  });
}
```

- [ ] **Step 2: Replace `drawFrame` to draw square dots and blended-color lines with glow**

Replace:

```ts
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
```

with:

```ts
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
            const { r, g, b: blue } = lerpColor((a.t + b.t) / 2);
            ctx!.beginPath();
            ctx!.moveTo(a.x, a.y);
            ctx!.lineTo(b.x, b.y);
            ctx!.strokeStyle = `rgba(${r}, ${g}, ${blue}, ${lineOpacity})`;
            ctx!.lineWidth = 1;
            ctx!.stroke();
          }
        }
      }

      for (const particle of particles) {
        const { r, g, b } = lerpColor(particle.t);
        ctx!.shadowBlur = 4;
        ctx!.shadowColor = `rgba(${r}, ${g}, ${b}, ${particle.opacity})`;
        ctx!.fillStyle = `rgba(${r}, ${g}, ${b}, ${particle.opacity})`;
        ctx!.fillRect(
          particle.x - particle.size / 2,
          particle.y - particle.size / 2,
          particle.size,
          particle.size
        );
      }
      ctx!.shadowBlur = 0;
    }
```

The trailing `ctx!.shadowBlur = 0;` matters: `drawFrame()` runs every animation
frame, and canvas context state persists across calls, so without resetting
it the *next* call's line-drawing loop would inherit the glow from this
call's dots and blur the lines too.

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors (the removed `radius` field and added `size`/`t` fields
must not be referenced anywhere else in the file — they aren't, per the
current file contents).

- [ ] **Step 4: Run the ParticleNetwork tests to confirm no regression**

Run: `npx vitest run components/ParticleNetwork.test.tsx components/ParticleNetwork.reduced-motion.test.tsx`
Expected: both files PASS unchanged — they only assert the canvas element
renders with `aria-hidden="true"` and doesn't throw, not on pixel output.

- [ ] **Step 5: Commit**

```bash
git add components/ParticleNetwork.tsx
git commit -m "$(cat <<'EOF'
Restyle ParticleNetwork as pixel dots with indigo-violet neon glow

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

### Task 2: Replace site-wide red accent with violet/indigo

**Files:**
- Modify: `components/Contact.tsx:23`, `components/Contact.tsx:31`
- Modify: `components/Hero.tsx:79`
- Modify: `components/IntroSequence.tsx:161`
- Modify: `components/Tour.tsx:53`

**Interfaces:**
- Consumes: nothing from Task 1
- Produces: nothing consumed by later tasks (Task 3 only touches CLAUDE.md prose)

- [ ] **Step 1: Edit `components/Contact.tsx`**

Line 23, replace:

```tsx
            className="text-2xl font-light text-white underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-red-500 md:text-3xl"
```

with:

```tsx
            className="text-2xl font-light text-white underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-violet-500 md:text-3xl"
```

Line 31, replace:

```tsx
            className="text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-red-500"
```

with:

```tsx
            className="text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-violet-500"
```

- [ ] **Step 2: Edit `components/Hero.tsx`**

Line 79, replace:

```tsx
                className="text-red-500 transition-colors hover:text-red-400"
```

with:

```tsx
                className="text-violet-500 transition-colors hover:text-indigo-400"
```

- [ ] **Step 3: Edit `components/IntroSequence.tsx`**

Line 161, replace:

```tsx
            className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors duration-300 hover:text-red-400"
```

with:

```tsx
            className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors duration-300 hover:text-indigo-400"
```

- [ ] **Step 4: Edit `components/Tour.tsx`**

Line 53, replace:

```tsx
                    className="shrink-0 border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-red-500 hover:text-red-500"
```

with:

```tsx
                    className="shrink-0 border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-violet-500 hover:text-violet-500"
```

- [ ] **Step 5: Typecheck**

Run: `npx tsc --noEmit`
Expected: no errors (class-name-only string changes).

- [ ] **Step 6: Run the full test suite**

Run: `npm test`
Expected: all tests PASS — no existing test in `Contact.test.tsx`,
`Hero.test.tsx`, `IntroSequence.test.tsx`, `Tour.test.tsx`, or their
reduced-motion variants asserts on `red-` class names (confirmed by grep
before writing this plan), so this is a pure regression check.

- [ ] **Step 7: Commit**

```bash
git add components/Contact.tsx components/Hero.tsx components/IntroSequence.tsx components/Tour.tsx
git commit -m "$(cat <<'EOF'
Replace red accent with violet/indigo across site

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```

---

### Task 3: Update CLAUDE.md and run final full verification

**Files:**
- Modify: `CLAUDE.md` (Design system section)

**Interfaces:**
- Consumes: nothing from Tasks 1-2 (prose-only update, describing their already-committed effects)
- Produces: nothing — terminal task

- [ ] **Step 1: Edit `CLAUDE.md`**

Replace the Design system section:

```markdown
## Design system

Flat black/white: `bg-black`, `text-white` + `white/90|80|60|50` for muted
tiers, `red-500`/`red-400` accent. Fonts: Inter (default, via `next/font`) and
a pixel font (`basis33`, loaded via `<link>` in `app/layout.tsx`) behind the
`.font-pixel` class, used only for section labels, the hero name/tagline's
second line, the brand blurb, and the two emphasized hero-headline words.
`About`, `Music`, `Gallery`, `Tour`, and `Contact` each render a `ParticleNetwork`
canvas background (`components/ParticleNetwork.tsx`) — drifting white/grey dots
connected by faint lines, mouse-reactive, pausing off-screen via
`IntersectionObserver`, collapsing to a single static frame under
`usePrefersReducedMotion`. `Hero` keeps its video background instead. Beyond
that one layer, there are no other decorative effects (no comet sweep, glow
blobs, bracket frames, grain overlay) — hover states are flat opacity/color
transitions only.
```

with:

```markdown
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
```

- [ ] **Step 2: Run full verification**

Run: `npm test`
Expected: all tests PASS.

Run: `npx tsc --noEmit`
Expected: no errors.

Run: `npm run build`
Expected: production build succeeds (confirms no build-time regression from
either the canvas rendering change or the class-name swaps).

- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md
git commit -m "$(cat <<'EOF'
Document pixel-neon ParticleNetwork and violet/indigo accent in CLAUDE.md

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>
EOF
)"
```
