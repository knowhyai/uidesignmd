export const gateIndustries = ['software', 'tech', 'gaming', 'product', 'service', 'place'] as const;
export const gateLocales = ['en', 'zh'] as const;
type Industry = typeof gateIndustries[number];
type Locale = typeof gateLocales[number];
type Copy = readonly [string, string];

const industries = {
  software: {
    color: ['Use neutral workspace surfaces, one action color, and separate semantic status colors.', '工作区用中性色，主操作用一种强调色，状态色独立表达。'],
    media: ['Show the real interface using approved example records. Keep decorative textures behind short headlines.', '用获准展示的示例记录呈现真实界面，装饰底纹限于短标题背后。'],
    task: ['Complete the primary task and reach a legible empty, error, or success state.', '完成主任务，并核对空态、错误态或成功态是否清晰。'],
  },
  tech: {
    color: ['Keep code and diagram labels readable. Reserve bright accents for signals or actions.', '保持代码和图表标签清晰，亮色留给信号与操作。'],
    media: ['Use a verified architecture diagram, actual benchmark with context, or working snippet. Use a still before a simulation.', '采用已核实的架构图、注明条件的实测数据或可运行代码。先提供静态图，再加载模拟。'],
    task: ['Read a diagram label and copy a sample without horizontal page scrolling.', '读清图表标签并复制代码样例，页面整体无需横向滚动。'],
  },
  gaming: {
    color: ['Keep HUD, text, and purchase actions distinct from ambient lighting. Pair state colors with a label or shape.', '让 HUD、文字和购买操作从环境光中清晰分离，状态色配合文字或形状。'],
    media: ['Use licensed game captures or clearly labeled concept art. Provide a static poster and manual playback.', '使用获准的游戏实录或明确标注的概念图，同时提供静态封面和手动播放。'],
    task: ['Reach the primary play or purchase action with the trailer paused and motion reduced.', '暂停预告片并启用减动效，验证仍能操作主游玩或购买入口。'],
  },
  product: {
    color: ['Let product colors lead and use one accent for selection or purchase.', '优先呈现产品本色，用一种强调色标记选择或购买。'],
    media: ['Show real product views and an honest size reference. Keep reveal effects away from price and availability.', '提供真实商品图和可核实的尺寸参照。价格和库存信息直接显示。'],
    task: ['Select a variant and verify the matching image, availability, price, and purchase action.', '选择一个规格，核对图片、库存、价格和购买操作。'],
  },
  service: {
    color: ['Use readable text and a single booking or contact accent. Save status colors for feedback.', '保持文字清晰，预约或联系入口共用一种强调色，状态色只用于反馈。'],
    media: ['Use licensed team or work photos and verified credentials. Label illustrative scenes honestly.', '使用获准的团队或工作照片和已核实资质，清楚标注示意场景。'],
    task: ['Reach the booking or contact entry and verify required fields, validation, and confirmation.', '找到预约或联系入口，核对必填字段、校验信息和提交确认。'],
  },
  place: {
    color: ['Set hours, address, and directions in high contrast on a calm background.', '营业时间、地址和路线放在低干扰背景上，保持高对比。'],
    media: ['Use real venue photos and confirmed hours, address, and phone. Keep navigation and safety information static.', '使用真实场地照片与已核实的营业时间、地址和电话，路线与安全信息保持静态。'],
    task: ['Find today’s hours and verify the phone and directions links against the verified venue details.', '找到当天营业时间，并将电话与路线链接和已核实的场地信息逐项核对。'],
  },
} satisfies Record<Industry, Record<string, Copy>>;

const viewports = [
  { width: 1440, height: 900, checks: [
    ['Identify the headline and primary action before scrolling.', '滚动前能辨认主标题和主操作。'],
    ['Check whitespace, visual hierarchy, and large-media crops in both themes.', '核对双主题的留白、视觉层级和大幅素材裁切。'],
  ] },
  { width: 1024, height: 768, checks: [
    ['Check navigation, two-column spacing, and CTA wrapping near compact desktop breakpoints.', '在紧凑桌面断点核对导航、双栏间距和操作按钮换行。'],
    ['Open the main menu and any dialog to check alignment, focus, and content width.', '展开主菜单和对话框，核对对齐、焦点与内容宽度。'],
  ] },
  { width: 768, height: 1024, checks: [
    ['On a portrait tablet, check reflow, touch targets, and actions that normally appear on hover.', '在竖屏平板上核对重排、触控热区和原本依赖悬停的操作。'],
    ['Verify reading order and ensure sticky panels never obscure the next action.', '核对阅读顺序，确保吸附面板不会遮挡下一步操作。'],
  ] },
  { width: 390, height: 844, checks: [
    ['Check with touch and increased text size. Aim for 44 px touch targets and leave space around adjacent actions.', '用触控与放大字号验证，触控热区以 44 px 为目标，相邻操作留出间距。'],
    ['Check the static media fallback, keyboard or soft keyboard flow, and zero page-level horizontal overflow.', '核对静态素材降级、实体或软键盘流程，以及全页零横向溢出。'],
  ] },
] as const;

const playwright = String.raw`import assert from 'node:assert/strict';
import { chromium } from 'playwright';

if (!process.argv[2]) throw new Error('Usage: node browser-gate.mjs http://127.0.0.1:PORT/path/');
const url = new URL(process.argv[2]);
if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an HTTP(S) preview URL');
const sizes = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_EXE });

try {
  for (const [width, height] of sizes) {
    const touch = width <= 768;
    for (const colorScheme of ['light', 'dark']) {
      for (const mode of ['default', 'reduced', 'no-js']) {
        const context = await browser.newContext({
          viewport: { width, height }, colorScheme, hasTouch: touch, isMobile: touch,
          javaScriptEnabled: mode !== 'no-js',
          reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
        });
        try {
          await context.addInitScript(() => {
            const observed = new WeakSet();
            let contexts = [];
            let peak = 0;
            window.readBrowserGateWebGL = () => peak;
            for (const prototype of [HTMLCanvasElement.prototype, globalThis.OffscreenCanvas?.prototype]) {
              if (!prototype) continue;
              const original = prototype.getContext;
              prototype.getContext = function (type, ...args) {
                const result = original.call(this, type, ...args);
                if (result && /^(?:webgl2?|experimental-webgl)$/i.test(type)) {
                  if (!observed.has(result)) {
                    observed.add(result);
                    contexts.push(new WeakRef(result));
                  }
                  contexts = contexts.filter((ref) => ref.deref());
                  peak = Math.max(peak, contexts.filter((ref) => !ref.deref().isContextLost()).length);
                }
                return result;
              };
            }
          });
          const page = await context.newPage();
          const errors = [];
          page.on('pageerror', (error) => errors.push(error.message));
          const response = await page.goto(url.href, { waitUntil: 'load' });
          assert.ok(response?.ok(), 'Load the intended route');
          await page.evaluate(() => document.fonts.ready);
          const layout = await page.evaluate(() => ({
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            scalesToViewport: innerWidth <= screen.width,
          }));
          assert.ok(layout.scalesToViewport, 'Use a viewport meta tag for touch layouts');
          assert.ok(layout.overflow <= 1, 'Unexpected horizontal page overflow');
          assert.deepEqual(errors, [], 'Review uncaught page errors');
          const peaks = await Promise.all(page.frames().map((frame) =>
            frame.evaluate(() => window.readBrowserGateWebGL?.() ?? 0)));
          assert.ok(peaks.reduce((total, peak) => total + peak, 0) <= (touch || mode === 'reduced' ? 0 : 4), 'Review the WebGL budget');
          console.log({ width, height, colorScheme, mode, layout, peaks });
        } finally {
          await context.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}
`;

export function browserGateChecklist(industry: Industry, locale: Locale = 'en') {
  const language = locale === 'zh' ? 1 : 0;
  const localize = (pair: Copy) => pair[language];
  const guidance = industries[industry];
  return {
    industry,
    locale,
    status: 'not_run',
    viewports: viewports.map(({ width, height, checks }) => ({ width, height, requiredChecks: [...checks, guidance.task].map(localize) })),
    industryBoundaries: { color: localize(guidance.color), media: localize(guidance.media) },
    webgl: {
      maxConcurrentContexts: 4,
      mobileContexts: 0,
      reducedMotionContexts: 0,
      fallback: localize(['Use a static frame on touch, narrow layouts, and reduced motion. Release unused contexts and test context loss.', '触控、窄屏和减动效模式使用静态画幅。释放闲置上下文并测试上下文丢失。']),
    },
    browser: {
      command: 'node browser-gate.mjs http://127.0.0.1:4321/',
      script: playwright,
      checks: [
        ['Save the script as browser-gate.mjs in a project with Playwright and Chromium installed. Run against the built preview.', '在已安装 Playwright 和 Chromium 的项目中保存为 browser-gate.mjs，对构建预览执行。'],
        ['Walk the main path using Tab, Shift+Tab, Enter, and Escape. Check focus, labels, and touch controls.', '使用 Tab、Shift+Tab、Enter 和 Escape 操作主要路径，检查焦点、标签和触控控件。'],
        ['Compare 100% and 200% zoom, long translations, both themes, and content with scripts disabled.', '对比 100% 和 200% 缩放、长译文、双主题与禁用脚本时的内容。'],
        ['Repeat WebGL measurement after interacting. Check worker-owned and dynamically replaced canvases separately.', '交互后复测 WebGL，并单独检查 Worker 内及动态替换的画布。'],
        ['Record browser and OS versions, viewport, theme, result and screenshot. Repeat the tablet and phone checks on physical devices.', '记录浏览器与系统版本、视口、主题、结果和截图，并在实体平板与手机上复测。'],
      ].map(localize),
    },
  };
}
