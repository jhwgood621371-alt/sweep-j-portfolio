export function computeParallaxOffset(scrollY: number, factor: number): number {
  return scrollY * factor;
}
