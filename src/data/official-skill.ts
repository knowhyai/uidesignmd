type Localized = { en: string; zh: string };
type Recipe = { id: string; title: Localized; summary: Localized; base: string; secondary: string; motion: string };
type Review = { id: string; title: Localized; guidance: Localized };

const copy = (en: string, zh: string): Localized => ({ en, zh });

export const installCommand = 'npx skills add knowhyai/uidesignmd';
export const referencePath = '/skills/references/';
export const skillLabels = {
  title: copy('Install the Official UIDesignMD Agent Skill', '安装 UIDesignMD 官方 Agent Skill'),
  intro: copy('Build with a design reference, then review the result in the browser.', '从设计参考出发搭建界面，再到浏览器实测成品。'),
  clients: copy('Run in your project and select Claude Code, Codex, or Cursor.', '在项目目录运行命令，选择 Claude Code、Codex 或 Cursor。'),
  copyInstall: copy('Copy install command', '复制安装命令'),
  mcp: copy('Connect MCP', '连接 MCP'),
  workflow: copy('Design workflow', '设计流程'),
  direction: copy('Choose a direction', '锁定美学方向'),
  assemble: copy('Assemble the UI', '组装界面'),
  refine: copy('Review and refine', '评审与精修'),
  verify: copy('Verify in the browser', '浏览器验收'),
  references: copy('Skill references', '技能参考分册'),
  remix: copy('DESIGN.md Remix Recipes', 'DESIGN.md 美学混搭配方'),
  base: copy('Base', '基础'),
  secondary: copy('Secondary', '借鉴'),
  remixIntro: copy('Choose a base design system and borrow one idea from a second reference.', '选一套设计系统作为基础，再从另一套参考中借用一个明确的设计手法。'),
  critiques: copy('UI Critique Vocabulary', 'UI 设计评审词汇'),
  critiqueIntro: copy('Choose what your agent should review or refine. Paste the prompt with the relevant UI code or page.', '选择要评审或精修的方向，将提示词连同相关界面代码或页面交给 Agent。'),
  copyPrompt: copy('Copy prompt', '复制提示词'),
  prompt: copy('Agent prompt', 'Agent 提示词'),
  tasteReference: copy('Taste & direction', '审美方向与浏览器验收'),
  critiqueReference: copy('Critique vocabulary', '评审词汇分册'),
  remixReference: copy('Remix handbook', '混搭配方分册'),
  guideTitle: copy('Community inspiration', '开源社区致谢'),
  browse: copy('Browse the skills directory', '浏览技能目录'),
  directory: copy('UI Skills directory', 'UI Skills 目录'),
};

export const recipes: Recipe[] = [
  { id: 'precision-workspace', title: copy('Precision workspace', '精密工作台'), base: 'linear.app', secondary: 'vercel', motion: 'press',
    summary: copy('Issue trackers and operations tools. Use compact grotesk, code mono, and near-black surfaces with indigo actions. Borrow compact command and shortcut presentation.', '适合工单与运营工具。用紧凑无衬线、等宽代码字体和近黑底色，以靛蓝突出操作。借鉴紧凑的命令和快捷键呈现。') },
  { id: 'ledger-clarity', title: copy('Ledger clarity', '清晰账本'), base: 'mercury', secondary: 'stripe', motion: 'number-ticker',
    summary: copy('Finance dashboards and billing. Use a clean sans, tabular numerals, and blue on cool pale surfaces. Borrow the grouping of totals and details.', '适合财务看板和账单。用利落无衬线、等宽数字与浅冷底上的蓝色操作色。借鉴总计与明细的分组。') },
  { id: 'editorial-library', title: copy('Editorial library', '编辑式知识库'), base: 'notion', secondary: 'wired', motion: 'spring-accordion',
    summary: copy('Research portals and knowledge bases. Use readable sans, paper surfaces, and sparing indigo. Borrow headline hierarchy and horizontal rules.', '适合研究门户与知识库。用易读无衬线、纸感底色和少量靛蓝。借鉴标题层级与分隔线。') },
  { id: 'product-discovery', title: copy('Product discovery', '产品探索'), base: 'airbnb', secondary: 'apple', motion: 'morphing-dialog',
    summary: copy('Booking and product catalogs. Use friendly sans and coral-red actions on white. Borrow framing and whitespace around product media.', '适合预订和产品目录。用亲切的无衬线与白底珊瑚红操作色。借鉴产品媒体的构图与留白。') },
  { id: 'sports-launch', title: copy('Sports launch', '运动新品发布'), base: 'nike', secondary: 'playstation', motion: 'blur-word-stagger',
    summary: copy('Athletic campaigns and collections. Use condensed display type, black and white, and a sparse accent. Borrow the sequencing of hero imagery and titles.', '适合运动品牌活动和系列页。用窄体标题与黑白底色，少量使用强调色。借鉴首屏影像与标题的叙事顺序。') },
  { id: 'developer-handbook', title: copy('Developer handbook', '开发者手册'), base: 'mintlify', secondary: 'supabase', motion: 'copy-morph-button',
    summary: copy('API references and integration guides. Use neutral sans, code mono, and teal actions on white. Borrow the grouping of setup steps and code.', '适合 API 文档和集成指南。用中性无衬线与等宽代码字体，白底上用青绿突出操作。借鉴安装步骤与代码的分组。') },
  { id: 'calm-insights', title: copy('Calm insights', '安静的洞察'), base: 'oura', secondary: 'claude', motion: 'morph',
    summary: copy('Wellbeing tools and personal reports. Pair editorial serif with readable sans, warm paper, and restrained blue. Borrow the treatment of supporting notes.', '适合健康趋势工具和个人报告。搭配编辑式衬线标题与易读无衬线，使用暖纸色和克制的蓝色。借鉴辅助注释的呈现。') },
  { id: 'curated-storefront', title: copy('Curated storefront', '精选店面'), base: 'shopify', secondary: 'pinterest', motion: 'toast',
    summary: copy('Catalog shops and maker marketplaces. Use grotesk display, neutral body type, and black ink on ivory. Borrow photo-led discovery.', '适合零售目录与创作市集。用无衬线展示字体和中性正文字体，将墨黑落在象牙白上。借鉴图片引导的探索方式。') },
];

export const reviews: Review[] = [
  { id: 'critique', title: copy('Explain where the hierarchy or flow breaks down.', '解释信息层级或操作流程在哪里失效。'), guidance: copy('Rank findings by user impact and point to the affected screen or control.', '按用户影响排序，并指出具体页面或控件。') },
  { id: 'audit', title: copy('Find reproducible accessibility and layout issues.', '查找可复现的无障碍和布局问题。'), guidance: copy('Return line references, conditions, and fixes for each reproducible issue.', '为每个可复现的问题给出代码行、复现条件与修复方法。') },
  { id: 'polish', title: copy('Refine focus, press feedback, and spacing.', '精修焦点、按压反馈与间距。'), guidance: copy('Refine focus, press feedback, and alignment. Verify reduced motion and zero unexpected layout shift.', '精修焦点、按压和对齐。验证减少动态效果与零意外布局偏移。') },
  { id: 'bolder', title: copy('Give the main action or heading more weight.', '突出主要操作或标题。'), guidance: copy('Use the existing type scale and action tokens to strengthen the hierarchy, then compare the reading order.', '用现有字号层级和操作色令牌加强信息层级，再对比阅读顺序。') },
  { id: 'quieter', title: copy('Turn down competing accents and motion.', '收敛相互争夺注意力的强调色与动效。'), guidance: copy('Reduce secondary emphasis while keeping selected, focus, and error states distinct.', '减弱次要元素的强调，保持选中、焦点和错误状态清晰。') },
  { id: 'de-slop', title: copy('Replace stock visual patterns with product cues.', '用产品自身的视觉线索取代套模板的表现。'), guidance: copy('Use audit_anti_ai_slop to find relevant rules. Replace stock patterns with product-specific choices and preserve the flow.', '用 audit_anti_ai_slop 找到相关规则。用贴合产品的视觉选择替代套路，保留现有操作流程。') },
];

export function recipePrompt({ title, summary, base, secondary, motion }: Recipe) {
  return copy(
    `Apply the “${title.en}” recipe. Read ${base} and ${secondary} with get_design_md in full mode. ${summary.en} Export ${base} tokens with export_theme_tokens. Try get_interaction_snippet with id "${motion}" if the motion supports the task. Verify both themes at desktop and 375 px.`,
    `应用「${title.zh}」配方。用 get_design_md 的 full 模式读取 ${base} 和 ${secondary}。${summary.zh}用 export_theme_tokens 导出 ${base} 的令牌。动效有助于完成任务时，用 get_interaction_snippet（id 为 "${motion}"）。在桌面和 375 px 下验证双主题。`,
  );
}

export function reviewPrompt({ id, guidance }: Review) {
  return copy(
    `Run ${id} on this UI. Call audit_ui_code on the relevant markup and check_color_contrast on rendered foreground and background pairs in both themes. ${guidance.en} Verify the result in the browser.`,
    `对当前界面执行 ${id}。用 audit_ui_code 检查相关源码，用 check_color_contrast 检查亮暗主题下实际渲染的前景与背景色。${guidance.zh}最后在浏览器验收。`,
  );
}

export const skillTranslations = [
  ...Object.values(skillLabels),
  ...recipes.flatMap((recipe) => [recipe.title, recipePrompt(recipe)]),
  ...reviews.flatMap((review) => [review.title, reviewPrompt(review)]),
];
