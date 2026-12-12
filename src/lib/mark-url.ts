import { type MarkKind, penMark } from './brush';

/**
 * A pen mark as a CSS url() for use as a mask, for marks that must stretch to content whose
 * size is only known in the browser. The colour comes from the element's background (var(--zhu)).
 */
export function penMarkMask(
  kind: MarkKind,
  seed: string,
  length: number,
  size: number,
): string {
  const m = penMark(kind, length, seed, size);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.viewBox}" preserveAspectRatio="none"><path d="${m.path}" fill="#000"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
