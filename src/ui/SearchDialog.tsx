import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { defaultLang, dict, type Key } from '../i18n/dict';

/** The slice of Pagefind's browser API this dialog uses. */
interface Pagefind {
  init(): Promise<void>;
  debouncedSearch(query: string): Promise<{
    results: { id: string; data(): Promise<Hit> }[];
  } | null>;
}
interface Hit {
  url: string;
  excerpt: string;
  meta: { title: string };
}

type Words = Record<Key, string>;
declare global {
  interface Window {
    /** Set up by I18nRuntime.astro before any island hydrates. */
    blogI18n: { words(): Words; set(lang: string): void };
  }
}

// Built by `pagefind --site dist` after astro build; absent in `astro dev`.
const PAGEFIND_URL = '/pagefind/pagefind.js';
const MAX_HITS = 8;

let loading: Promise<Pagefind | null> | undefined;

/** Loads Pagefind once per page; null when there is no index (dev server). */
function pagefind(): Promise<Pagefind | null> {
  loading ??= import(/* @vite-ignore */ PAGEFIND_URL).then(
    async (pf: Pagefind) => {
      await pf.init();
      return pf;
    },
    () => null,
  );
  return loading;
}

function useWords(): Words {
  // Server-rendered in the source language; the reader's choice applies once hydrated.
  const [words, setWords] = useState<Words>(
    dict[defaultLang],
  );
  useEffect(() => {
    const onChange = () =>
      setWords(window.blogI18n.words());
    onChange();
    addEventListener('langchange', onChange);
    return () =>
      removeEventListener('langchange', onChange);
  }, []);
  return words;
}

export default function SearchDialog() {
  const words = useWords();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [unavailable, setUnavailable] = useState(false);

  const open = useCallback(() => {
    void pagefind();
    dialog.current?.showModal();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest(
        'input, textarea, [contenteditable]',
      );
      if (
        (e.key === '/' && !typing) ||
        (e.key === 'k' && (e.metaKey || e.ctrlKey))
      ) {
        e.preventDefault();
        open();
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    let current = true;
    (async () => {
      const pf = await pagefind();
      if (!current) return;
      if (!pf) return setUnavailable(true);
      const found = query.trim()
        ? await pf.debouncedSearch(query)
        : { results: [] };
      if (!found || !current) return; // superseded by a newer keystroke
      const data = await Promise.all(
        found.results
          .slice(0, MAX_HITS)
          .map((r) => r.data()),
      );
      if (current) setHits(data);
    })();
    return () => {
      current = false;
    };
  }, [query]);

  return (
    <>
      <button
        type='button'
        onClick={open}
        className='hover:text-ink'
      >
        {words['search.open']}
      </button>
      <dialog
        ref={dialog}
        aria-label={words['search.open']}
        closedby='any'
        className='m-auto mt-[12vh] font-body w-[min(40rem,calc(100vw-2rem))] bg-paper p-0 text-ink shadow-[0_1px_0_var(--rule),0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-ink/25'
      >
        <div className='border-b border-rule px-5 py-4'>
          <input
            type='search'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={words['search.placeholder']}
            className='w-full bg-transparent font-display text-[1.1rem] font-bold outline-none placeholder:text-ink-faint'
          />
        </div>
        <ol className='max-h-[60vh] divide-y divide-rule overflow-y-auto'>
          {hits.map((hit) => (
            <li key={hit.url}>
              <a
                href={hit.url}
                className='block px-5 py-3 hover:bg-well'
              >
                <span className='font-display text-[0.95rem] font-bold'>
                  {hit.meta.title}
                </span>
                <span
                  className='search-excerpt mt-1 block text-[0.85rem] leading-relaxed text-ink-soft'
                  // Pagefind's excerpt is escaped page text with <mark> around the matches.
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted, generated from our own pages
                  dangerouslySetInnerHTML={{
                    __html: hit.excerpt,
                  }}
                />
              </a>
            </li>
          ))}
        </ol>
        {(unavailable ||
          (query.trim() && hits.length === 0)) && (
          <p className='px-5 py-4 font-mono text-[0.75rem] text-ink-faint'>
            {unavailable
              ? words['search.unavailable']
              : words['search.empty']}
          </p>
        )}
      </dialog>
    </>
  );
}
