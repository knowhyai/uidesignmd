import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parse, parseFragment, serialize, serializeOuter } from 'parse5';
import { categories, techniques } from '../src/data/techniques.ts';
import { CATEGORY_GUIDE } from '../src/data/categoryGuide.ts';
import { STARTER_PACKS, SPEC_STACKS, SPEC_FORMATS } from '../src/lib/spec-pack.ts';
import { categories as resourceCategories, resourceLabels, learningPath } from '../src/data/resources.ts';
import { skillTranslations } from '../src/data/official-skill.ts';
import { SITE_URL } from '../src/config/site.ts';
import { advertisingPrivacy } from '../src/data/advertising-privacy.ts';
import { engineeringHeadings, engineeringTopics } from '../src/data/guide-engineering-topics.ts';
import { guideChecks } from '../src/data/guide-engineering-checks.ts';
import { verificationCopy } from '../src/data/guide-engineering-verification.ts';
import { tasteTranslations } from '../src/data/taste-lab.ts';

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const brands = readJson('src/data/design-md/index.json');
const extract = process.argv.includes('--extract');
const source = {};
const runtimeMessages = [
  'Remove',
  'Saved ✓',
  'Submission failed. Try again.',
  '3 unread messages',
  'Submitting…',
  'Traveler, the slimes outside town are gathering. Please help!',
  'Take this wooden sword. May fortune guide you.',
  'Web font loaded (simulated)',
  'Showing system font',
  'Reset',
  'Simulate font swap',
  '+100 gold',
  'Iron sword acquired',
  'Quest complete!',
  'Remove {guide}',
  'The pack reached its 20-guide limit.',
  'Loading spec preview…',
  'Could not load the preview. Close and reopen the pack to retry.',
  'AI Slop',
  'All eight specimens show {variant}.',
  'Arguments must be valid JSON.',
  'Copied to clipboard.',
  'Copied ✓',
  'Copy failed',
  'Copy failed. Select the text or use the download link.',
  'Crafted',
  'Demo invite created.',
  'Email address looks good.',
  'Enter an email with a domain, like alex@example.com.',
  'Live MCP response',
  'Loading sample…',
  'Query failed. Try again.',
  'Running query…',
  'Sample response · Site data',
  'Something went wrong!',
  'Static preview response',
  'Success!',
  'Opening Waffo checkout…',
  'Checkout is unavailable. Please try again.',
  'Enter your purchase email to download the ZIP.',
  'Enter your purchase email and Waffo order ID to download.',
  'Verifying your order…',
  'We couldn’t verify this order. Check the details in your Waffo confirmation or try again shortly.',
  'Your ZIP download has started.',
  'Download is unavailable. Please try again.',
];
// Generate both locales from the same rendered Astro pages and leave machine-readable assets intact.
const translated = extract ? {} : readJson('src/i18n/zh.json');
const brandTranslations = extract ? {} : readJson('src/i18n/brands-zh.json');
const brandKey = (slug) => slug.replaceAll('.', '_');
const brandDescriptions = Object.fromEntries(brands.map(({ slug, description }) => [brandKey(slug), description]));
const mcpTranslations = new Map([
  ['Review & handoff', '评审与交接'],
  ['Review and handoff tools', '界面评审与交接工具'],
  ['UX copy & accessibility', '微文案与无障碍'],
  ['Design handoff', '设计交接'],
  ['Review UI copy, HTML or JSX for vague actions, missing state guidance, and detectable accessibility issues. Get prioritized fixes with English and Chinese examples.', '检查界面文案、HTML 或 JSX 中的模糊操作、状态提示缺失和可识别的无障碍问题，并获取按优先级排列的修复建议和中英示例。'],
  ['Specify component behavior, interaction states, breakpoints, and keyboard acceptance. Optionally reference MIT design tokens or generate an offline playground.', '生成组件行为、交互状态、断点和键盘验收规范，也可引用 MIT 设计变量或生成离线交互实验。'],
  ['Plan, build, review, and hand off interfaces with 32 read-only MCP tools.', '使用 32 个只读 MCP 工具规划、构建、评审和交接界面。'],
  ['32 read-only MCP tools', '32 个只读 MCP 工具'],
  ['Snippet format', '片段格式'],
  ['Check for explicit focus styles', '检查是否声明焦点样式'],
  ['UI code or copy', '界面代码或文案'],
  ['Component or page', '组件或页面'],
  ['Reference brand slug (optional)', '参考品牌标识（可选）'],
  ['Plain text', '纯文本'],
  ['JSX', 'JSX'],
  ['Modal dialog', '模态弹窗'],
  ['Form', '表单'],
  ['Data table', '数据表格'],
  ['Navigation', '导航'],
  ['Checkout', '结算'],
  ['Card grid', '卡片网格'],
  ['Interactive playground', '交互实验'],
  ['Open live playground', '打开实时预览'],
  ['Interactive card preview', '交互卡片预览'],
  ['Download standalone HTML', '下载独立 HTML'],
  ['Thanks to Anthropic’s open-source design and playground workflows for informing the review and handoff tools.', '感谢 Anthropic 开源的设计与交互实验工作流为评审与交接工具提供参考。'],
  ['Apache 2.0 attribution', 'Apache 2.0 开源致谢'],
]);
const original = new Map([
  ...Object.values(advertisingPrivacy),
  ...Object.values(engineeringHeadings),
  ...Object.values(engineeringTopics).flat(),
  ...Object.values(guideChecks),
  ...verificationCopy,
  ...tasteTranslations,
  ...skillTranslations.map(({ en, zh }) => [en, zh]),
  ...STARTER_PACKS.flatMap(({ name, desc }) => [[name.en, name.zh], [desc.en, desc.zh]]),
  ...SPEC_STACKS.map(({ name }) => [name.en, name.zh]),
  ...SPEC_FORMATS.map(({ file }) => [file, file]),
  ...Object.values(resourceLabels).map(({ en, zh }) => [en, zh]),
  ...resourceCategories.flatMap(({ titleEn, title, subtitleEn, subtitle, resources }) => [
    [titleEn, title], [subtitleEn, subtitle],
    ...resources.flatMap(({ nameEn, name, descEn, desc }) => [[nameEn ?? name, name], [descEn, desc]]),
  ]),
  [learningPath.titleEn, learningPath.title],
  ...learningPath.steps.map(({ textEn, text }) => [textEn, text]),
  ...Object.values(CATEGORY_GUIDE).flatMap(({ whenEn, whenZh }) => whenEn.map((value, index) => [value, whenZh[index]])),
  ...categories.map(({ en, name }) => [en, name]),
  ...techniques.flatMap(({ nameEn, name, descEn, desc }) => [[nameEn, name], [descEn, desc]]),
]);
for (const { slug, description, shortDescription } of brands) {
  const value = brandTranslations[brandKey(slug)];
  original.set(description, value);
  original.set(shortDescription, value);
}
const brandDescriptionsSet = new Set(brands.flatMap(({ description, shortDescription }) => [description, shortDescription]));
const protectedNames = new Set(['UIDesign', 'MD', 'UIDesignMD', 'Aa', ...brands.flatMap(({ name, fonts }) => [name, ...fonts])]);
const files = readdirSync('dist', { recursive: true }).filter((file) => /(?:^|\/)index\.html$|^404\.html$/.test(file) && !file.startsWith('zh/')).sort();
const routes = new Set(files.map(route));
const missing = new Set(extract ? [] : Object.keys(brandDescriptions).filter((key) => !brandTranslations[key]).map((key) => 'Brand: ' + key));
const excludedTags = new Set(['style', 'script', 'code', 'pre', 'kbd', 'svg', 'textarea']);
const localizedAttrs = new Set(['aria-label', 'placeholder', 'alt', 'data-demo-action', 'data-tip', 'data-text', 'data-success', 'data-failure']);
const attr = (node, name) => node?.attrs?.find((item) => item.name === name)?.value;
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name);

function route(file) {
  return file === '404.html' ? '/404.html' : '/' + file.slice(0, -'index.html'.length);
}

function translateText(value, page) {
  const text = value.trim();
  if (!/[a-z]{2}/i.test(text) || /^(?:https?:\/\/|mailto:|#[\da-f]{3,8}$)/i.test(text) || protectedNames.has(text) || /^[^ ]+@[^ ]+\.[^ ]+$|^~\//.test(text)) return value;
  if (page === '/mcp/' && mcpTranslations.has(text)) return value.replace(text, () => mcpTranslations.get(text));
  if (original.has(text)) return value.replace(text, () => original.get(text) ?? text);

  const replacements = {};
  let template = text;
  const guidePatterns = [
    /^(.+) Guide \| UIDesignMD$/,
    /^(.+) Try the demo and copy the implementation prompt\.$/,
    /^All (.+) guides →$/,
    /^← (.+)$/,
    /^(.+) →$/,
  ];
  for (const pattern of guidePatterns) {
    const match = pattern.exec(text);
    const chinese = match && original.get(match[1]);
    if (chinese && !brandDescriptionsSet.has(match[1])) {
      template = text.replace(match[1], '{term0}');
      replacements['{term0}'] = chinese;
      break;
    }
  }
  for (const name of protectedNames) {
    if (template === name + ' DESIGN.md' || template === name + ' DESIGN.md | UIDesignMD') {
      template = template.replace(name, '{brand}');
      replacements['{brand}'] = name;
      break;
    }
  }
  if (template === text) {
    // Keep repeated brand-specific accessibility labels in a single entry.
    const match = /^(Open|Copy) (.+) (design system|DESIGN\.md)$/.exec(template);
    if (match && protectedNames.has(match[2])) {
      template = `${match[1]} {brand} ${match[3]}`;
      replacements['{brand}'] = match[2];
    }
    if (/^Palette #|^Copy hex #/.test(template)) {
      template = template.replace(/#.*$/, (hex) => {
        replacements['{colors}'] = hex;
        return '{colors}';
      });
    }
  }
  const key = createHash('sha256').update(template).digest('hex').slice(0, 16);
  source[key] = template;
  let result = translated[key];
  if (!result || Object.keys(replacements).some((placeholder) => !result.includes(placeholder))) {
    if (!extract) missing.add(template);
    result = template;
  }
  for (const [placeholder, replacement] of Object.entries(replacements)) {
    result = result.replaceAll(placeholder, () => replacement);
  }
  return value.replace(text, () => result);
}

function localHref(value) {
  const path = value.split(/[?#]/, 1)[0];
  return routes.has(path) ? '/zh' + value : value;
}

const surfaceGoalsZh = {
  design_saas_landing: '让产品工程师试用问题分诊演示',
  design_tool_workbench: '格式化预载的 JSON 示例',
  design_dashboard_console: '查看并筛选事件队列',
  design_editorial_docs: '说明如何安装命令行应用',
  design_directory_catalog: '按分类浏览界面组件',
  design_commerce_checkout: '让买家在购买下载包前了解总价和退款条款',
  design_responsive_mobile_ipad: '支持在手机上单手查看列表与详情，并适配 iPad 分屏',
  design_browser_extension_ui: '获取并复制当前标签页标题',
  design_desktop_app_ui: '在 macOS 三栏工作区编辑文档',
  design_slide_deck_ppt: '每页展示一条建议及其依据',
  design_social_graphic_card: '用一个标题和一条有来源的观点制作分享图卡',
};

function localizeSurface(node, args) {
  if (node.tagName === 'textarea') node.childNodes[0].value = JSON.stringify(args, null, 2);
  if (attr(node, 'data-request') !== undefined) {
    const request = JSON.parse(node.childNodes[0].value);
    request.params.arguments = args;
    node.childNodes[0].value = JSON.stringify(request, null, 2);
  }
  for (const child of node.childNodes ?? []) localizeSurface(child, args);
}

function visit(node, english) {
  const goal = surfaceGoalsZh[attr(node, 'data-tool')];
  if (goal) localizeSurface(node, { goal, locale: 'zh' });
  const translate = (value) => translateText(value, english);
  const tag = node.tagName;
  if (hasClass(node, 'language-switch')) {
    for (const item of node.attrs) {
      if (item.name === 'href') item.value = english;
      if (['lang', 'hreflang'].includes(item.name)) item.value = 'en';
    }
    node.childNodes[0].value = 'EN';
    return;
  }
  if (tag === 'head' && !extract) {
    const links = [['en', english], ['zh-Hans', '/zh' + english], ['x-default', english]];
    for (const [language, path] of links) {
      const link = parseFragment(`<link rel="alternate" hreflang="${language}" href="${SITE_URL}${path}">`).childNodes[0];
      link.parentNode = node;
      node.childNodes.push(link);
    }
  }
  if (tag === 'script' && attr(node, 'type') === 'application/ld+json') {
    const text = node.childNodes[0];
    const localizeSchema = (value) => {
      if (Array.isArray(value)) return value.map(localizeSchema);
      if (value && typeof value === 'object') {
        if (value['@type'] === 'Organization') return value;
        return Object.fromEntries(Object.entries(value).map(([key, entry]) => {
          if (key === 'inLanguage') return [key, 'zh-CN'];
          if (key === 'url' && (entry === SITE_URL + english || (english === '/' && entry === SITE_URL))) return [key, SITE_URL + '/zh' + english];
          if (typeof entry === 'string' && ['name', 'description', 'headline', 'articleSection', 'text'].includes(key)) {
            return [key, translate(entry)];
          }
          return [key, localizeSchema(entry)];
        }));
      }
      return value;
    };
    text.value = JSON.stringify(localizeSchema(JSON.parse(text.value))).replaceAll('<', '\\u003c');
    return;
  }
  if (tag === 'head' && !extract) {
    const messages = parseFragment('<script id="localized-messages" type="application/json"></script>').childNodes[0];
    messages.childNodes.push({ nodeName: '#text', value: JSON.stringify(runtime).replaceAll('<', '\\u003c'), parentNode: messages });
    messages.parentNode = node;
    node.childNodes.push(messages);
  }
  if (attr(node, 'data-lab-prompt') !== undefined) {
    const code = node.childNodes.find(({ tagName }) => tagName === 'code');
    if (code) {
      for (const child of code.childNodes) if (child.nodeName === '#text') child.value = translate(child.value);
      return;
    }
  }
  if (excludedTags.has(tag) || attr(node, 'data-preserve-english') !== undefined) return;
  const passageIndex = attr(node, 'data-passage-word');
  if (passageIndex !== undefined) {
    const words = ['好', '的', '界', '面', '让', '下', '一', '步', '一目', '了然。'];
    node.childNodes[0].value = words[Number(passageIndex)];
    return;
  }
  if (node.nodeName === '#text') node.value = translate(node.value);
  for (const item of node.attrs ?? []) {
    if (tag === 'html' && item.name === 'lang') item.value = 'zh-CN';
    if (item.name === 'href' && tag === 'a') {
      item.value = attr(node, 'data-theme-file') === 'prompt.txt' ? '/zh' + item.value : localHref(item.value);
    }
    if (item.name === 'data-copy-url' && attr(node, 'data-theme-copy') !== undefined) item.value = '/zh' + item.value;
    if (item.name === 'href' && attr(node, 'rel') === 'canonical') item.value = SITE_URL + '/zh' + english;
    if (item.name === 'data-lab-search-text') {
      const header = node.childNodes.find(({ tagName }) => tagName === 'header');
      const tag = item.value.split(' ').slice(1).join(' ');
      const filterNames = ['Buttons & Pointer', 'Cards & Borders', 'Text & Numbers', 'Overlays & Feedback'];
      const filter = filterNames.find((name) => tag.endsWith(name));
      if (filter) item.value += ' ' + translate(filter);
      for (const child of header.childNodes) {
        if (child.tagName === 'h2' || child.tagName === 'p') {
          const content = child.childNodes.map(({ value }) => value ?? '').join('');
          item.value += ' ' + translate(content);
        }
      }
    }
    if (item.name === 'data-search') item.value = item.value.toLowerCase();
    if (item.name === 'content') {
      const label = attr(node, 'name') ?? attr(node, 'property');
      if (label === 'og:url') item.value = SITE_URL + '/zh' + english;
      if (label === 'og:locale') item.value = 'zh_CN';
      if (/^(description|(?:og|twitter):(?:title|description)|og:image:alt)$/.test(label ?? '')) item.value = translate(item.value);
    }
    if (localizedAttrs.has(item.name) || (item.name === 'title' && hasClass(node, 'starter-description'))) item.value = translate(item.value);
    if (item.name === 'data-search') {
      const guide = techniques.find(({ id }) => (attr(node, 'data-guide-id') ?? attr(node, 'href')?.split('/').at(-2)) === id);
      if (guide) item.value += ' ' + [guide.name, guide.desc, ...guide.plain].join(' ');
      const brand = brands.find(({ slug }) => item.value.startsWith(slug + ' ') || item.value.includes(' ' + slug + ' '));
      if (brand) item.value += ' ' + [translate(brand.category), original.get(brand.description)].filter(Boolean).join(' ');
    }
  }
  for (const child of node.childNodes ?? []) {
    if (!hasClass(node, 'spec-prose') || hasClass(child, 'eyebrow')) visit(child, english);
  }
}

const runtime = Object.fromEntries(runtimeMessages.map((term) => [term, translateText(term)]));

for (const file of files) {
  const path = route(file);
  const html = readFileSync(join('dist', file), 'utf8');
  const localized = parse(html);
  visit(localized, path);
  if (extract) continue;

  const destination = join('dist/zh', file);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, serialize(localized));
  const head = localized.childNodes.find(({ tagName }) => tagName === 'html').childNodes.find(({ tagName }) => tagName === 'head');
  const links = head.childNodes.filter((node) => attr(node, 'rel') === 'alternate').map((node) => serializeOuter(node)).join('');
  writeFileSync(join('dist', file), html.replace('</head>', links + '</head>'));
}
if (extract) {
  const previous = readJson('src/i18n/en.json');
  const ordered = { ...Object.fromEntries(Object.keys(previous).filter((key) => key in source).map((key) => [key, source[key]])), ...source };
  writeFileSync('src/i18n/en.json', JSON.stringify(ordered, null, 2) + '\n');
  writeFileSync('src/i18n/brands-en.json', JSON.stringify(brandDescriptions, null, 2) + '\n');
}
if (missing.size) {
  throw new Error(`Missing ${missing.size} Chinese translations:\n${[...missing].join('\n')}`);
}
