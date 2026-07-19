'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const COMET_COUNT = 3;
const DURATION_MS = 1400;
const STAGGER_MS = 120;

interface Comet {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  delayMs: number;
  radius: number;
}

function createComets(width: number, height: number): Comet[] {
  return Array.from({ length: COMET_COUNT }, (_, index) => ({
    startX: width * (0.75 + Math.random() * 0.2),
    startY: height * (Math.random() * 0.15),
    endX: width * (Math.random() * 0.2),
    endY: height * (0.65 + Math.random() * 0.2),
    delayMs: index * STAGGER_MS,
    radius: Math.random() * 1 + 1.2,
  }));
}

export function CometSweep() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const comets = createComets(width, height);
    const startTime = performance.now();
    const totalDuration = DURATION_MS + COMET_COUNT * STAGGER_MS;
    let frameId: number;

    function tick(now: number) {
      const elapsed = now - startTime;
      ctx!.clearRect(0, 0, width, height);

      for (const comet of comets) {
        const localElapsed = elapsed - comet.delayMs;
        if (localElapsed < 0 || localElapsed > DURATION_MS) continue;
        const progress = localElapsed / DURATION_MS;
        const x = comet.startX + (comet.endX - comet.startX) * progress;
        const y = comet.startY + (comet.endY - comet.startY) * progress;
        const opacity = Math.sin(progress * Math.PI);

        ctx!.beginPath();
        ctx!.arc(x, y, comet.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(230, 237, 240, ${opacity})`;
        ctx!.fill();
      }

      if (elapsed < totalDuration) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="comet-sweep"
      className="pointer-events-none absolute inset-0"
    />
  );
}
