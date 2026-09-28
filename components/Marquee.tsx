import { siteContent } from '@/data/site-content';

// Giant genre band between Hero and About. The track holds two identical
// copies and slides by -50%, so the loop is seamless; it stops under
// prefers-reduced-motion (see .marquee-track in globals.css).
export function Marquee() {
  const words = siteContent.marquee;
  const copy = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key === 'b' ? 'true' : undefined}>
      {words.map((word, i) => (
        <span key={`${key}-${word}`} className="flex items-center">
          <span className={i % 2 === 0 ? 'text-white' : 'font-pixel text-outline'}>{word}</span>
          <span className="mx-6 text-violet-500 md:mx-10">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-black py-6 md:py-8">
      <div className="marquee-track flex w-max text-5xl font-bold uppercase leading-none tracking-tight md:text-8xl">
        {copy('a')}
        {copy('b')}
      </div>
    </div>
  );
}
