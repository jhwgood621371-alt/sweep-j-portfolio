'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function Gallery() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const images = siteContent.gallery;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  useEffect(() => {
    if (!selectedImage) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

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
            ref={closeButtonRef}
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
