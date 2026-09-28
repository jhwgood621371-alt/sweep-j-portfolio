// Shared editorial section header: a giant outlined index number next to the
// section title. Only the title is inside the <h2>, so its accessible name
// stays e.g. "About".
export function SectionHeader({ index, title }: { index: string; title: string }) {
  return (
    <div className="mb-10 flex items-end gap-4 md:mb-14 md:gap-6">
      <span aria-hidden="true" className="font-pixel text-outline text-7xl leading-[0.8] md:text-9xl">
        {index}
      </span>
      <div className="flex flex-1 flex-col gap-3 pb-1">
        <span aria-hidden="true" className="block h-px w-full bg-gradient-to-r from-violet-500/70 via-indigo-400/20 to-transparent" />
        <h2 className="flicker-text text-4xl font-bold uppercase leading-none tracking-tight md:text-6xl">
          {title}
        </h2>
      </div>
    </div>
  );
}
