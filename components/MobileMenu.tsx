'use client';

import { X } from 'lucide-react';

interface MobileMenuLink {
  id: string;
  label: string;
}

export function MobileMenu({
  open,
  links,
  onClose,
  onNavigate,
}: {
  open: boolean;
  links: MobileMenuLink[];
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="flex items-center justify-between px-6 py-6">
        <span className="font-pixel text-sm font-semibold tracking-wide text-white">SWEEP J</span>
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={open ? 0 : -1}
          onClick={onClose}
          className="p-2 text-white transition-opacity hover:opacity-70"
        >
          <X size={24} />
        </button>
      </div>
      <nav aria-label="Mobile primary" className="flex flex-1 flex-col items-center justify-center gap-8">
        {links.map((link, i) => (
          <button
            key={link.id}
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              onNavigate(link.id);
              onClose();
            }}
            style={{ transitionDelay: open ? `${100 + i * 60}ms` : '0ms' }}
            className={`font-pixel text-2xl tracking-widest text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
