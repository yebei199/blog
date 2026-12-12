import path from 'node:path';

/**
 * Where content lives and what its path means. The public repo holds posts/ and pages/; the
 * private blog's build mounts its own posts/ and pages/ under private/, and the same rules apply.
 */
export const PRIVATE_ROOT = 'private';

const isPrivate = (entry: string) =>
  entry.startsWith(`${PRIVATE_ROOT}/`);
const visibilityPrefix = (entry: string) =>
  isPrivate(entry) ? 'private/' : '';

export const POST_PATTERN = `{posts,${PRIVATE_ROOT}/posts}/*/*/index.md`;
export const PAGE_PATTERN = `{pages,${PRIVATE_ROOT}/pages}/*.md`;

/** posts/<category>/<slug>/index.md → slug; private posts → private/<slug>. Also the URL path. */
export const postId = (entry: string) =>
  visibilityPrefix(entry) +
  path.basename(path.dirname(entry));

/** The category is the directory a post's own directory sits in. */
export const postCategory = (entry: string) =>
  path.basename(path.dirname(path.dirname(entry)));

/** pages/<name>.md → name; private pages → private/<name>. */
export const pageId = (entry: string) =>
  visibilityPrefix(entry) + path.basename(entry, '.md');
