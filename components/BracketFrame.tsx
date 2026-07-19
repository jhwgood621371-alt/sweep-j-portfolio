'use client';

const CORNER_BASE =
  'absolute h-4 w-4 border-platinum/30 transition-colors duration-300 group-hover:border-ember';

export function BracketFrame() {
  return (
    <div
      aria-hidden="true"
      data-testid="bracket-frame"
      className="pointer-events-none absolute inset-0"
    >
      <span className={`${CORNER_BASE} left-0 top-0 border-l border-t`} />
      <span className={`${CORNER_BASE} right-0 top-0 border-r border-t`} />
      <span className={`${CORNER_BASE} bottom-0 left-0 border-b border-l`} />
      <span className={`${CORNER_BASE} bottom-0 right-0 border-b border-r`} />
    </div>
  );
}
