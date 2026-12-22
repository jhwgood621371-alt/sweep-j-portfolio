import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { Nav } from '@/components/Nav';
import { IntroSequence } from '@/components/IntroSequence';
import { Marquee } from '@/components/Marquee';

export default function Home() {
  return (
    <>
      <div className="scanline-overlay" aria-hidden="true" />
      <IntroSequence />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Music />
        <Gallery />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
