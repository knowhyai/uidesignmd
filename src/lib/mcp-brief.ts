import { normalize } from './mcp-data.ts';
import { surfaceSpecs } from './mcp-surface-specs.ts';
import { surfaceLocales, type SurfaceLocale } from './mcp-surfaces.ts';
import type { TechniqueSlug } from './mcp-techniques.ts';

export const briefVibes = ['neutral', 'minimal', 'editorial', 'dark', 'tactile', 'glass'] as const;
export const briefGoals = ['complete-a-task', 'convert', 'understand-data', 'teach', 'browse', 'buy', 'present', 'share'] as const;
export const devicePriorities = ['balanced', 'phone-first', 'ipad-first', 'desktop-first'] as const;
type Answers = {
  surface?: string;
  vibe?: typeof briefVibes[number];
  primaryGoal?: typeof briefGoals[number];
  devicePriority?: typeof devicePriorities[number];
};
type Brief = { rawBrief: string; answers?: Answers; locale?: SurfaceLocale; useDefaults?: boolean };

const prompts = {
  surface: ['Where will the interface live?', '界面会用在哪里？', 'どこで使う画面ですか？', 'أين ستُستخدم الواجهة؟'],
  vibe: ['What visual direction fits the product?', '产品适合哪种视觉风格？', 'どんな見た目が製品に合いますか？', 'أي أسلوب بصري يناسب المنتج؟'],
  primaryGoal: ['What should users do first?', '用户首先应该做什么？', '利用者に最初に何をしてほしいですか？', 'ما أول إجراء ينبغي للمستخدم اتخاذه؟'],
  devicePriority: ['Which device should drive the layout?', '优先为哪种设备设计？', 'どの端末を優先しますか？', 'أي جهاز يجب أن يقود تصميم التخطيط؟'],
};
const vibeLabels = [
  ['Product-led', '产品优先', '製品主体', 'تركيز على المنتج'],
  ['Minimal', '极简', 'ミニマル', 'بسيط'],
  ['Editorial', '编辑风格', '編集スタイル', 'تحريري'],
  ['Dark', '深色', 'ダーク', 'داكن'],
  ['Tactile', '有触感', '触感を重視', 'ملمسي'],
  ['Frosted glass', '磨砂玻璃', 'すりガラス', 'زجاج مصنفر'],
];
const goalLabels = [
  ['Complete a task', '完成任务', '作業を完了する', 'إكمال مهمة'],
  ['Try or sign up', '试用或注册', '試用・登録', 'التجربة أو التسجيل'],
  ['Understand data', '理解数据', 'データを理解する', 'فهم البيانات'],
  ['Learn a topic', '学习主题', '学習する', 'تعلّم موضوع'],
  ['Browse items', '浏览条目', '項目を探す', 'تصفح العناصر'],
  ['Buy something', '购买商品', '購入する', 'الشراء'],
  ['Present an idea', '陈述观点', '考えを発表する', 'عرض فكرة'],
  ['Share a graphic', '分享图卡', '画像を共有する', 'مشاركة رسم'],
];
const deviceLabels = [
  ['Balanced', '兼顾常见设备', '複数端末に対応', 'متوازن'],
  ['Phone first', '手机优先', 'スマートフォン優先', 'الهاتف أولًا'],
  ['iPad first', 'iPad 优先', 'iPad 優先', 'iPad أولًا'],
  ['Desktop first', '桌面优先', 'デスクトップ優先', 'سطح المكتب أولًا'],
];

const surfacePatterns: [string, RegExp][] = [
  ['browser-extension-ui', /\b(?:chrome|edge|browser)\s+(?:extension|add[ -]on)\b|\bextension (?:popup|side.?panel|options|overlay)\b|浏览器扩展|浏览器插件|拡張機能|إضافة المتصفح/iu],
  ['desktop-app-ui', /\b(?:electron|tauri|macos|desktop (?:app|application)|native desktop)\b|桌面应用|デスクトップアプリ|تطبيق سطح المكتب/iu],
  ['slide-deck-ppt', /\b(?:pptx?|powerpoint|slide deck|presentation deck|slides?)\b|幻灯片|プレゼン資料|شرائح العرض/iu],
  ['social-graphic-card', /\b(?:xiaohongshu|wechat (?:cover|official)|instagram (?:card|post|portrait|square)|social (?:graphic|card)|og (?:image|card)|share (?:card|graphic)|infographic)\b|小红书|公众号封面|社交图卡|インフォグラフィック|إنفوغرافيك/iu],
  ['commerce-checkout', /\b(?:checkout|pricing (?:page|tiers)|shopping cart|purchase flow)\b|支付页|收银台|结账|付款页|定价页|購入手続き|الدفع/iu],
  ['dashboard-console', /\b(?:dashboard|kpis?|admin console|data console)\b|仪表盘|数据看板|后台面板|数据后台|ダッシュボード|لوحة البيانات/iu],
  ['editorial-docs', /\b(?:blog|documentation|docs|editorial (?:site|page)|reading (?:page|experience)|tutorial site)\b|文档站|博客|ドキュメント|مدونة/iu],
  ['directory-catalog', /\b(?:directory|catalo(?:g|gue)|marketplace|resource library)\b|资源目录|商品目录|カタログ|دليل الموارد/iu],
  ['tool-workbench', /\b(?:workbench|json (?:format|editor)|formatter|converter|interactive tool|tool interface)\b|工作台|转换工具|変換ツール|أداة تفاعلية/iu],
  ['saas-landing', /\b(?:landing page|marketing site|saas (?:website|site|landing))\b|落地页|ランディングページ|صفحة هبوط/iu],
  ['responsive-mobile-ipad', /\b(?:ipad|tablet|phone first|mobile app|mobile-first|split view)\b|平板|手机端|タブレット|جهاز لوحي/iu],
];
const goalPatterns: [typeof briefGoals[number], RegExp][] = [
  ['buy', /\b(?:buy|purchase|pay|payment|checkout)\b|购买|支付|購入|شراء/iu],
  ['convert', /\b(?:sign[ -]?up|convert|trial|acquire|book a demo)\b|注册|试用|登録|التسجيل/iu],
  ['understand-data', /\b(?:monitor|track|analy[sz]e|review|investigate|measure|report on)\b|监控|分析|分析する|تحليل/iu],
  ['teach', /\b(?:teach|learn|explain|document|guide|read|onboard)\b|教|解释|阅读|学ぶ|تعليم/iu],
  ['browse', /\b(?:browse|filter|discover|compare|find)\b|浏览(?!器)|搜索|探す|تصفح/iu],
  ['present', /\b(?:present|pitch|brief executives)\b|演示|汇报|発表|عرض/iu],
  ['share', /\b(?:share|publish|promote)\b|分享|发布|共有|مشاركة/iu],
  ['complete-a-task', /\b(?:capture|save|copy|format|edit|organize|export|summarize|manage|inspect|convert files)\b|复制|编辑|保存|コピー|نسخ/iu],
];

const defaultSurfaceByGoal: Record<typeof briefGoals[number], string> = {
  'complete-a-task': 'tool-workbench', convert: 'saas-landing', 'understand-data': 'dashboard-console',
  teach: 'editorial-docs', browse: 'directory-catalog', buy: 'commerce-checkout', present: 'slide-deck-ppt', share: 'social-graphic-card',
};
const defaultGoalBySurface: Record<string, typeof briefGoals[number]> = {
  ...Object.fromEntries(Object.entries(defaultSurfaceByGoal).map(([goal, surface]) => [surface, goal as typeof briefGoals[number]])),
  'browser-extension-ui': 'complete-a-task', 'desktop-app-ui': 'complete-a-task', 'responsive-mobile-ipad': 'complete-a-task',
};
const styles: Record<typeof briefVibes[number], { craft?: TechniqueSlug }> = {
  neutral: {}, minimal: { craft: 'hairline-specular-border' }, editorial: { craft: 'editorial-measure' },
  dark: { craft: 'darkroom-elevation' }, tactile: { craft: 'tactile-clay-press' }, glass: { craft: 'frosted-glass' },
};

function inferOptions(surface: string, brief: string, device: Answers['devicePriority'], goal: Answers['primaryGoal']) {
  const matches = (pattern: RegExp) => pattern.test(brief);
  switch (surface) {
    case 'browser-extension-ui':
      return { mode: matches(/side[ -]?panel|侧边栏|サイドパネル/iu) ? 'side-panel'
        : matches(/content[ -]?overlay|shadow dom|floating widget|悬浮/iu) ? 'content-overlay'
          : matches(/options(?: page)?|settings page|设置页/iu) ? 'options' : 'popup' };
    case 'desktop-app-ui': return { panes: matches(/two[ -]?pane|2[ -]?pane|双栏/iu) ? 'two' : 'three' };
    case 'slide-deck-ppt':
      return { aspectRatio: matches(/4\s*:\s*3/) ? '4:3' : '16:9',
        slideType: matches(/timeline|时间线/iu) ? 'timeline' : matches(/chart|图表/iu) ? 'data-chart'
          : matches(/agenda|议程/iu) ? 'agenda' : matches(/quote|引语/iu) ? 'quote-takeaway'
            : matches(/compare|对比/iu) ? 'two-column-compare' : 'cover' };
    case 'social-graphic-card':
      return { preset: matches(/xiaohongshu|小红书/iu) ? 'xiaohongshu' : matches(/wechat|公众号/iu) ? 'wechat'
        : matches(/instagram.*(?:4\s*:\s*5|portrait)/iu) ? 'instagram-portrait'
          : matches(/instagram/iu) ? 'instagram-square' : 'x-linkedin-og' };
    case 'saas-landing': return { conversion: matches(/pricing|定价/iu) ? 'pricing' : 'demo' };
    case 'tool-workbench': return { inputMode: matches(/upload|file|文件/iu) ? 'file' : 'text' };
    case 'dashboard-console': return { density: device === 'phone-first' || matches(/comfortable|roomy|宽松/iu) ? 'comfortable' : 'dense' };
    case 'editorial-docs': return { format: matches(/blog|article|博客|文章/iu) ? 'article' : 'guide' };
    case 'directory-catalog': return { view: matches(/list view|列表/iu) ? 'list' : 'grid' };
    case 'commerce-checkout': return { stage: matches(/pricing|tiers|定价/iu) && !matches(/checkout|结账/iu) ? 'pricing' : 'checkout' };
    case 'responsive-mobile-ipad': return { tabletLayout: goal === 'teach' || matches(/content.rail|reading|阅读/iu) ? 'content-rail' : 'master-detail' };
    default: return {};
  }
}

export function clarifyDesignBrief({ rawBrief, answers, locale = 'en', useDefaults = false }: Brief) {
  const brief = normalize(rawBrief);
  // In "a landing page for a dashboard", only the first clause names the output.
  const [deliverable] = brief.split(/\s+for\s+/iu);
  const candidates = surfacePatterns.filter(([, pattern]) => pattern.test(brief));
  const concrete = candidates.filter(([id]) => id !== 'responsive-mobile-ipad');
  const matches = concrete.filter(([, pattern]) => pattern.test(deliverable));
  const surfaces = matches.length ? matches : concrete.length ? concrete : candidates;
  const explicitSurface = surfaces[0]?.[0];
  const domainGoal = goalPatterns.find(([, pattern]) => pattern.test(brief))?.[0];
  const inferredGoal = explicitSurface === 'dashboard-console' || explicitSurface === 'commerce-checkout'
    ? defaultGoalBySurface[explicitSurface] : domainGoal;
  const primaryGoal = answers?.primaryGoal ?? inferredGoal ?? defaultGoalBySurface[answers?.surface ?? explicitSurface ?? 'saas-landing'];
  const surface = answers?.surface ?? explicitSurface ?? defaultSurfaceByGoal[primaryGoal];
  const vibe = answers?.vibe ?? (/\b(?:dark|dark mode)\b|深色|暗黑/iu.test(brief) ? 'dark'
    : /\b(?:glass|frosted|translucent)\b|磨砂/iu.test(brief) ? 'glass'
      : /\b(?:tactile|clay)\b|触感/iu.test(brief) ? 'tactile'
        : /\b(?:editorial|print style)\b|杂志风/iu.test(brief) ? 'editorial'
          : /\bminimal(?:ist)?\b|极简/iu.test(brief) ? 'minimal' : 'neutral');
  const devicePriority = answers?.devicePriority ?? (/\b(?:ipad|tablet)\b|平板/iu.test(brief) ? 'ipad-first'
    : /\b(?:mobile|phone)\b|手机/iu.test(brief) ? 'phone-first'
      : /\bdesktop\b|桌面/iu.test(brief) ? 'desktop-first' : 'balanced');
  const resolved = { surface, vibe, primaryGoal, devicePriority };
  const defaultsRequested = useDefaults || /^(?:use (?:the )?defaults|使用默认(?:值|选项)?|用默认(?:值)?|既定値を使う|استخدم الإعدادات الافتراضية)[.!。]?$/iu.test(brief);
  const explicitMode = /\b(?:popup|side[ -]?panel|content[ -]?overlay|two[ -]?pane|three[ -]?pane|portrait|landscape)\b|16\s*:\s*9|4\s*:\s*3|侧边栏|弹窗|横屏|竖屏/iu.test(brief);
  const unanswered = !answers || !Object.keys(answers).length;
  const ambiguous = !answers?.surface && surfaces.length > 1;
  const specific = explicitSurface && (inferredGoal || explicitMode);
  if (!defaultsRequested && (ambiguous || (unanswered && !specific))) {
    const index = surfaceLocales.indexOf(locale);
    const options = {
      surface: surfaceSpecs.map((spec) => ({ value: spec.id, label: locale === 'zh' ? spec.zh : spec.label })),
      vibe: briefVibes.map((value, i) => ({ value, label: vibeLabels[i][index] })),
      primaryGoal: briefGoals.map((value, i) => ({ value, label: goalLabels[i][index] })),
      devicePriority: devicePriorities.map((value, i) => ({ value, label: deviceLabels[i][index] })),
    };
    const questions = (Object.keys(prompts) as (keyof typeof prompts)[]).filter((key) => surfaces.length <= 1 || key === 'surface').map((key) => ({
      key, question: prompts[key][index], options: options[key], recommendedDefault: resolved[key],
    }));
    const followUp = { rawBrief: rawBrief.trim(), locale };
    return { stage: 'questions' as const, questions, defaults: resolved, useDefaults: { name: 'clarify_design_brief', arguments: { ...followUp, useDefaults: true } }, answerCall: { name: 'clarify_design_brief', arguments: { ...followUp, answers: resolved } } };
  }

  const spec = surfaceSpecs.find(({ id }) => id === surface)!;
  const craft = styles[vibe].craft;
  const techniques = [...new Set(craft ? [craft, ...spec.crafts] : spec.crafts)].slice(0, 3);
  const designSystem = vibe === 'editorial' && spec.id === 'editorial-docs' ? 'theverge' : spec.system;
  return {
    stage: 'routing-plan' as const, resolved, designSystem: { slug: designSystem, uri: `designmd://systems/${designSystem}`, license: 'MIT' },
    techniques,
    nextCall: {
      name: spec.tool,
      arguments: {
        goal: defaultsRequested && !useDefaults ? spec.goal : rawBrief.trim(), designSystem, techniques, locale,
        ...inferOptions(surface, brief, devicePriority, primaryGoal),
      },
    },
  };
}
