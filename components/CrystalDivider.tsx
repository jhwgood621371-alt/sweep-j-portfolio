import Image from 'next/image';

export function CrystalDivider() {
  return (
    <div
      aria-hidden="true"
      data-testid="crystal-divider"
      className="flex justify-center bg-obsidian py-6"
    >
      <Image
        src="/assets/icons/crystal-divider.png"
        alt=""
        width={1200}
        height={509}
        className="h-8 w-auto max-w-[70vw] object-contain opacity-70"
      />
    </div>
  );
}
