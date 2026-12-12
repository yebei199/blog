/** Site identity. The URL comes from astro.config (BLOG_SITE), so the private build only changes the environment. */
export const site = {
  title: 'cat blog',
  author: 'cat',
  description: '技术实践、开源与日常笔记。',
  lang: 'zh-CN',
} as const;
