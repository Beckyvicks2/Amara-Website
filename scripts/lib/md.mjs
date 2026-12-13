// Markdown + LaTeX rendering (build time).
// Math between $...$ (inline) or $$...$$ (display) is rendered with KaTeX,
// so visitors download only the KaTeX stylesheet and fonts, not the engine.
import { Marked } from 'marked';
import katex from 'katex';
import * as yaml from 'js-yaml';

export const escapeHtml = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function tex(src, display = false) {
  try {
    return katex.renderToString(src, { displayMode: display, throwOnError: true, output: 'htmlAndMathml', strict: 'ignore' });
  } catch (e) {
    console.warn(`  ⚠ LaTeX error in "${src.slice(0, 60)}": ${e.message}`);
    return `<code class="tex-error" title="${escapeHtml(e.message)}">${escapeHtml(src)}</code>`;
  }
}

// Render math in a short plain-text string (YAML fields), escaping the rest.
export function inlineText(s = '') {
  const parts = String(s).split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return parts.map((p) => {
    if (p.startsWith('$$') && p.endsWith('$$') && p.length > 4) return tex(p.slice(2, -2), true);
    if (p.startsWith('$') && p.endsWith('$') && p.length > 2) return tex(p.slice(1, -1), false);
    return escapeHtml(p);
  }).join('');
}

const slugify = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function createRenderer({ dev }) {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code({ text, lang }) {
        if (lang === 'chart') {
          return `<figure class="md-chart"><canvas data-chart="${escapeHtml(text)}" role="img" aria-label="Chart"></canvas></figure>`;
        }
        const l = escapeHtml(lang || '');
        return `<div class="code-block"><button class="copy-btn" type="button" data-copy-code aria-label="Copy code">Copy</button><pre tabindex="0"><code class="lang-${l}">${escapeHtml(text)}</code></pre></div>`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const id = slugify(html);
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
    },
  });

  return function render(src = '') {
    // 1. protect code
    const stash = [];
    let s = src.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => { stash.push(m); return `\u0000C${stash.length - 1}\u0000`; });
    // 2. math -> placeholders
    const math = [];
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => { math.push(tex(m.trim(), true)); return `\u0000M${math.length - 1}\u0000`; });
    s = s.replace(/(^|[^\\$])\$([^$\n]+?)\$/g, (_, pre, m) => { math.push(tex(m, false)); return `${pre}\u0000M${math.length - 1}\u0000`; });
    // 3. TODO paragraphs -> placeholder boxes (dev) or removed (production)
    s = s.replace(/^TODO:(.*(?:\n(?!\n).*)*)/gm, (_, t) => dev ? `<div class="placeholder" role="note"><strong>Placeholder:</strong> ${escapeHtml(t.trim())}</div>` : '');
    s = s.replace(/\u0000C(\d+)\u0000/g, (_, i) => stash[+i]);
    let html = marked.parse(s).replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
    html = html.replace(/<p>\s*\u0000M(\d+)\u0000\s*<\/p>/g, (_, i) => `<div class="math-display" tabindex="0" role="group" aria-label="Equation">${math[+i]}</div>`);
    html = html.replace(/\u0000M(\d+)\u0000/g, (_, i) => math[+i]);
    if (!dev) html = dropEmptySections(html);
    return html;
  };
}

// In production, remove <h2> sections that only contained placeholders.
function dropEmptySections(html) {
  const parts = html.split(/(?=<h2[\s>])/);
  return parts.filter((p) => {
    if (!p.startsWith('<h2')) return true;
    const rest = p.replace(/<h2[\s\S]*?<\/h2>/, '').replace(/<[^>]+>/g, '').trim();
    return rest.length > 0;
  }).join('');
}

export function frontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  return { data: yaml.load(m[1]) || {}, body: m[2] };
}

export function readingTime(md) {
  const words = md.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
