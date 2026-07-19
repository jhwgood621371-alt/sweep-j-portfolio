'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { useSupportsHover } from '@/lib/useSupportsHover';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

const PILL_BASE =
  'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ice px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-obsidian transition-opacity duration-200';

export function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const images = siteContent.gallery;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;
  const supportsHover = useSupportsHover();

  function handlePillMove(event: MouseEvent<HTMLButtonElement>) {
    if (!supportsHover) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pill = event.currentTarget.querySelector<HTMLElement>('[data-pill]');
    if (!pill) return;
    pill.style.left = `${event.clientX - bounds.left}px`;
    pill.style.top = `${event.clientY - bounds.top}px`;
  }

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
    <section id="gallery" className="bg-obsidian px-8 py-32">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 03 ]</span> Gallery
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((image, index) => (
            <Reveal key={image.src} scale delayMs={index * 80}>
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                onMouseMove={handlePillMove}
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
                <span
                  aria-hidden="true"
                  data-pill
                  className={`${PILL_BASE} ${
                    supportsHover
                      ? 'left-1/2 top-1/2 opacity-0 group-hover:opacity-100'
                      : 'bottom-10 left-1/2 top-auto opacity-100'
                  }`}
                >
                  VIEW ↗
                </span>
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 p-8"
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
              className="absolute right-8 top-8 text-ice"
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
              className="absolute left-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-ice/70 transition-colors duration-300 hover:text-ember md:left-8"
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
              className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-ice/70 transition-colors duration-300 hover:text-ember md:right-8"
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
