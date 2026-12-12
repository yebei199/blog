import katex from 'katex';
import { defineMdastPlugin } from 'satteri';

/** Renders `$…$` and `$$…$$` to KaTeX HTML at build time, so readers download fonts and CSS but no math JS. */
export const katexMath = defineMdastPlugin({
  name: 'katex-math',
  inlineMath(node, ctx) {
    ctx.replaceNode(node, {
      type: 'html',
      value: katex.renderToString(node.value, {
        throwOnError: false,
        strict: 'ignore',
      }),
    });
  },
  math(node, ctx) {
    ctx.replaceNode(node, {
      type: 'html',
      value: katex.renderToString(node.value, {
        displayMode: true,
        throwOnError: false,
        strict: 'ignore',
      }),
    });
  },
});
