'use client';

import { useActiveSection } from '@/lib/useActiveSection';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'music', label: 'Music' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'tour', label: 'Tour' },
  { id: 'contact', label: 'Contact' },
];

export function SideNav() {
  const activeId = useActiveSection(SECTIONS.map((s) => s.id));

  function handleClick(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-4 md:flex"
    >
      {SECTIONS.map((section) => (
        <button
          key={section.id}
          type="button"
          aria-label={`Go to ${section.label}`}
          aria-current={activeId === section.id ? 'true' : undefined}
          onClick={() => handleClick(section.id)}
          className={`h-2 w-2 rounded-full transition-colors duration-300 ${
            activeId === section.id ? 'bg-ice' : 'bg-platinum/40'
          }`}
        />
      ))}
    </nav>
  );
}
