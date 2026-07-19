'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const SPHERE_PARTICLE_COUNT = 140;
const SPHERE_RADIUS_RATIO = 0.28;
const ASSEMBLE_MS = 1200;
const WORDMARK_DELAY_MS = 1400;
const HOLD_MS = 800;
const TOTAL_MS = WORDMARK_DELAY_MS + HOLD_MS;

// Safely read intro played flag, treating any storage error as "already played"
function safeGetIntroPlayed(): boolean {
  try {
    return !!sessionStorage.getItem('introPlayed');
  } catch {
    // Fail safe: if storage is unavailable, skip intro by treating it as already played
    return true;
  }
}

// Safely write intro played flag, silently swallowing any storage errors
function safeSetIntroPlayed(): void {
  try {
    sessionStorage.setItem('introPlayed', '1');
  } catch {
    // Silently ignore storage errors; intro might replay but won't crash
  }
}

interface SphereParticle {
  startX: number;
  startY: number;
  angle: number;
  radius: number;
}

function createSphereParticles(width: number, height: number): SphereParticle[] {
  const sphereRadius = Math.min(width, height) * SPHERE_RADIUS_RATIO;
  return Array.from({ length: SPHERE_PARTICLE_COUNT }, () => ({
    startX: Math.random() * width,
    startY: Math.random() * height,
    angle: Math.random() * Math.PI * 2,
    radius: sphereRadius * Math.sqrt(Math.random()),
  }));
}

export function IntroSequence() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('done');
      return;
    }
    if (typeof window === 'undefined' || safeGetIntroPlayed()) {
      setPhase('done');
      return;
    }
    setPhase('playing');
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (phase !== 'playing') return;

    function finish() {
      safeSetIntroPlayed();
      setPhase('done');
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') finish();
    }

    document.body.style.overflow = 'hidden';
    const timeoutId = setTimeout(finish, TOTAL_MS);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      clearTimeout(timeoutId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;
    const particles = createSphereParticles(width, height);
    const centerX = width / 2;
    const centerY = height / 2;
    const startTime = performance.now();
    let frameId: number;

    function tick(now: number) {
      const progress = Math.min((now - startTime) / ASSEMBLE_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      ctx!.clearRect(0, 0, width, height);

      for (const particle of particles) {
        const targetX = centerX + Math.cos(particle.angle) * particle.radius;
        const targetY = centerY + Math.sin(particle.angle) * particle.radius;
        const x = particle.startX + (targetX - particle.startX) * eased;
        const y = particle.startY + (targetY - particle.startY) * eased;

        ctx!.beginPath();
        ctx!.arc(x, y, 1, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(230, 237, 240, ${0.3 + eased * 0.5})`;
        ctx!.fill();
      }

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [phase]);

  function handleSkip() {
    safeSetIntroPlayed();
    setPhase('done');
  }

  return (
    <AnimatePresence>
      {phase === 'playing' && (
        <motion.div
          role="dialog"
          aria-label="Site intro"
          data-testid="intro-sequence"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-obsidian"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          onClick={handleSkip}
        >
          <span className="absolute left-6 top-6 font-mono text-[10px] text-platinum/60">
            [ SYSTEM_READY ]
          </span>
          <button
            type="button"
            aria-label="Skip intro"
            onClick={(event) => {
              event.stopPropagation();
              handleSkip();
            }}
            className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum/60 transition-colors duration-300 hover:text-ember"
          >
            Skip
          </button>
          <canvas ref={canvasRef} aria-hidden="true" className="h-64 w-64" />
          <div className="mt-4 flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.3em] text-ice">
            <span>/ SWEEP J</span>
            <span className="text-platinum/60">Initializing —</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
