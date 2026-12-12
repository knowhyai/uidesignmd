import { readFile } from 'node:fs/promises';
import { expect, test, vi } from 'vitest';
import { callTool, ToolInputError } from '../src/lib/mcp-tools.ts';

const read = (path) => readFile(new URL('../dist' + path, import.meta.url)).then((file) => new Response(file));
const reviewName = 'review_ux_copy_and_a11y';
const handoffName = 'generate_design_handoff_spec';
const call = (name, args, assets = read) => callTool({ name, arguments: args }, assets);
const data = async (name, args, assets) => JSON.parse((await call(name, args, assets)).content[0].text);

test('projects shared accessibility findings in priority order and adds bilingual copy examples', async () => {
  const code = [
    '<meta name="viewport" content="width=device-width,user-scalable=no">',
    '<input type="email" placeholder="Email">',
    '<button><svg aria-hidden="true"></svg></button>',
    '<div onClick={() => items.length > 0 && filter()}>Show filters</div>',
    '<style>button { outline: none; }</style>',
    '<button>Click here</button>',
    '<p role="alert">Failed to upload the report.</p>',
    '<section class="empty-state">No reports yet.</section>',
    '<div aria-busy="true">Loading…</div>',
  ].join('\n');
  const unused = vi.fn();
  const result = await data(reviewName, { code, format: 'jsx', locale: 'zh' }, unused);
  expect(unused).not.toHaveBeenCalled();
  expect(result.findings.map(({ ruleId, line }) => [ruleId, line])).toEqual([
    ['viewport-zoom-disabled', 1], ['unlabeled-field', 2], ['unnamed-button', 3], ['clickable-static', 4], ['focus-suppressed', 5],
    ['error-no-recovery', 7], ['vague-cta', 6], ['empty-no-next-step', 8], ['loading-no-context', 9],
  ]);
  expect(result.summary).toEqual({ P0: 5, P1: 1, P2: 2, P3: 1, total: 9 });
  expect(result.findings.every(({ message, examples }) => /\p{Script=Han}/u.test(message) && examples.en && examples.zh)).toBe(true);
  expect(await data(reviewName, { code, format: 'jsx', locale: 'zh' })).toEqual(result);
});

test('handles Chinese text and ignores comments, text-bearing icons, and supported recovery and status copy', async () => {
  const plain = await data(reviewName, { code: '按钮：提交\r\n错误：导出失败。\r\n空态：暂无报告。\r\n加载态：加载中…', locale: 'zh' });
  expect(plain.findings.map(({ ruleId }) => ruleId)).toEqual(['error-no-recovery', 'vague-cta', 'empty-no-next-step', 'loading-no-context']);
  const code = [
    '<!-- <button>Submit</button> -->',
    '<label htmlFor="email">邮箱</label><input id="email" />',
    '<button aria-label="关闭设置"><svg aria-hidden="true"/></button>',
    '<button>{buttonLabel}</button>',
    '<p>上传失败，请选择更小的文件。</p>',
    '<div data-state="empty"><p>No reports match.</p><button>Clear filters</button></div>',
    '<p role="status" class="loading">正在准备导出报告…</p>',
    '<script>const example = "<button>Submit</button>";</script>',
    '<style>button { outline:none; } button:focus-visible { outline: 2px solid currentColor; }</style>',
  ].join('\n');
  expect((await data(reviewName, { code, format: 'jsx' })).findings).toEqual([]);
  expect((await data(reviewName, { code: '<button>Save draft</button>' })).findings).toEqual([]);
  expect((await data(reviewName, { code: '<button>Save draft</button>', strict: true })).findings[0].ruleId).toBe('focus-visible');
  expect((await data(reviewName, { code: '<div class="empty-state"><p>No reports yet.</p></div><div aria-busy="true"><span class="spinner"></span></div>' })).findings.map(({ ruleId }) => ruleId))
    .toEqual(['empty-no-next-step', 'loading-no-context']);
});

test('caps returned review findings while retaining counts', async () => {
  const result = await data(reviewName, { code: 'CTA: Click here\n'.repeat(65), format: 'text' });
  expect(result.summary.total).toBe(65);
  expect(result.findings).toHaveLength(50);
  expect(result.omittedFindings).toBe(15);
});

test.each(['modal', 'form', 'data-table', 'navigation', 'checkout', 'card-grid', 'interactive-playground'])('builds a localized %s spec without an asset binding', async (target) => {
  const unused = vi.fn();
  const spec = await data(handoffName, { target, locale: 'zh' }, unused);
  expect(unused).not.toHaveBeenCalled();
  expect(spec).toMatchObject({ target, locale: 'zh', designSystem: null });
  expect(spec.keyboard).toMatch(/\p{Script=Han}/u);
  expect(spec.states.map(({ state }) => state)).toEqual(['default', 'hover', 'focus-visible', 'active', 'disabled', 'loading', 'empty', 'error']);
  expect(spec.states.every(({ behavior }) => /\p{Script=Han}/u.test(behavior))).toBe(true);
  expect(spec.breakpoints.map(({ minWidth, maxWidth }) => [minWidth, maxWidth])).toEqual([[0, 639], [640, 1023], [1024, null]]);
  if (target === 'interactive-playground') {
    expect(spec.playground.html).toMatch(/<html lang="zh-CN">/);
    expect(spec.playground.html).not.toMatch(/https?:\/\/|\bfetch\(/i);
    expect(spec.playground.controls).toEqual(['radius', 'padding', 'contrast']);
  } else expect(spec.playground).toBeUndefined();
});

test('returns the original MIT catalog values for every recognized brand', async () => {
  const systems = await (await read('/api/design-systems.json')).json();
  expect(systems).toHaveLength(84);
  for (const { slug, colors, swatches, radius, fonts } of systems) {
    const spec = await data(handoffName, { target: 'form', brandSlug: slug });
    expect(spec.designSystem).toMatchObject({ slug, license: 'MIT', tokens: { colors, swatches, radius, fonts } });
    expect(new URL(spec.designSystem.source).pathname).toBe(`/design-md/${slug}/DESIGN.md`);
  }
  expect(await call(handoffName, { target: 'modal', brandSlug: 'unknown-brand' })).toMatchObject({ isError: true });
});

test.each([
  [reviewName, { code: '  ' }],
  [reviewName, { code: 'x'.repeat(25001) }],
  [reviewName, { code: 'Submit', format: 'javascript' }],
  [handoffName, { target: 'dashboard' }],
  [handoffName, { target: 'modal', locale: 'fr' }],
  [handoffName, { target: 'modal', overwrite: true }],
])('rejects malformed %s arguments', async (name, args) => {
  await expect(call(name, args)).rejects.toBeInstanceOf(ToolInputError);
});
