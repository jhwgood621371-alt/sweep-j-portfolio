import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';

export default function Home() {
  return (
    <>
      <div className="grain-overlay" aria-hidden="true" data-testid="grain-overlay" />
      <SideNav />
      <main>
        <Hero />
        <About />
        <Music />
        <Gallery />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
