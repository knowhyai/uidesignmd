import { expect, test } from 'vitest';
import { auditUiCode } from '../src/lib/ui-code-auditor.ts';
import { callTool, toolList } from '../src/lib/mcp-tools.ts';

const snippet = [
  '<main><div class="wrap"><section data-hero>',
  '<h1>Study run history</h1><h2>Something else</h2>',
  '<a href="/runs" class="primary">View runs</a><button data-primary>Subscribe</button>',
  '</section></div>',
  '<figure><img width="320" height="180" alt="Timeline view"><figcaption>Timeline view.</figcaption></figure>',
  '<p>Lorem ipsum dolor sit amet</p>',
  '<address>123 Main St.</address>',
  '<a href="tel:+1-212-555-0147">Call support</a>',
  '<script>',
  'element.animate([{ opacity: .8 }, { opacity: 1 }]);',
  ...Array.from({ length: 5 }, () => 'canvas.getContext("webgl2");'),
  '</script></main>',
].join('\n');

test('audits supplied delivery clues with actionable line references', () => {
  const { issues } = auditUiCode(snippet, 'html');
  expect(issues.map(({ ruleId, line }) => [ruleId, line])).toEqual(expect.arrayContaining([
    ['hero-focus', 1], ['redundant-image-caption', 5],
    ['placeholder-details', 6], ['placeholder-details', 7], ['placeholder-details', 8],
    ['reduced-motion', 10], ['shader-static-fallback', 11], ['webgl-context-budget', 15],
  ]));
  expect(issues.filter(({ ruleId }) => ruleId === 'reduced-motion')).toHaveLength(1);
});

test('accepts an informative caption, one JSX hero focus, and an explicit motion fallback', () => {
  const { issues, passedChecks } = auditUiCode([
    '<header className="hero"><h1>Billing history</h1><div><button className="primary">Export CSV</button></div></header>',
    '<figure><img alt="Hourly volume chart" width="400" height="200"/><figcaption>Volume peaked just after lunch.</figcaption></figure>',
    '<pre><code>Lorem ipsum and canvas.getContext("webgl") are example patterns.</code></pre>',
    '<div data-static-fallback>Static timeline</div><script>',
    'if (matchMedia("(prefers-reduced-motion: no-preference)").matches) graphic.animate(frames);',
    'canvas.getContext("webgl");',
    '</script>',
  ].join('\n'), 'react-tailwind');
  expect(issues).toEqual([]);
  expect(passedChecks).not.toContain('webgl-context-budget');
});

const name = 'get_browser_gate_checklist';
const read = () => { throw new Error('The browser gate should not read remote assets'); };
const call = async (args) => JSON.parse((await callTool({ name, arguments: args }, read)).content[0].text);

test('returns a deterministic, read-only checklist for all industries with English and Chinese output', async () => {
  const tool = toolList.find((tool) => tool.name === name);
  expect(tool.annotations).toMatchObject({ readOnlyHint: true, openWorldHint: false });
  const sets = [];
  for (const industry of ['software', 'tech', 'gaming', 'product', 'service', 'place']) {
    const en = await call({ industry });
    const zh = await call({ industry, locale: 'zh' });
    expect(en).toEqual(await call({ industry, locale: 'en' }));
    expect(en).toMatchObject({ industry, status: 'not_run', webgl: { maxConcurrentContexts: 4, mobileContexts: 0, reducedMotionContexts: 0 } });
    expect(en.viewports.map(({ width, height }) => [width, height])).toEqual([[1440, 900], [1024, 768], [768, 1024], [390, 844]]);
    expect(zh.viewports.every(({ requiredChecks }) => requiredChecks.length >= 3 && requiredChecks.every((line) => /\p{Script=Han}/u.test(line)))).toBe(true);
    expect(zh.industryBoundaries.media).toMatch(/\p{Script=Han}/u);
    expect(zh.browser.script).toBe(en.browser.script);
    expect(en.browser.script).toContain('await browser.close()');
    sets.push(en.industryBoundaries.color);
  }
  expect(new Set(sets).size).toBe(6);
  await expect(call({ industry: 'unlisted' })).rejects.toThrow(/industry/);
  await expect(call({ industry: 'software', locale: 'fr' })).rejects.toThrow(/locale/);
  await expect(call({})).rejects.toThrow(/industry/);
});
