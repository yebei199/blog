/** Dates print as ISO numerals in every interface language, so they need no translation. */
export const isoDate = (d: Date) =>
  d.toISOString().slice(0, 10);
export const monthDay = (d: Date) => isoDate(d).slice(5);
