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
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id;
        return (
          <div key={section.id} className="group flex items-center justify-end gap-3">
            <span
              className={`text-xs uppercase tracking-[0.2em] text-ice transition-all duration-300 ${
                isActive
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
              }`}
            >
              {section.label}
            </span>
            <button
              type="button"
              aria-label={`Go to ${section.label}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => handleClick(section.id)}
              className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${
                isActive
                  ? 'scale-125 bg-ember ring-2 ring-ember/40 ring-offset-2 ring-offset-obsidian'
                  : 'bg-platinum/40 group-hover:bg-ice'
              }`}
            />
          </div>
        );
      })}
    </nav>
  );
}
