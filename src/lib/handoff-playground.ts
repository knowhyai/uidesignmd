export function playgroundMarkup(locale: 'en' | 'zh') {
  const zh = locale === 'zh';
  const copy = zh ? {
    title: '卡片样式预览', radius: '圆角', padding: '内边距', contrast: '对比度', standard: '标准', higher: '更高',
    specimen: '报告摘要', body: '调整圆角和内边距，预览会即时更新。', prompt: '实现 Prompt', select: '选中 Prompt',
    direction: '为报告卡片设置 {radius}px 圆角和 {padding}px 内边距。使用{contrast}对比度样式，并保留可见的键盘焦点。',
  } : {
    title: 'Card style preview', radius: 'Corner radius', padding: 'Padding', contrast: 'Contrast', standard: 'Standard', higher: 'Higher',
    specimen: 'Report summary', body: 'Adjust the corners and padding to see the result immediately.', prompt: 'Implementation prompt', select: 'Select prompt',
    direction: 'Use {radius}px corner radius and {padding}px padding on the report card. Apply the {contrast} contrast style and retain visible keyboard focus.',
  };
  const html = `<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${copy.title}</title>
<style>
  :root { color-scheme: light dark; font: 1rem/1.5 system-ui, sans-serif; }
  body { max-inline-size: 50rem; margin: 0 auto; padding: 1rem; }
  h1 { font-size: 1.25rem; margin: 0 0 1rem; }
  main { display: grid; gap: 1rem; }
  @media (min-width: 640px) { main { grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); } }
  label { display: block; margin-block: 0.5rem 0.25rem; }
  input, select, textarea { box-sizing: border-box; inline-size: 100%; font: inherit; }
  input, select, button { min-block-size: 44px; }
  :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  article { border: 1px solid currentColor; }
  article[data-contrast="higher"] { background: CanvasText; color: Canvas; }
  article h2 { font-size: 1rem; margin: 0; }
  article p { margin-block: 0.5rem 0; }
</style>
<h1>${copy.title}</h1>
<main>
  <div>
    <label for="radius">${copy.radius} <output id="radius-value" for="radius"></output></label>
    <input id="radius" type="range" min="0" max="32" value="12">
    <label for="padding">${copy.padding} <output id="padding-value" for="padding"></output></label>
    <input id="padding" type="range" min="8" max="32" value="16">
    <label for="contrast">${copy.contrast}</label>
    <select id="contrast"><option value="standard">${copy.standard}</option><option value="higher">${copy.higher}</option></select>
  </div>
  <div>
    <article id="specimen"><h2>${copy.specimen}</h2><p>${copy.body}</p></article>
    <label for="prompt">${copy.prompt}</label>
    <textarea id="prompt" rows="4" readonly></textarea>
    <button type="button" id="select">${copy.select}</button>
  </div>
</main>
<script>
  const get = (id) => document.getElementById(id);
  const [radius, padding, contrast] = ['radius', 'padding', 'contrast'].map(get);
  const specimen = get('specimen');
  const prompt = get('prompt');
  const direction = ${JSON.stringify(copy.direction)};
  function update() {
    specimen.style.borderRadius = get('radius-value').textContent = radius.value + 'px';
    specimen.style.padding = get('padding-value').textContent = padding.value + 'px';
    specimen.dataset.contrast = contrast.value;
    prompt.value = direction
      .replace('{radius}', radius.value)
      .replace('{padding}', padding.value)
      .replace('{contrast}', contrast.selectedOptions[0].textContent);
  }
  for (const control of [radius, padding, contrast]) control.addEventListener('input', update);
  get('select').addEventListener('click', () => { prompt.focus(); prompt.select(); });
  update();
</script>
</html>`;
  return { filename: 'design-playground.html', html, controls: ['radius', 'padding', 'contrast'], promptTemplate: copy.direction };
}
