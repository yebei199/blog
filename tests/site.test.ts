// Checks the built site in dist/ (run `bun run build` first).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const dist = path.resolve(import.meta.dirname, '../dist');
const read = (file: string) =>
  readFileSync(
    path.join(import.meta.dirname, file),
    'utf8',
  );

const redirects = new Map(
  read('../public/_redirects')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => l.split(/\s+/) as [string, string]),
);

describe('built site', () => {
  it('exists', () => {
    expect(
      existsSync(path.join(dist, 'index.html')),
      'run `bun run build` first',
    ).toBe(true);
  });

  // tests/legacy-urls.txt is the old Fuwari site's sitemap, frozen at the rewrite: every URL
  // a reader or search engine may have kept must still answer.
  it.each(read('legacy-urls.txt').trim().split('\n'))(
    'still serves %s',
    (url) => {
      const served = existsSync(
        path.join(dist, url, 'index.html'),
      );
      const target = redirects.get(url);
      expect(
        served ||
          (target !== undefined &&
            existsSync(
              path.join(dist, target, 'index.html'),
            )),
      ).toBe(true);
    },
  );

  it('has a search index for the posts', () => {
    expect(
      existsSync(path.join(dist, 'pagefind/pagefind.js')),
    ).toBe(true);
  });
});
