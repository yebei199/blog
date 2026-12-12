import { describe, expect, it } from 'vitest';
import { penMark } from './brush';

describe('penMark', () => {
  it('draws the same stroke for the same seed, so builds are reproducible', () => {
    expect(penMark('underline', 300, 'a-post')).toEqual(
      penMark('underline', 300, 'a-post'),
    );
  });

  it('draws a different stroke for a different post', () => {
    expect(
      penMark('underline', 300, 'a-post').path,
    ).not.toBe(penMark('underline', 300, 'b-post').path);
  });

  it('runs along its length: underlines wide, sidelines tall', () => {
    const box = (kind: 'underline' | 'sideline') =>
      penMark(kind, 300, 's')
        .viewBox.split(' ')
        .map(Number);
    const [, , uw, uh] = box('underline');
    const [, , sw, sh] = box('sideline');
    expect(uw).toBeGreaterThan(250);
    expect(uh).toBeLessThan(40);
    expect(sh).toBeGreaterThan(250);
    expect(sw).toBeLessThan(40);
  });
});
