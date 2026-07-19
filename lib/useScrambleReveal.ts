'use client';

import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SCRAMBLE_INTERVAL_MS = 40;
const REVEAL_INTERVAL_MS = 60;

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

function scramble(target: string, revealedCount: number): string {
  return target
    .split('')
    .map((char, index) => {
      if (char === ' ') return ' ';
      if (index < revealedCount) return target[index];
      return randomGlyph();
    })
    .join('');
}

export function useScrambleReveal(target: string, active: boolean): string {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!active) {
      setDisplay(target);
      return;
    }

    let revealedCount = 0;
    setDisplay(scramble(target, 0));

    const scrambleId = setInterval(() => {
      setDisplay(scramble(target, revealedCount));
    }, SCRAMBLE_INTERVAL_MS);

    const revealId = setInterval(() => {
      revealedCount += 1;
      if (revealedCount >= target.length) {
        clearInterval(revealId);
        clearInterval(scrambleId);
        setDisplay(target);
      }
    }, REVEAL_INTERVAL_MS);

    return () => {
      clearInterval(scrambleId);
      clearInterval(revealId);
    };
  }, [target, active]);

  return display;
}
