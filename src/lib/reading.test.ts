import { describe, expect, it } from 'vitest';
import { readingStats } from './reading';

describe('readingStats', () => {
  it('counts each Chinese character and each Latin word once', () => {
    expect(
      readingStats('我用 Rust 写了 mold 配置').units,
    ).toBe(4 + 2 + 2);
  });

  it('leaves code blocks and display math out of the count', () => {
    const md =
      '正文\n\n```rust\nfn main() { println!("很多很多字") }\n```\n\n$$\n\\frac{一}{二}\n$$\n';
    expect(readingStats(md).units).toBe(2);
  });

  it('reports at least one minute', () => {
    expect(readingStats('短').minutes).toBe(1);
  });

  it('reads 400 units a minute', () => {
    expect(readingStats('字'.repeat(4000)).minutes).toBe(
      10,
    );
  });
});
