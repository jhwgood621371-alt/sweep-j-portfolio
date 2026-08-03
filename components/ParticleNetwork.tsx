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

export function ParticleNetwork(): JSX.Element {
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
      className="absolute inset-0 pointer-events-none"
    />
  );
}
