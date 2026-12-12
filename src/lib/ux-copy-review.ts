import { auditUiCode } from './ui-code-auditor.ts';
import { markupTags } from './ui-markup.ts';

export const reviewFormats = ['auto', 'html', 'jsx', 'text'] as const;
export const designLocales = ['en', 'zh'] as const;
type Locale = typeof designLocales[number];
type Pair = readonly [en: string, zh: string];
type Priority = 'P0' | 'P1' | 'P2' | 'P3';
const t = (pair: Pair, locale: Locale) => pair[locale === 'zh' ? 1 : 0];

const copyRules = {
  'vague-cta': ['P2', ['The action label leaves the outcome unspecified.', '操作标签没有说清点击后的结果。'],
    ['Name the intended action and its object.', '用动词和对象说明实际动作。'], ['Save shipping address', '保存收货地址']],
  'error-no-recovery': ['P1', ['The message offers no recognizable recovery step.', '错误提示缺少可识别的恢复步骤。'],
    ['Tell the user what they can do given the known failure.', '根据已知失败原因说明用户能做什么。'], ['The file exceeds 10 MB. Choose a smaller file.', '文件超过 10 MB，请选择更小的文件。']],
  'empty-no-next-step': ['P2', ['The empty state gives no recognizable next step.', '空状态没有提供可识别的下一步。'],
    ['Explain what is empty and what the user can do next.', '说明哪里为空以及用户接下来可做什么。'], ['No reports match these filters. Clear the filters to see all reports.', '没有符合筛选条件的报告。清除筛选条件可查看所有报告。']],
  'loading-no-context': ['P3', ['The loading state gives no recognizable context about the work in progress.', '加载状态没有说明正在进行的操作。'],
    ['Name the operation and only provide a duration when it is known.', '说明正在进行的操作，仅在耗时已知时给出时间。'], ['Preparing the report export…', '正在准备导出报告…']],
} as const satisfies Record<string, readonly [Priority, Pair, Pair, Pair]>;

// The shared auditor owns these detections and priorities. This tool adds copy
// findings and localized examples without changing the engineering audit.
const accessibility = {
  'incomplete-markup': [['The markup is incomplete.', '标签片段不完整。'],
    ['Provide complete tags and close attribute quotes.', '请补齐标签并闭合属性引号。'], ['<button>Save</button>', '<button>保存</button>']],
  'unnamed-button': [['This button has no detectable accessible name.', '按钮缺少可识别的无障碍名称。'],
    ['Name the action with visible text or an accessible label.', '用可见文字或无障碍标签说明动作。'], ['aria-label="Close settings"', 'aria-label="关闭设置"']],
  'unlabeled-field': [['This field has no detectable accessible label.', '表单字段缺少可识别的无障碍标签。'],
    ['Associate a persistent label with the field.', '为字段关联持续可见的标签。'], ['<label for="email">Email</label>', '<label for="email">电子邮箱</label>']],
  'viewport-zoom-disabled': [['The viewport declaration restricts zoom.', '视口声明限制了缩放。'],
    ['Allow pinch zoom and check reflow on a narrow viewport.', '允许双指缩放，并检查窄视口下的布局重排。'], ['content="width=device-width, initial-scale=1"', 'content="width=device-width, initial-scale=1"']],
  'clickable-static': [['A click action uses a static element without detectable keyboard semantics.', '点击操作使用了缺少可识别键盘语义的静态元素。'],
    ['Use a native button for actions or a link for navigation.', '操作使用原生按钮，导航使用链接。'], ['<button type="button">Show filters</button>', '<button type="button">显示筛选条件</button>']],
  'focus-suppressed': [['The source suppresses the focus outline without a detectable replacement.', '源码取消了焦点描边，也没有可识别的替代样式。'],
    ['Restore the native outline or add a visible indicator.', '恢复原生描边或添加可见焦点指示。'], ['button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }', 'button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }']],
  'focus-visible': [['The snippet has no detectable focus treatment for this control or selector.', '片段未显示此控件或选择器的可识别焦点样式。'],
    ['Keep the visible native outline or add a contrasting :focus-visible style.', '保留可见的原生描边或添加有对比度的 :focus-visible 样式。'], ['button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }', 'button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }']],
} as const satisfies Record<string, readonly [Pair, Pair, Pair]>;

const cta = /^(?:click here|tap here|submit|ok(?:ay)?|continue|learn more|点击这里|点此|提交|确定|继续|了解更多)[.!。！]?$/i;
const error = /^(?:error\b|(?:[\w ]{1,60} )?(?:failed|could not|couldn['’]t|unable to|something went wrong)\b|错误|出错|操作失败|[^。！？\r\n]{0,18}(?:失败|出错|无法))/i;
const empty = /^(?:no (?!error\b)\w|nothing (?:here|found|to show)|empty\b|暂无|没有|未找到|空空如也)/i;
const loading = /^(?:(?:loading|working|processing|please wait)(?:[ .…!]+)?|(?:加载中|正在加载|处理中|请稍候)(?:[ 。…！]+)?)$/i;
const recovery = /(?:^(?:please\s+)?(?:try|retry|check|choose|select|enter|contact|reconnect|refresh|remove|reduce|use|edit|sign in|wait|upload|switch|restore|open)\b|(?:请(?:检查|确认|选择|重新|更换|联系|登录|刷新|等待|上传|缩小|重试)|^(?:重试|再试|重新连接|换一)))/i;
const nextStep = /^(?:(?:please\s+)?(?:create|add|clear|remove|change|adjust|reset|invite|upload|import|browse|search for|try|connect|start|refresh|check|choose)\b|(?:请)?(?:创建|添加|新建|清除|移除|调整|重置|邀请|上传|导入|浏览|搜索|连接|开始|刷新|查看|选择))/i;
const errorDetail = /^(?:error\s*:?\s*|错误[：:]?\s*)/i;
const stateWords = { error: /(?:^|[-_\s])(?:error|failure|invalid)(?:$|[-_\s])/i,
  empty: /(?:^|[-_\s])(?:empty|no-results)(?:$|[-_\s])/i,
  loading: /(?:^|[-_\s])(?:loading|pending|skeleton|spinner)(?:$|[-_\s])/i };
type State = keyof typeof stateWords;
const staticAttr = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*(?:["']([^"']*)["']|\\{\\s*["']([^"']*)["']\\s*\\}|([^\\s>{}"']+))`, 'i')
  .exec(tag)?.slice(1).find((value) => value !== undefined);
const mask = (value: string) => value.replace(/[^\r\n]/g, ' ');
const visibleText = (value: string) => value.replace(/\{\s*(["'])([^{}]*?)\1\s*\}/g, '$2')
  .replace(/&nbsp;|&#160;|&#x[aA]0;/gi, ' ').replace(/\s+/g, ' ').trim();

function sourceText(source: string) {
  let cursor = 0;
  let text = '';
  for (const { tag, index } of markupTags(source)) {
    text += source.slice(cursor, index) + ' ';
    cursor = index + tag.length;
  }
  return visibleText(text + source.slice(cursor));
}

function hasStep(text: string, action: RegExp) {
  return text.split(/[.!?;。！？；，：:]\s*|\s+[–—]\s+/).some((clause) => action.test(clause.trim()));
}

function copyEvidence(source: string, format: string) {
  const evidence: { text: string; index: number; action?: boolean; state?: State }[] = [];
  const tags = format === 'text' ? [] : [...markupTags(source)];
  if (!tags.length) {
    for (const line of source.matchAll(/[^\r\n]+/g)) {
      const hint = /^\s*(cta|button|error|empty(?: state)?|loading(?: state)?|按钮|错误|空态|加载态)\s*[:：]\s*/i.exec(line[0]);
      const category = hint?.[1].toLowerCase() ?? '';
      const action = /^(?:cta|button|按钮)$/.test(category);
      const state = /^(?:error|错误)$/.test(category) ? 'error' : /^(?:empty|空态)/.test(category) ? 'empty' : /^(?:loading|加载态)/.test(category) ? 'loading' : undefined;
      evidence.push({ text: visibleText(line[0].slice(hint?.[0].length ?? 0)), index: line.index, action, state });
    }
    return evidence;
  }

  type Frame = { name: string; start: number; index: number; action: boolean; state?: State; label?: string; nestedState: boolean };
  const frames: Frame[] = [];
  for (const { tag, name: rawName, index, closing } of tags) {
    const name = rawName.toLowerCase();
    if (closing) {
      const last = frames.findLastIndex((frame) => frame.name === name);
      if (last < 0) continue;
      const { start, index: opening, action, state, label, nestedState } = frames[last];
      frames.length = last;
      if (nestedState && !action) continue;
      const body = source.slice(start, index);
      if (!action && !state && /<(?:div|p|h[1-6]|li|section|button)\b/i.test(body)) continue;
      const text = sourceText(body.replace(/<svg\b[^>]*>[\s\S]*?<\/svg\s*>/gi, mask)
        .replace(/<\/(?:button|p|div|li)\s*>/gi, '. '));
      evidence.push({ text: text || label || '', index: opening, action, state });
      continue;
    }
    const action = name === 'button' || name === 'a' && /\shref\s*=/i.test(tag) || staticAttr(tag, 'role') === 'button';
    const marker = [staticAttr(tag, 'data-state'), staticAttr(tag, 'class(?:Name)?'), staticAttr(tag, 'id')].join(' ');
    const state = (Object.keys(stateWords) as State[]).find((key) => stateWords[key].test(marker))
      ?? (staticAttr(tag, 'aria-busy') === 'true' ? 'loading' : undefined);
    const label = staticAttr(tag, 'aria-label');
    if (name === 'input' && /^(?:submit|button)$/i.test(staticAttr(tag, 'type') ?? '')) {
      evidence.push({ text: staticAttr(tag, 'value') ?? label ?? (staticAttr(tag, 'type')?.toLowerCase() === 'submit' ? 'Submit' : ''), index, action: true, state });
    } else if (/\/\s*>$/.test(tag) || /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(name)) {
      if (state || action) evidence.push({ text: label ?? '', index, action, state });
    } else if (action || state || /^(?:p|span|h[1-6]|li|div|small)$/.test(name)) {
      // Generic containers only contribute when their own text supplies a cue.
      // Marked states own nested copy so a recovery action can sit on its own row.
      frames.push({ name, start: index + tag.length, index, action, state, label, nestedState: frames.some((frame) => frame.state) });
    }
  }
  return evidence;
}

export function reviewUxCopyAndA11y({ code, format = 'auto', locale = 'en', strict = false }: {
  code: string; format?: typeof reviewFormats[number]; locale?: Locale; strict?: boolean;
}) {
  const source = code.replace(/<!--[\s\S]*?-->|\/\*[\s\S]*?\*\//g, mask);
  const markup = format === 'html' || format === 'jsx' || format === 'auto' && /<[a-z]/i.test(source);
  const content = markup ? source.replace(/<(?:script|style|pre|code|template|textarea)\b[^>]*>[\s\S]*?<\/(?:script|style|pre|code|template|textarea)\s*>/gi, mask) : source;
  type Finding = { ruleId: string; category: 'copy' | 'a11y'; priority: Priority; startOffset: number; line: number; evidence: string; message: string; fix: string; examples: { en: string; zh: string } };
  const findings: Finding[] = [];
  const seen = new Set<string>();
  const add = (ruleId: string, category: Finding['category'], priority: Priority, startOffset: number, evidence: string, [message, fix, example]: readonly [Pair, Pair, Pair]) => {
    const key = `${ruleId}:${startOffset}`;
    if (seen.has(key)) return;
    seen.add(key);
    const line = source.slice(0, startOffset).split(/\r\n|\r|\n/).length;
    findings.push({ ruleId, category, priority, startOffset, line, evidence, message: t(message, locale), fix: t(fix, locale), examples: { en: example[0], zh: example[1] } });
  };
  if (markup) {
    const issues = auditUiCode(code, format === 'auto' ? 'auto' : format === 'jsx' ? 'react-tailwind' : 'html', { strict }).issues;
    for (const { ruleId, priority, startOffset, snippet } of issues) {
      if (!Object.hasOwn(accessibility, ruleId)) continue;
      if (ruleId === 'focus-visible' && issues.some((issue) => issue.ruleId === 'focus-suppressed' && issue.startOffset === startOffset)) continue;
      add(ruleId, 'a11y', priority, startOffset, snippet, accessibility[ruleId as keyof typeof accessibility]);
    }
  }
  for (const item of copyEvidence(content, markup ? format : 'text')) {
    if (/[{}]/.test(item.text)) continue; // Runtime JSX copy is outside the snippet.
    const { text, action, state } = item;
    const mark = (rule: keyof typeof copyRules) => {
      const [priority, ...copy] = copyRules[rule];
      add(rule, 'copy', priority, item.index, text.slice(0, 150), copy);
    };
    if ((action || !markup) && cta.test(text)) mark('vague-cta');
    if (state === 'error' || !state && error.test(text)) {
      if (!hasStep(text.replace(errorDetail, ''), recovery)) mark('error-no-recovery');
    } else if (state === 'empty' || !state && empty.test(text)) {
      if (!hasStep(text, nextStep)) mark('empty-no-next-step');
    } else if (state === 'loading' || !state && loading.test(text)) {
      if (!/[\p{L}\p{N}]/u.test(text) || loading.test(text)) mark('loading-no-context');
    }
  }
  findings.sort((a, b) => a.priority.localeCompare(b.priority, 'en') || a.line - b.line || a.ruleId.localeCompare(b.ruleId, 'en'));
  const counts = { P0: 0, P1: 0, P2: 0, P3: 0 };
  for (const { priority } of findings) counts[priority]++;
  return {
    ...(findings.some(({ ruleId }) => ruleId === 'incomplete-markup') && { incomplete: true }),
    locale, format: markup ? format === 'auto' ? 'markup' : format : 'text',
    summary: { ...counts, total: findings.length },
    findings: findings.slice(0, 50),
    omittedFindings: Math.max(0, findings.length - 50),
    scope: t(['Static cues only. Verify the rendered UI with a keyboard, zoom, and assistive technology. A visible native focus indicator is valid.', '结果基于静态线索。请在实际界面中验证键盘操作、缩放和辅助技术。可见的原生焦点指示有效。'], locale),
  };
}
