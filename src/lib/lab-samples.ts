const escapeMarker = (id: string) => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function sampleSection(source: string, id: string) {
  const marker = escapeMarker(id);
  const section = source.match(new RegExp(`/\\* sample: ${marker} \\*/([\\s\\S]*?)/\\* end sample \\*/`));
  if (!section) throw new Error(`Missing sample section ${id}`);
  return section[1].trim();
}

export function reducedMotionCSS() {
  return `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .001ms;
    transition-duration: .001ms;
  }
}`;
}

export function standaloneCSS(siteCSS: string) {
  const tokens = siteCSS.match(/:root \{[\s\S]*?\n\}/)?.[0];
  const darkTokens = siteCSS.match(/html\[data-theme="dark"\] \{[\s\S]*?\n\}/)?.[0];
  if (!tokens || !darkTokens) throw new Error('Missing global CSS tokens');
  return `${tokens}
${darkTokens}
*, *::before, *::after { box-sizing: border-box; }
body { margin: 12px; background: var(--canvas); color: var(--ink); font: 16px/1.5 var(--font); }
h2, h3, p { margin: 0; }
button, input { font: inherit; }
button { cursor: pointer; }
:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.button { min-height: 44px; padding: 6px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--canvas); color: var(--ink); }
.button.primary { background: var(--ink); color: var(--canvas); }
.button.compact { min-height: 36px; font-size: .78rem; }
.lab-demo { min-width: 0; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--canvas-inset); }
.lab-stage { min-height: 158px; display: grid; place-items: center; padding: 12px; position: relative; isolation: isolate; }
.lab-stage-dark { color: var(--ink); border-radius: 7px; }
.lab-control-row, .lab-controls { display: flex; flex-wrap: wrap; gap: 8px; }
.lab-controls label { display: grid; flex: 1 1 90px; font-size: .75rem; }
.lab-controls input { width: 100%; accent-color: var(--ink); }
.mono, output { font-family: var(--mono); }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`;
}

export function standaloneDocument(title: string, html: string, css: string, js: string) {
  const safeTitle = title.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  return `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>
${css}
</style>
<main>${html}</main>
<script>
{
  const theme = matchMedia('(prefers-color-scheme: dark)');
  const sync = () => { document.documentElement.dataset.theme = theme.matches ? 'dark' : 'light'; };
  theme.addEventListener('change', sync);
  sync();
}
${js}
</script>
</html>`;
}
