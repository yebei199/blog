import { getStroke } from 'perfect-freehand';

/** A pen gesture the reader made on the page: where the pen went and how hard it pressed. */
type Gesture = [x: number, y: number, pressure: number][];

export type MarkKind = 'underline' | 'sideline';

/** Deterministic randomness, so a post's mark looks the same on every build. */
function rng(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed)
    h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

/** Pen pressure over a stroke: a light landing, a firm middle, a lift at the end. */
function pressureAt(t: number): number {
  return (
    0.35 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 1.15))
  );
}

function gesture(
  kind: MarkKind,
  length: number,
  rand: () => number,
): Gesture {
  const steps = 24;
  const bow = (rand() - 0.5) * length * 0.025;
  const drift = (rand() - 0.3) * length * 0.02;
  const points: Gesture = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const along = t * length;
    const across = drift * t + bow * Math.sin(Math.PI * t);
    points.push(
      kind === 'underline'
        ? [along, across, pressureAt(t)]
        : [across, along, pressureAt(t)],
    );
  }
  return points;
}

/** SVG path for a filled stroke outline (the quadratic smoothing from perfect-freehand's docs). */
function outlinePath(outline: number[][]): string {
  if (outline.length < 2) return '';
  const d: (string | number)[] = ['M', ...outline[0], 'Q'];
  outline.forEach(([x0, y0], i) => {
    const [x1, y1] = outline[(i + 1) % outline.length];
    d.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
  });
  d.push('Z');
  return d
    .map((v) => (typeof v === 'number' ? v.toFixed(1) : v))
    .join(' ');
}

export interface Mark {
  path: string;
  viewBox: string;
}

/** A single confident pen stroke of the given length, its width set by the pen size. */
export function penMark(
  kind: MarkKind,
  length: number,
  seed: string,
  size = 6,
): Mark {
  const outline = getStroke(
    gesture(kind, length, rng(`${kind}:${seed}`)),
    {
      size,
      thinning: 0.55,
      smoothing: 0.7,
      streamline: 0.4,
      simulatePressure: false,
      start: { taper: length * 0.12, cap: true },
      end: { taper: length * 0.3, cap: true },
    },
  );
  const xs = outline.map((p) => p[0]);
  const ys = outline.map((p) => p[1]);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const [w, h] = [
    Math.max(...xs) - minX,
    Math.max(...ys) - minY,
  ];
  return {
    path: outlinePath(outline),
    viewBox: `${minX.toFixed(1)} ${minY.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`,
  };
}
