'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { MobileMenu } from './MobileMenu';

const LINKS = [
  { id: 'about', label: 'ABOUT' },
  { id: 'music', label: 'MUSIC' },
  { id: 'gallery', label: 'GALLERY' },
  { id: 'tour', label: 'TOUR' },
  { id: 'contact', label: 'CONTACT' },
];

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

export function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-6 sm:px-6 md:px-10 lg:px-14">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="font-pixel text-sm font-semibold tracking-wide text-white transition-opacity hover:opacity-70"
        >
          SWEEP J
        </button>
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => scrollToSection(link.id)}
              className="font-pixel text-sm tracking-wide text-white transition-opacity hover:opacity-70"
            >
              {link.label}
            </button>
          ))}
        </nav>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="p-2 text-white transition-opacity hover:opacity-70 md:hidden"
        >
          <Menu size={24} />
        </button>
      </header>
      <MobileMenu
        open={menuOpen}
        links={LINKS}
        onClose={() => setMenuOpen(false)}
        onNavigate={scrollToSection}
      />
    </>
  );
}
