import {
  type CollectionEntry,
  getCollection,
  getEntry,
} from 'astro:content';
import { postCategory } from './content-paths';

export type Post = CollectionEntry<'posts'>;

/** The category is the directory a post's own directory sits in. */
export function categoryOf(post: Post): string {
  if (!post.filePath)
    throw new Error(`post ${post.id} has no source path`);
  return postCategory(post.filePath);
}

/** Published posts, newest first. Drafts appear only in `astro dev`. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    'posts',
    (p) => import.meta.env.DEV || !p.data.draft,
  );
  return posts.sort(
    (a, b) =>
      b.data.published.valueOf() -
      a.data.published.valueOf(),
  );
}

export function postUrl(post: Post): string {
  return `/posts/${post.id}/`;
}

export const categoryUrl = (category: string) =>
  `/categories/${category}/`;
export const tagUrl = (tag: string) => `/tags/${tag}/`;

/** Groups posts by a key, keeping the newest-first order inside each group; groups sorted by size. */
export function groupBy(
  posts: Post[],
  keys: (p: Post) => string[],
): [string, Post[]][] {
  const groups = new Map<string, Post[]>();
  for (const post of posts)
    for (const k of keys(post))
      groups.set(k, [...(groups.get(k) ?? []), post]);
  return [...groups].sort(
    (a, b) =>
      b[1].length - a[1].length ||
      a[0].localeCompare(b[0], 'zh'),
  );
}

/** A standalone page, the private version first when the private blog is being built. */
export async function getPage(name: string) {
  const page =
    (await getEntry('pages', `private/${name}`)) ??
    (await getEntry('pages', name));
  if (!page)
    throw new Error(`no page named ${name} in pages/`);
  return page;
}
