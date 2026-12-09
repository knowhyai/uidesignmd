import type { TechniqueSlug } from './mcp-techniques.ts';

type Frame = {
  canvas: string;
  wireframe: string;
  safeZones: string[];
  html: string;
  css: string;
};
type Surface = {
  id: string;
  tool: `design_${string}`;
  label: string;
  zh: string;
  description: string;
  goal: string;
  system: string;
  crafts: readonly TechniqueSlug[];
  option: string;
  hierarchy: string[];
  typography: string[];
  spacing: string[];
  antiSlop: string[];
  frames: Record<string, Frame>;
};

const docsBody = `<article class="panel craft-prose">
  <h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p>
  <section id="steps"><h2>{{next}}</h2><ol><li>{{specific}}</li></ol>
    <aside aria-label="{{note}}">{{note}}: {{specific}}</aside>
    <pre tabindex="0"><code>npm run build</code></pre>
  </section>
</article>`;
const purchase = `<section class="panel craft-state"><h2>{{summary}}</h2>
  <dl><dt>{{price}}</dt><dd>{{amount}}</dd><dt>{{refund}}</dt><dd><a href="#refund-details">{{refund}}</a></dd></dl>
  <p id="refund-details">{{terms}}</p>
</section>`;
const mobileContents = `<header class="compact craft-raised"><span>{{product}}</span></header>
<div class="layout"><section class="panel craft-state"><h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p><ul><li>{{specific}}</li></ul></section>
  <aside class="panel secondary" aria-label="{{details}}"><h2>{{details}}</h2><p>{{next}}</p></aside>
</div>
<footer class="actions"><button class="craft-press" type="button">{{action}}</button></footer>`;
const mobileBase = `
.compact { display: flex; align-items: center; min-block-size: 48px; padding: 0 16px; }
.layout { display: grid; gap: 16px; padding: 16px; min-inline-size: 0; }
.actions { position: sticky; inset-block-end: 0; padding: 8px 16px max(8px, env(safe-area-inset-bottom)); background: var(--surface-bg); }
.actions button { inline-size: 100%; }`;

const extensionPopup = `<section class="popup craft-state"><header class="craft-raised"><h1 class="craft-heading">{{title}}</h1></header>
  <p class="context">{{specific}}</p><p role="status">{{status}}</p>
  <footer><button class="craft-press" type="button">{{action}}</button></footer>
</section>`;
const extensionOverlay = `<section class="overlay panel craft-raised" aria-label="{{title}}">
  <h1 class="craft-heading">{{title}}</h1><p>{{specific}}</p>
  <button class="craft-press" type="button">{{action}}</button>
  <button class="secondary" type="button">{{close}}</button>
</section>`;

const slideBodies = {
  cover: '<h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p><footer>{{specific}}</footer>',
  agenda: '<h1 class="craft-heading">{{title}}</h1><ol><li>{{specific}}</li><li>{{next}}</li><li>{{summary}}</li></ol>',
  'data-chart': '<h1 class="craft-heading">{{title}}</h1><figure class="panel craft-state data-frame"><figcaption>{{summary}}</figcaption><div role="img" aria-label="{{source}}"><p>{{specific}}</p></div></figure><footer>{{source}}</footer>',
  'two-column-compare': '<h1 class="craft-heading">{{title}}</h1><div class="columns"><section class="panel"><h2>{{current}}</h2><p>{{specific}}</p></section><section class="panel"><h2>{{next}}</h2><p>{{intro}}</p></section></div>',
  timeline: '<h1 class="craft-heading">{{title}}</h1><ol class="timeline"><li>{{current}}</li><li>{{next}}</li><li>{{summary}}</li></ol>',
  'quote-takeaway': '<h1 class="craft-heading">{{title}}</h1><figure><blockquote>{{quote}}</blockquote><figcaption>{{source}}</figcaption></figure>',
};
export const slideTypes = Object.keys(slideBodies) as (keyof typeof slideBodies)[];
export function slideMarkup(type: typeof slideTypes[number]) {
  return `<article class="slide craft-state"><div class="slide-safe">${slideBodies[type]}</div></article>`;
}

const slideFrame = (width: number, height: number, ratio: string): Frame => ({
  canvas: `${width}×${height}px export canvas (${ratio}), with a fluid, proportional viewport preview.`,
  wireframe: '[64px outer margin] → [headline / takeaway] → [one evidence block] → [source if needed].',
  safeZones: ['Keep 64px inside every edge at export size.', 'Use no more than 3 bullets or 1 chart with one annotated data series. Trim copy before shrinking text.'],
  html: slideMarkup('cover'),
  css: `.slide { inline-size: 100%; max-inline-size: ${width}px; aspect-ratio: ${width} / ${height}; container-type: inline-size; background: var(--surface-card); color: var(--surface-card-ink); }
.slide-safe { padding: calc(6400cqi / ${width}); display: grid; gap: 2cqi; }
.slide h1 { font-size: 4.4cqi; line-height: 1.1; }
.slide .data-frame { min-block-size: 24cqi; }
.slide h2 { font-size: 2.8cqi; }
.slide p, .slide li, .slide blockquote { font-size: 2.1cqi; line-height: 1.32; }
.slide footer, .slide figcaption { font-size: 1.4cqi; }
.slide .columns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2cqi; }
.timeline { display: flex; gap: 2cqi; flex-wrap: wrap; }`,
});

const socialMarkup = `<figure class="graphic craft-spotlight"><div class="graphic-safe">
  <p class="eyebrow">{{product}}</p><h1 class="craft-heading">{{title}}</h1>
  <p>{{specific}}</p><figcaption>{{source}}</figcaption>
</div></figure>`;
const graphicFrame = (width: number, height: number, label: string, safe: string, crop: string, padding: number, centralWidth = width): Frame => ({
  canvas: `${width}×${height}px (${label}). Export at source dimensions; scale only the preview.`,
  wireframe: '[small source/series label] → [one dominant headline] → [single visual or supporting line] → [source].',
  safeZones: [safe, crop],
  html: socialMarkup,
  css: `.graphic { margin: 0; inline-size: 100%; max-inline-size: ${width}px; aspect-ratio: ${width} / ${height}; container-type: inline-size; display: grid; align-content: center; background-color: var(--surface-card); color: var(--surface-card-ink); }
.graphic-safe { display: grid; max-inline-size: 100%; gap: 2cqi; padding: calc(${padding * 100}cqi / ${width}); }
.graphic h1 { inline-size: min(100%, calc(${centralWidth * 100}cqi / ${width})); margin-inline: auto; text-align: center; font-size: clamp(1rem, 6.6cqi, 5rem); line-height: 1.1; }
.graphic p, .graphic figcaption { font-size: clamp(.75rem, 2.45cqi, 1.8rem); }`,
});

export const surfaceSpecs: readonly Surface[] = [
  {
    id: 'saas-landing', tool: 'design_saas_landing', label: 'SaaS landing', zh: 'SaaS 落地页',
    description: 'Lead with verifiable proof, an interactive product demo, and a clear pricing or conversion path.',
    goal: 'Help product engineers explore a real issue triage demo',
    system: 'linear.app', crafts: ['hairline-specular-border', 'controlled-spotlight', 'zero-cls-states'], option: 'conversion',
    hierarchy: ['Hero: audience + specific outcome + one primary CTA', 'Verified trust strip with linked sources', 'Interactive product frame with real task preloaded', 'Pricing thresholds and conversion path'],
    typography: ['H1 44–64px desktop / 32–40px mobile, at most 2 lines on desktop.', 'Lead 17–20px at ≤55ch; proof and pricing metadata 14–16px.'],
    spacing: ['Hero gutters 24px mobile / 40px desktop, split gap 40px.', 'Separate hero, proof, demo and pricing with 32–64px section rhythm.'],
    antiSlop: ['Show actual product UI and a named task. Use only approved logos and documented outcomes.', 'Remove invented counters, fake testimonials and competing gradient CTAs.'],
    frames: {
      demo: {
        canvas: '1440px desktop, 1200px max content, 960px hero split, 390px mobile.',
        wireframe: '[Outcome + evidence + demo CTA] | [live demo frame] → [verified trust strip] → [pricing].',
        safeZones: ['Keep a 44px CTA and the real demo trigger within the first 650px at 1440px.', 'On mobile keep a short proof cue and CTA before the demo; reserve the demo aspect ratio.'],
        html: `<section class="hero-grid"><div class="craft-prose"><h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p><a class="primary craft-press" href="#demo">{{action}}</a></div>
  <section id="demo" class="panel demo craft-state" aria-labelledby="demo-title"><h2 id="demo-title">{{demo}}</h2>
    <label for="demo-task">{{specific}}</label><select id="demo-task"><option>{{current}}</option><option>{{next}}</option></select>
    <output for="demo-task" role="status">{{current}}</output>
  </section></section>
<section class="trust" aria-label="{{proof}}"><h2>{{proof}}</h2><p>{{source}}</p></section>
<section class="panel" id="pricing"><h2>{{price}}</h2><p>{{terms}}</p></section>`,
        css: `.hero-grid { display: grid; gap: 24px; padding-block: 32px; }
.demo { aspect-ratio: 16 / 9; }
.trust { margin-block: 24px; }
@media (min-width: 960px) { .hero-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 40px; align-items: center; } }`,
      },
      pricing: {
        canvas: '1440px desktop, 1160px max content, 768px tier grid, 390px mobile.',
        wireframe: '[Outcome + compare CTA] → [verified proof] → [tier summary + demo link] → [plan details].',
        safeZones: ['Keep price interval, limits and taxes near the tier action.', 'Reserve the same media space for the demo after switching tiers.'],
        html: `<header class="craft-prose"><h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p><a class="primary craft-press" href="#tiers">{{action}}</a></header>
<section class="trust"><h2>{{proof}}</h2><p>{{source}}</p></section>
<section id="tiers" class="tiers"><article class="panel"><h2>{{price}}</h2><p>{{terms}}</p></article>
  <details class="panel craft-state"><summary>{{demo}}</summary><p>{{specific}}</p></details></section>`,
        css: '.trust, .tiers { margin-block: 24px; }\n.tiers { display: grid; gap: 16px; }\n@media (min-width: 768px) { .tiers { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      },
    },
  },
  {
    id: 'tool-workbench', tool: 'design_tool_workbench', label: 'Tool workbench', zh: '工具工作台',
    description: 'Put a usable tool first with preloaded input, adjacent output, and tactile copy or export.',
    goal: 'Format JSON from a preloaded example', system: 'vercel', crafts: ['tactile-clay-press', 'cjk-latin-rhythm', 'zero-cls-states'], option: 'inputMode',
    hierarchy: ['Compact header naming the transformation', 'Input and output consoles with example already loaded', 'Run, copy and export actions at the respective console', 'Inline parsing/status feedback'],
    typography: ['18–26px title, 14–16px accessible controls, 14px monospace code.', 'Keep wrapping configurable for code and avoid line-number jitter.'],
    spacing: ['12px control gap, 16px pane padding, 24px outside gutters.'],
    antiSlop: ['Let the first interaction happen in three seconds; skip the marketing hero and blank preview.', 'Treat copy/export as real actions with confirmation, use only one prominent Run button.'],
    frames: {
      text: {
        canvas: '1440px desktop or 390px mobile; equal panes at ≥768px.',
        wireframe: '[Tool name] → [Sample input / Run] | [Output / Copy / Export] → [Status].',
        safeZones: ['No sticky footer over text selection or soft keyboard. Contain long code in its own scroller.'],
        html: `<header><h1 class="craft-heading">{{title}}</h1></header>
<div class="console"><form class="panel"><label for="source">{{input}}</label>
  <textarea id="source" rows="6" spellcheck="false">{"ready":true}</textarea><button class="craft-press" type="submit">{{action}}</button>
</form><section class="panel craft-state" aria-labelledby="output-title">
  <h2 id="output-title">{{output}}</h2><pre tabindex="0"><code id="formatted-json">{
  "ready": true
}</code></pre><div class="row"><button class="secondary" id="copy-result" type="button">{{copy}}</button><button class="secondary" id="export-result" type="button">{{export}}</button></div><p role="status" id="formatter-status">{{status}}</p>
</section></div>`,
        css: '.console { display: grid; gap: 16px; }\ntextarea { inline-size: 100%; }\npre { overflow: auto; min-block-size: 8rem; }\n@media (min-width: 768px) { .console { grid-template-columns: repeat(2, minmax(0, 1fr)); } }',
      },
      file: {
        canvas: '1440px desktop / 390px mobile; 2:3 intake-to-preview split at ≥900px.',
        wireframe: '[Pick file + sample input / Run] | [Preloaded preview + Export] → [Parsing status].',
        safeZones: ['Use a real file input in addition to any drop target. Reserve 16:9 preview space.'],
        html: `<h1 class="craft-heading">{{title}}</h1><div class="console"><form class="panel"><label for="file">{{input}}</label><input id="file" type="file">
  <p>{{demo}}</p><button class="craft-press" type="button">{{action}}</button></form>
<section class="panel craft-state"><h2>{{output}}</h2><figure class="sample"><figcaption>{{specific}}</figcaption></figure><button class="secondary" type="button">{{export}}</button><p role="status">{{status}}</p></section></div>`,
        css: '.console { display: grid; gap: 16px; }\n.sample { aspect-ratio: 16 / 9; margin: 0; }\n@media (min-width: 900px) { .console { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); } }',
      },
    },
  },
  {
    id: 'dashboard-console', tool: 'design_dashboard_console', label: 'Dashboard console', zh: '数据控制台',
    description: 'Plan a dense B2B console with KPI cards, filters, accessible data tables, and stable states.',
    goal: 'Review incidents and filter the incident queue', system: 'clickhouse', crafts: ['cjk-latin-rhythm', 'zero-cls-states', 'hairline-specular-border'], option: 'density',
    hierarchy: ['Persistent navigation rail and context topbar', '2–4 comparable KPI cards with units and time windows', 'Filter/search rail', 'Captioned table with sorting and distinct loading, empty, and error states'],
    typography: ['Table copy 14px and tabular-nums for values; right align numeric columns.', 'Heading 24px, KPI value 24–32px, show units and status words.'],
    spacing: ['Navigation 224px, topbar 56px, 16px workspace gutter and 12px card gap.'],
    antiSlop: ['Skip ornamental gauges, fake traffic curves, and colored dots without labels.', 'Preserve filter context on errors and expose clear-filters and retry actions.'],
    frames: Object.fromEntries(['dense', 'comfortable'].map((density, index) => [density, {
      canvas: `1440px workspace with 224px rail from 1024px, 56px topbar, ${index ? 56 : 44}px minimum rows.`,
      wireframe: '[Rail] | [Context topbar → KPI strip → filter rail → dense table/status].',
      safeZones: ['Keep table overflow inside a named, keyboard-focusable region.', 'Reserve KPIs and expected row space during loading. Keep the filter controls visible on error.'],
      html: `<div class="dashboard"><nav class="panel rail" aria-label="{{navigation}}"><a href="#records">{{details}}</a></nav>
  <section class="workspace"><header class="topbar craft-raised"><h1 class="craft-heading">{{title}}</h1></header>
    <div class="kpi panel"><h2>{{summary}}</h2><p class="craft-number">{{amount}}</p></div>
    <form class="row"><label for="filter">{{filter}}</label><input id="filter" type="search"><button type="button" class="craft-press">{{action}}</button></form>
    <section id="records" class="panel craft-state" aria-labelledby="record-heading">
      <h2 id="record-heading">{{details}}</h2><div class="table-wrap" role="region" aria-label="{{details}}" tabindex="0">
        <table><caption>{{specific}}</caption><thead><tr><th scope="col">{{item}}</th><th scope="col">{{statusLabel}}</th><th scope="col">{{amountLabel}}</th></tr></thead><tbody><tr><th scope="row">{{demo}}</th><td>{{status}}</td><td class="craft-number">{{amount}}</td></tr></tbody></table>
      </div><p role="status">{{status}}</p><div data-state="loading" hidden><div class="skeleton" aria-hidden="true"></div></div><div data-state="empty" hidden><p>{{empty}}</p><button type="button">{{reset}}</button></div><div data-state="error" hidden><p>{{error}}</p><button type="button">{{retry}}</button></div>
    </section>
  </section>
</div>`,
      css: `.dashboard, .workspace { display: grid; gap: 16px; min-inline-size: 0; }
.topbar { min-block-size: 56px; }
.skeleton { min-block-size: 132px; background: repeating-linear-gradient(var(--surface-card) 0 40px, var(--surface-line) 40px 44px); }
.table-wrap { overflow-x: auto; }
table { inline-size: 100%; border-collapse: collapse; }
th, td { block-size: ${index ? 56 : 44}px; padding-inline: 12px; text-align: start; border-block-end: 1px solid var(--surface-line); }
th:last-child, td:last-child { text-align: end; }
@media (min-width: 1024px) { .dashboard { grid-template-columns: 224px minmax(0, 1fr); } }`,
    }])),
  },
  {
    id: 'editorial-docs', tool: 'design_editorial_docs', label: 'Editorial & docs', zh: '文章与文档',
    description: 'Build readable editorial or documentation layouts with a TOC rail and multilingual type.',
    goal: 'Explain how to install a command-line application', system: 'mintlify', crafts: ['editorial-measure', 'cjk-latin-rhythm', 'paper-grain'], option: 'format',
    hierarchy: ['Title with reading or task context', 'Equivalent inline/mobile TOC and desktop rail', 'H2 narrative sections and H3 subsections', 'Labeled callouts, scrollable code, and next-step links'],
    typography: ['62–72ch Latin measure, 34–40ic CJK measure, body 17–18px.', 'Use 1.55 Latin and ≥1.65 CJK/Arabic leading, and apply negative tracking only to Latin display headings.'],
    spacing: ['Use 16px paragraph intervals, 32px section breaks and 32px TOC gutter.'],
    antiSlop: ['Use task-oriented section names and real commands. Avoid a giant hero before the article.', 'Color supplements callout labels and code syntax. Avoid card grids for continuous prose.'],
    frames: {
      guide: {
        canvas: '1200px max wrapper with a 208px TOC at ≥1024px; single reading column at 390px.',
        wireframe: '[TOC] | [Title → summary → steps → callout → code sample].',
        safeZones: ['Give anchor headings enough scroll margin. Keep prose centered and code overflow local.'],
        html: `<div class="editorial"><nav class="toc" aria-label="{{contents}}"><a href="#steps">{{next}}</a></nav>${docsBody}</div>`,
        css: '.editorial { display: grid; gap: 24px; }\narticle { max-inline-size: 68ch; }\narticle:lang(zh), article:lang(ja) { max-inline-size: 38ic; }\narticle h2 { scroll-margin-block-start: 4rem; }\npre { overflow-x: auto; }\n@media (min-width: 1024px) { .editorial { grid-template-columns: 208px minmax(0, 1fr); } .toc { position: sticky; inset-block-start: 24px; align-self: start; } }',
      },
      article: {
        canvas: '1120px max wrapper, 68ch text column, optional 180px context rail at ≥1000px.',
        wireframe: '[Heading and dek] → [reading column] | [source / contents rail].',
        safeZones: ['Keep long quotes and code in the reading column, with scrollable code at narrow widths.'],
        html: `<div class="editorial">${docsBody}<aside class="toc" aria-label="{{contents}}"><a href="#steps">{{next}}</a><p>{{source}}</p></aside></div>`,
        css: '.editorial { display: grid; gap: 24px; }\narticle { max-inline-size: 68ch; }\narticle:lang(zh), article:lang(ja) { max-inline-size: 38ic; }\npre { overflow-x: auto; }\n@media (min-width: 1000px) { .editorial { grid-template-columns: minmax(0, 1fr) 180px; } }',
      },
    },
  },
  {
    id: 'directory-catalog', tool: 'design_directory_catalog', label: 'Directory & catalog', zh: '目录与资源库',
    description: 'Compose a faceted, scannable catalog with comparable live previews and crawlable pagination.',
    goal: 'Browse a collection of UI components by category', system: 'figma', crafts: ['bento-grid', 'zero-cls-states', 'hairline-specular-border'], option: 'view',
    hierarchy: ['Search with result count and sort', 'Facet groups with clear-all control', 'Comparable preview cards with at most 2 visible tags each', 'Server-rendered numbered pagination anchors'],
    typography: ['Card heading 16–18px and preview labels 14px. Clamp summaries to 2–3 lines.', 'Use tabular counts, meaningful link text and descriptive preview labels.'],
    spacing: ['216px filter rail from desktop breakpoint; 16px card gutters; cards reserve 16:9 media.'],
    antiSlop: ['Show a tangible mini-preview for each entry, keep tags sparse, and keep filters shareable.', 'Provide crawlable page links and never rely solely on scroll-triggered pagination.'],
    frames: Object.fromEntries(['grid', 'list'].map((view) => [view, {
      canvas: `1440px desktop / 390px mobile; 216px filters at 980px; ${view === 'grid' ? '2–3 cards per row at 768px and above' : 'one row per result'}.`,
      wireframe: '[Search / count / sort] → [Facet rail] | [Preview results] → [Pagination].',
      safeZones: ['Keep filters accessible above the results below 980px. Reserve preview dimensions and preserve focus on filtered results.'],
      html: `<h1 class="craft-heading">{{title}}</h1><form class="row" role="search"><label for="catalog-query">{{filter}}</label><input type="search" id="catalog-query" name="q"><button class="craft-press" type="button">{{action}}</button></form>
<div class="catalog"><aside class="panel"><h2>{{filters}}</h2><label><input type="checkbox"> {{example}}</label></aside>
  <section class="panel craft-state"><h2>{{output}}</h2><p role="status">{{status}}</p>
    <ul class="results"><li class="panel"><details open><summary>{{demo}}</summary><pre class="preview">{{specific}}</pre></details><h3><a href="?item=example">{{item}}</a></h3><p>{{example}}</p></li></ul>
    <nav aria-label="{{pages}}"><a href="?page=1" aria-current="page">1</a> <a href="?page=2">2</a></nav>
  </section>
</div>`,
      css: `.catalog { display: grid; gap: 16px; }
.results { display: grid; gap: 16px; padding: 0; list-style: none; }
.preview { aspect-ratio: 16 / 9; white-space: pre-wrap; }
@media (min-width: 980px) { .catalog { grid-template-columns: 216px minmax(0, 1fr); } }${view === 'grid' ? '\n@media (min-width: 768px) { .results { grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); } }' : ''}`,
    }])),
  },
  {
    id: 'commerce-checkout', tool: 'design_commerce_checkout', label: 'Commerce & checkout', zh: '定价与结账',
    description: 'Design transparent tiers or digital checkout with a clear price, purchase terms, and refund access.',
    goal: 'Help buyers understand the total and refund terms before purchasing a download',
    system: 'stripe', crafts: ['color-60-30-10', 'cjk-latin-rhythm', 'zero-cls-states'], option: 'stage',
    hierarchy: ['Product or plan and what is included', 'Price, renewal, fees, and refund treatment', 'Purchase details or plan selector', 'One high-contrast CTA and explicit next step'],
    typography: ['Price 28–40px with tabular digits, billing interval adjacent at ≥16px.', 'Terms remain readable at 15–16px with descriptive links.'],
    spacing: ['20–24px cards, 24px desktop column gap, and 12px field rhythm.'],
    antiSlop: ['Do not precheck add-ons or hide fees, cancellation, or refunds.', 'No fake countdowns, misleading strike-through pricing, or supposed trust badges without proof.'],
    frames: {
      checkout: {
        canvas: '1080px max desktop container; single column at 390px, 3:2 split at ≥900px.',
        wireframe: '[Checkout identity] → [Order total and terms] | [Email → next-step CTA].',
        safeZones: ['Show total, currency and terms before the button in DOM order.', 'Use 44px minimum touch targets and inline validation; reserve room for multiple error lines.'],
        html: `<h1 class="craft-heading">{{title}}</h1><div class="checkout">${purchase}<form class="panel"><h2>{{details}}</h2>
  <label for="email">{{email}}</label><input id="email" name="email" type="email" autocomplete="email" required>
  <button type="button" class="craft-press">{{action}}</button><p role="status">{{status}}</p></form></div>`,
        css: '.checkout { display: grid; gap: 24px; }\nform { display: grid; gap: 12px; align-content: start; }\ndd { font-variant-numeric: tabular-nums; }\n@media (min-width: 900px) { .checkout { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); } }',
      },
      pricing: {
        canvas: '1160px comparison canvas, 2–3 tiers from 768px, single column at 390px.',
        wireframe: '[Value and billing cadence] → [Comparable plans → refund terms] → [Final plan CTA].',
        safeZones: ['Align comparable benefits and keep the renewal cadence with the price on narrow screens.'],
        html: `<h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p><div class="plans">
  <article class="panel"><h2>{{current}}</h2><p>{{specific}}</p></article>${purchase}</div>
<a class="primary craft-press" href="#terms">{{action}}</a><section id="terms"><h2>{{refund}}</h2><p>{{terms}}</p></section>`,
        css: '.plans { display: grid; gap: 16px; margin-block: 16px; }\n@media (min-width: 768px) { .plans { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: stretch; } }',
      },
    },
  },
  {
    id: 'responsive-mobile-ipad', tool: 'design_responsive_mobile_ipad', label: 'Mobile & iPad', zh: '手机与 iPad',
    description: 'Plan 390px phone ergonomics and 768–1024px iPad portrait and landscape layouts together.',
    goal: 'Make an item list and detail view usable with one hand on phones and in iPad split view',
    system: 'apple', crafts: ['tactile-clay-press', 'zero-cls-states', 'hairline-specular-border'], option: 'tabletLayout',
    hierarchy: ['Compact 48–56px header', 'Primary content and thumb-zone action on phone', 'iPad master/detail or main/content rail', 'Persistent context with accessible focus order'],
    typography: ['17px mobile base, 24–32px title, use 1.5–1.65 body line-height.', 'Keep label sizes stable across portrait and landscape.'],
    spacing: ['16px mobile gutters, 20px tablet gutters, 44px minimum tap targets and 8px tap gaps.'],
    antiSlop: ['Treat iPad portrait and split windows as actual layouts, not stretched phones.', 'Do not rely on hidden swipes or bottom tabs that become unreachable under a keyboard.'],
    frames: Object.fromEntries(['master-detail', 'content-rail'].map((layout, index) => [layout, {
      canvas: '390×844px phone; 768×1024px iPad portrait; 1024×768px landscape; collapse rails below 768px.',
      wireframe: index ? 'Phone [Header → Content → Context → Bottom action]; iPad [Content | Context rail].' : 'Phone [Header → List → Detail → Bottom action]; iPad [Master list | Detail].',
      safeZones: ['Compact header ≤56px at default text size; let it grow for text zoom.', 'Use safe-area-inset-bottom for the thumb-zone action and test with iPad window resized below 768px.', 'Reserve the action bar’s space and check the virtual keyboard, zoom, and landscape.'],
      html: mobileContents,
      css: `${mobileBase}
@media (min-width: 768px) { .layout { grid-template-columns: ${index ? 'minmax(0, 1fr) 216px' : '248px minmax(0, 1fr)'}; padding: 20px; } .actions button { inline-size: auto; } }
@media (min-width: 1024px) and (orientation: landscape) { .layout { grid-template-columns: ${index ? 'minmax(0, 1fr) 280px' : '312px minmax(0, 1fr)'}; } }`,
    }])),
  },
  {
    id: 'browser-extension-ui', tool: 'design_browser_extension_ui', label: 'Browser extension', zh: '浏览器扩展',
    description: 'Design Chrome or Edge popup, side panel, options page, or Shadow DOM content overlay.',
    goal: 'Capture the current tab title and copy it', system: 'raycast',
    crafts: ['hairline-specular-border', 'tactile-clay-press', 'zero-cls-states'], option: 'mode',
    hierarchy: ['Current-tab or permissions context', 'One immediate primary action', 'Local feedback with error recovery', 'Settings or secondary controls only where needed'],
    typography: ['14–16px body, 17–20px heading; wrap long URLs or host names.', 'Use system UI typography with CJK/Arabic fallbacks by locale.'],
    spacing: ['12–16px padding, 8px control gap, and reachable 44px primary action.'],
    antiSlop: ['Use the browser panel for repeated work and settings page for configuration.', 'Avoid a marketing hero, full website navigation, or permission requests before the feature requires them.'],
    frames: {
      popup: {
        canvas: '360–420px wide × 560px maximum; default 380×560px popup, single-screen at default zoom.',
        wireframe: '[Extension name] → [Current tab context] → [Task/result] → [Primary action].',
        safeZones: ['Use ≤16px edges and reserve a 48px action row. Give text overflow wrapping and allow local vertical scrolling for zoom or long content.'],
        html: extensionPopup,
        css: '.popup { inline-size: min(100%, 380px); max-block-size: 560px; overflow: auto; display: grid; gap: 12px; margin-inline: auto; }\n.context { overflow-wrap: anywhere; }',
      },
      'side-panel': {
        canvas: '320–400px wide side panel; 360px reference rail; follow browser viewport height.',
        wireframe: '[Rail header] → [Current tab summary] → [Scrollable task list] → [Persistent local action].',
        safeZones: ['Keep scroll in the rail, provide visible keyboard focus and avoid horizontal panes.'],
        html: `<section class="side-panel craft-state"><header class="craft-raised"><h1 class="craft-heading">{{title}}</h1><p>{{specific}}</p></header>
<div class="list panel" tabindex="0" role="region" aria-label="{{details}}"><ul><li>{{current}}</li><li>{{next}}</li></ul></div>
<footer><button class="craft-press" type="button">{{action}}</button><p role="status">{{status}}</p></footer></section>`,
        css: '.side-panel { inline-size: min(100%, 400px); min-block-size: calc(100dvh - 32px); display: grid; grid-template-rows: auto minmax(0, 1fr) auto; gap: 12px; }\n.list { overflow: auto; }',
      },
      options: {
        canvas: '720px settings sheet with 390px narrow viewport fallback; settings groups become single-column below 640px.',
        wireframe: '[Settings title] → [Preferences] → [Permissions and privacy] → [Save/status].',
        safeZones: ['Keep label and input associated, show browser-managed permission separately, and expose save/error status.'],
        html: `<section class="options panel"><h1 class="craft-heading">{{title}}</h1><form>
  <fieldset><legend>{{details}}</legend><label><input type="checkbox" name="showPreview"> {{demo}}</label></fieldset>
  <p>{{terms}}</p><button class="craft-press" type="button">{{action}}</button><p role="status">{{status}}</p>
</form></section>`,
        css: '.options { max-inline-size: 720px; margin-inline: auto; }\nfieldset { min-inline-size: 0; }\nform { display: grid; gap: 16px; }',
      },
      'content-overlay': {
        canvas: 'Floating 320px widget with 16px viewport inset and flexible width at narrow or zoomed viewports.',
        wireframe: '[Host document] + [Shadow DOM widget: Context → Action / Dismiss].',
        safeZones: ['Mount an isolated shadow root; reset inherited typography, colors and custom properties on the host.', 'Keep a 16px viewport inset on narrow screens and reserve host content space around the launcher. Restore focus on dismissal.'],
        html: extensionOverlay,
        css: ':host { all: initial !important; display: block !important; position: fixed !important; inset: auto 16px 16px auto !important; inline-size: min(320px, calc(100vw - 32px)) !important; z-index: 20 !important; }\n:host([hidden]) { display: none !important; }\n.overlay { inline-size: 100%; max-block-size: calc(100dvh - 32px); overflow: auto; }',
      },
    },
  },
  {
    id: 'desktop-app-ui', tool: 'design_desktop_app_ui', label: 'Desktop app', zh: '桌面应用',
    description: 'Plan resizable Electron, Tauri or macOS panes, native titlebar clearance, and a command palette.',
    goal: 'Edit documents in a three-pane macOS desktop workspace', system: 'raycast',
    crafts: ['hairline-specular-border', 'origin-popover-motion', 'darkroom-elevation'], option: 'panes',
    hierarchy: ['Native titlebar clearance and draggable region', 'Left navigation / center editor / optional right inspector', 'Resizable rails with keyboard equivalents', 'Searchable Cmd+K command palette'],
    typography: ['14–16px workspace text, 20–24px document heading, keyboard hints using kbd.', 'Use platform UI font plus a mono stack for symbols and shortcuts.'],
    spacing: ['72px leading traffic-light inset; 44px toolbar; centre min 320px; 16px panel padding.'],
    antiSlop: ['Use desktop workspace density and real commands. Keep controls out of the drag region.', 'Respect native window controls and provide explicit resizing and palette escape/focus semantics.'],
    frames: Object.fromEntries(['three', 'two'].map((panes, index) => [panes, {
      canvas: index ? '1280×800px reference, 240px left rail, 320px minimum editor; stack controls below 660px.' : '1440×900px reference with 240px and 280px rails; right inspector moves below editor under 1000px.',
      wireframe: index ? '[Native titlebar / Cmd+K] → [240px nav | Editor].' : '[Native titlebar / Cmd+K] → [240px nav | Editor | 280px inspector].',
      safeZones: ['Keep logical leading 72px clearance on macOS; set the actual native inset side when the app is RTL.', 'Give keyboard/pointer users a resize alternative and preserve Escape, Cmd+K (Ctrl+K where appropriate), and focus restoration.'],
      html: `<header class="titlebar craft-raised"><button type="button" popovertarget="commands">{{commands}} <kbd>⌘ K</kbd></button></header>
<div class="workspace"><nav class="panel rail" aria-label="{{navigation}}"><label for="nav-size">{{navigationWidth}}</label><input id="nav-size" type="range" min="160" max="360" value="240"><a href="#editor">{{details}}</a></nav>
<section id="editor" class="panel craft-state"><h1 class="craft-heading">{{title}}</h1><p>{{intro}}</p></section>${index ? '' : '<aside class="panel secondary"><h2>{{details}}</h2><p>{{specific}}</p></aside>'}</div>
<div id="commands" popover class="panel craft-popover" role="dialog" aria-label="{{commands}}"><label for="command-search">{{filter}}</label><input id="command-search" autofocus type="search"><button type="button" popovertarget="commands" popovertargetaction="hide">{{close}}</button></div>`,
      css: `.titlebar { padding-inline-start: 72px; min-block-size: 44px; -webkit-app-region: drag; }
.titlebar button { -webkit-app-region: no-drag; }
.workspace { display: grid; gap: 8px; }
@media (min-width: 660px) { .workspace { grid-template-columns: var(--nav-width, 240px) minmax(0, 1fr); } }${index ? '' : '\n@media (min-width: 1000px) { .workspace { grid-template-columns: var(--nav-width, 240px) minmax(0, 1fr) 280px; } }'}`,
    }])),
  },
  {
    id: 'slide-deck-ppt', tool: 'design_slide_deck_ppt', label: 'Presentation deck', zh: '幻灯片',
    description: 'Lay out PPT or HTML slide frames with one idea per slide and export-safe typography.',
    goal: 'Present one recommendation and its supporting evidence per slide',
    system: 'apple', crafts: ['editorial-measure', 'cjk-latin-rhythm', 'color-60-30-10'], option: 'aspectRatio',
    hierarchy: ['Main takeaway as the headline', 'One visual, comparison, timeline, or quote', 'Short evidence labels', 'Source or attribution in the safe area'],
    typography: ['At 1600px export width: 64–72px title, 28–34px body, ≥22px labels.', 'Embed fonts where allowed, keep locale fallback, and verify slides at presentation distance.'],
    spacing: ['64px safe frame on all sides; 24–32px between slide blocks.'],
    antiSlop: ['Keep one idea per slide, cap body to 3 short bullets or 30 words, and use a chart only for a real series.', 'Split oversized content into slides. Fail export if any content crosses the safe area instead of clipping or shrinking the slide to fit.'],
    frames: { '16:9': slideFrame(1600, 900, '16:9'), '4:3': slideFrame(1200, 900, '4:3') },
  },
  {
    id: 'social-graphic-card', tool: 'design_social_graphic_card', label: 'Social graphic', zh: '社交图卡',
    description: 'Build crop-aware social covers and infographics for Xiaohongshu, WeChat, X, LinkedIn, OG, or Instagram.',
    goal: 'Create a share graphic with one headline and one sourced insight', system: 'pinterest',
    crafts: ['cjk-latin-rhythm', 'controlled-spotlight', 'color-60-30-10'], option: 'preset',
    hierarchy: ['One focal hook legible as a thumbnail', 'One supporting visual or evidence line', 'Small brand or series stamp', 'Source and optional notes against a consistent baseline'],
    typography: ['Pair Inter or a system Latin face with Noto Sans CJK SC/JP for mixed title lines.', 'Use 2 headline lines max, optically size punctuation, reserve units with tabular digits.'],
    spacing: ['Use the preset’s safe area, keep 16–32px between blocks at export size and align to one grid.'],
    antiSlop: ['Avoid layered stickers, random gradients, and tiny text from screenshots.', 'Use approved artwork and source any claim. Verify platform crop at thumbnail size.'],
    frames: {
      xiaohongshu: graphicFrame(1080, 1440, 'Xiaohongshu 3:4', 'Keep a 96px inset and the title inside the centre 1080×1080 crop.', 'Check the square preview and keep controls clear of the bottom 180px.', 96),
      wechat: graphicFrame(900, 383, 'WeChat ~2.35:1', 'Use ≥48px horizontal and ≥36px vertical inset.', 'Place the key mark within the centre 383×383 thumbnail crop and preview using the platform editor.', 48, 383),
      'x-linkedin-og': graphicFrame(1200, 630, 'X / LinkedIn / OG', 'Keep headline and logo ≥64px inside all edges.', 'Check centre-cropped previews. Retain the main hook inside the central 630×630 area.', 64, 630),
      'instagram-square': graphicFrame(1080, 1080, 'Instagram 1:1', 'Keep an 84px inset on all sides.', 'Inspect the profile grid preview and keep text inside the central safe area.', 84),
      'instagram-portrait': graphicFrame(1080, 1350, 'Instagram 4:5', 'Keep a 96px inset on all sides.', 'Retain the hook within the centre 1080×1080 square crop.', 96),
    },
  },
];

export type SurfaceSpec = Surface;
export function surfaceUri(surface: string) {
  return `designmd://surfaces/${surface}`;
}
