import { describe, expect, it } from 'vitest';
import {
  pageId,
  postCategory,
  postId,
} from './content-paths';

describe('post paths', () => {
  it('takes the slug from the post directory and the category from the one above it', () => {
    const entry =
      'posts/工程实践/rust-build-speed-measured/index.md';
    expect(postId(entry)).toBe('rust-build-speed-measured');
    expect(postCategory(entry)).toBe('工程实践');
  });

  it('keeps private posts under private/ in their id, and so in their URL', () => {
    const entry =
      'private/posts/思考/voice-acting-vitality/index.md';
    expect(postId(entry)).toBe(
      'private/voice-acting-vitality',
    );
    expect(postCategory(entry)).toBe('思考');
  });

  it('lets a category name contain spaces', () => {
    expect(postCategory('posts/AI 与软件/x/index.md')).toBe(
      'AI 与软件',
    );
  });
});

describe('page paths', () => {
  it('names a page after its file, private ones under private/', () => {
    expect(pageId('pages/about.md')).toBe('about');
    expect(pageId('private/pages/about.md')).toBe(
      'private/about',
    );
  });
});
