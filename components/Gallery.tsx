'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';
import { SectionHeader } from './SectionHeader';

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
      className="relative flex min-h-screen w-full flex-col justify-center bg-black px-5 py-28 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHeader index="03" title="Gallery" />
        </Reveal>
        {/* Bento layout: the first shot is the 2x2 hero tile, the second spans two columns. */}
        <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4 md:gap-4">
          {images.map((image, index) => (
            <Reveal
              key={image.src}
              scale
              delayMs={index * 80}
              className={index === 0 ? 'col-span-2 row-span-2' : index === 1 ? 'col-span-2' : ''}
            >
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative pixel-notch [--pixel-notch-color:rgba(255,255,255,0.2)] h-full w-full overflow-hidden bg-white/5 hover:[--pixel-notch-color:rgba(139,92,246,0.7)]"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes={index === 0 ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 25vw, 50vw'}
                  className="object-cover opacity-85 transition-[opacity,transform] duration-500 group-hover:scale-105 group-hover:opacity-100"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/90 to-transparent p-4 pt-12 text-left font-pixel text-xs uppercase tracking-widest text-white opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-y-0 group-hover:opacity-100"
                >
                  <span className="text-violet-400">{String(index + 1).padStart(2, '0')}</span> {image.alt}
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
