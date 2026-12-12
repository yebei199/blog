# blog

The public blog at blog.cryptorust.uk, and the site code the private blog builds with.

## Posts

A post is a directory: `posts/<category>/<slug>/index.md`, with its images beside it.

- The slug is the post's identity and URL (`/posts/<slug>/`); moving a post between categories does not change its URL.
- The category is the directory the post sits in. There is no `category` frontmatter field.
- Frontmatter: `title`, `published`, optional `updated`, `description`, `tags`, `image` (a path relative to `index.md`), `draft`.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Local preview, drafts included |
| `bun run build` | Static site in `dist/`, plus the Pagefind search index |
| `bun run check` | Biome, oxlint (type-aware) and `astro check` |
| `bun run fonts` | Re-cut the display fonts from this machine's system fonts (see below) |

`BLOG_SITE` sets the site URL (default `https://blog.cryptorust.uk/`).

`dependencies` are exactly what building and deploying need; linting, tests and font cutting are
`devDependencies`. Deploys install with `bun install --frozen-lockfile --production` (about 510 MB
instead of 770 MB, most of the rest being wrangler's bundled workerd).

## Fonts

Headlines use Allo and MiSans cut from the system fonts installed by the NixOS font config
(`scripts/fonts.ts`; output in `public/fonts/` and `src/styles/fonts.css`, committed). Reading text is
Noto Serif CJK (`@fontsource-variable/noto-serif-sc`), code is Maple Mono (`@fontsource/maple-mono`),
annotations are LXGW WenKai (`lxgw-wenkai-screen-webfont`). The MiSans license requires naming it on the
site; the footer does.
