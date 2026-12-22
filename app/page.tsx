import Image from 'next/image';
import Link from 'next/link';
import { Poppins } from 'next/font/google';
import { SocialIcon } from '@/components/SocialIcon';
import { siteContent } from '@/data/site-content';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'] });

const cardClass =
  'overflow-hidden rounded-xl border border-gray-200 bg-white transition-transform duration-200 hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100';

export default function LinksPage() {
  const { hero, music, contact, tourEmpty, links } = siteContent;
  const [featured, second, ...rest] = links.releases;
  const socials = [
    { icon: 'instagram', label: 'Instagram', href: contact.instagramUrl },
    { icon: 'tiktok', label: 'TikTok', href: contact.tiktokUrl },
    { icon: 'spotify', label: 'Spotify', href: music.spotifyEmbedUrl.replace('/embed/', '/') },
    { icon: 'youtube', label: 'YouTube', href: music.youtubeUrl },
    { icon: 'soundcloud', label: 'SoundCloud', href: music.soundcloudUrl },
  ] as const;

  return (
    <main
      className={`${poppins.className} flex min-h-screen flex-col items-center px-3 py-3 text-gray-800 sm:py-7`}
    >
      <div className="w-full max-w-[406px] rounded-[28px] bg-white px-3.5 pb-3.5 pt-7 shadow-[0_20px_50px_-10px_rgba(71,85,105,0.3)]">
        <header className="flex flex-col items-center text-center">
          <Image
            src={links.avatarSrc}
            alt=""
            width={112}
            height={112}
            priority
            className="h-28 w-28 rounded-full border border-gray-200 object-cover p-1"
          />
          <h1 className="mt-3.5 text-lg font-semibold leading-6">{hero.name}</h1>
          <p className="text-[13px] text-gray-500">&ldquo;{links.quote}&rdquo;</p>
          <ul className="mt-4 flex gap-1.5">
            {socials.map((s) => (
              <li key={s.icon}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white transition-opacity hover:opacity-70"
                >
                  <SocialIcon name={s.icon} />
                </a>
              </li>
            ))}
          </ul>
        </header>

        <div className="mt-4 grid grid-cols-2 gap-3.5 text-[13px] font-medium">
          <a
            href={featured.url}
            target="_blank"
            rel="noreferrer"
            className={`${cardClass} relative col-span-2 aspect-[378/215]`}
          >
            <Image src={featured.coverSrc} alt="" fill priority sizes="378px" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3.5 pb-3 pt-12 font-semibold text-white">
              {featured.title}
            </span>
          </a>

          <a
            href={second.url}
            target="_blank"
            rel="noreferrer"
            className={`${cardClass} col-span-2 flex h-[100px] items-center`}
          >
            <Image
              src={second.coverSrc}
              alt=""
              width={250}
              height={250}
              className="h-full w-1/3 shrink-0 object-cover"
            />
            <span className="px-4">{second.title}</span>
          </a>

          {rest.map((r) => (
            <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className={cardClass}>
              <Image
                src={r.coverSrc}
                alt=""
                width={364}
                height={364}
                className="aspect-[182/125] w-full object-cover object-top"
              />
              <span className="block min-h-[72px] px-2.5 py-2">{r.title}</span>
            </a>
          ))}
        </div>

        <iframe
          title="Spotify player"
          src={`${music.spotifyEmbedUrl}?theme=0`}
          width="100%"
          height="152"
          className="mt-3.5 block rounded-xl"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      </div>

      <a
        href={`mailto:${contact.email}`}
        className="mt-12 rounded-[10px] bg-black px-8 py-2.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-80"
      >
        {tourEmpty.cta}
      </a>
      <Link href="/full" className="mt-8 p-2 text-xs text-gray-600 hover:text-black">
        {links.siteCta}
      </Link>
    </main>
  );
}
