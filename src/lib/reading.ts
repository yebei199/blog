const CJK = /[㐀-鿿豈-﫿]/g;
const LATIN_WORD = /[A-Za-z0-9][\w'-]*/g;

/** Chinese readers take in about 400 characters a minute; a Latin word counts as one character. */
const UNITS_PER_MINUTE = 400;

export function readingStats(markdown: string): {
  units: number;
  minutes: number;
} {
  const text = markdown
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\$\$[\s\S]*?\$\$/g, '');
  const units =
    (text.match(CJK)?.length ?? 0) +
    (text.match(LATIN_WORD)?.length ?? 0);
  return {
    units,
    minutes: Math.max(
      1,
      Math.round(units / UNITS_PER_MINUTE),
    ),
  };
}
