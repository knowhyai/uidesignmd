// Skill 空间数据（共 12 个精选 AI Design Skills · 4 大类）
export interface Skill {
  id: string;
  name: string;
  nameZh: string;
  desc: string;
  descEn: string;
  when: string;      // 适用场景
  whenEn: string;    // 适用场景（英文）
  install: string;   // 安装命令
  installEn?: string;// 非命令行说明的英文版
  url: string;       // GitHub 或来源链接
  stars: string;     // star 数（约数）或来源标签
  starsEn: string;   // 英文标签
}

export interface SkillCat {
  id: string;
  name: string;
  en: string;
  blurb: string;
  blurbEn: string;
  skills: Skill[];
}

export const skillCats: SkillCat[] = [
  {
    id: "official",
    name: "官方出品",
    en: "Official",
    blurb: "Anthropic / Vercel 官方维护，质量最稳",
    blurbEn: "Maintained by Anthropic & Vercel — dependable baselines",
    skills: [
      {
        id: "frontend-design",
        name: "frontend-design",
        nameZh: "前端设计",
        desc: "让 AI 做出有辨识度的视觉设计：先写设计计划、定美学方向、选字体，再写代码。告别紫色渐变+三卡片。",
        descEn: "Makes AI produce distinctive visual design: write a design plan first, pick an aesthetic direction and typography, then code.",
        when: "新建页面、重做落地页，想要一次有味道的设计",
        whenEn: "New landing pages or redesigns that need real visual taste",
        install: "git clone https://github.com/anthropics/skills.git ~/.claude/skills/anthropics",
        url: "https://github.com/anthropics/skills",
        stars: "官方",
        starsEn: "Official",
      },
      {
        id: "web-design-guidelines",
        name: "web-design-guidelines",
        nameZh: "Web 设计规范审查",
        desc: "Vercel 的 Web 界面设计规范：用 \"review my UI\" 触发，逐项检查你的 UI 代码是否合规。",
        descEn: "Vercel's Web Interface Guidelines: trigger with \"review my UI\" to audit your UI code.",
        when: "上线前自查：无障碍、对比度、点击区域",
        whenEn: "Pre-launch audits for accessibility, contrast, and tap targets",
        install: "git clone https://github.com/vercel-labs/agent-skills.git ~/.claude/skills/vercel",
        url: "https://github.com/vercel-labs/agent-skills",
        stars: "官方",
        starsEn: "Official",
      },
      {
        id: "theme-factory",
        name: "theme-factory",
        nameZh: "主题工厂",
        desc: "10 套预设配色+字体主题，一句话套用到幻灯片、文档或落地页。",
        descEn: "Ten preset color and font themes to apply to slides, docs or landing pages.",
        when: "快速换肤、做演示稿",
        whenEn: "Fast theming for decks, docs, and landing pages",
        install: "包含在 anthropics/skills 仓库内",
        installEn: "Included inside the anthropics/skills repository",
        url: "https://github.com/anthropics/skills",
        stars: "官方",
        starsEn: "Official",
      },
    ],
  },
  {
    id: "community",
    name: "社区热门",
    en: "Community",
    blurb: "Star 数最高的社区 skill，实战检验过",
    blurbEn: "Battle-tested community favorites with high adoption",
    skills: [
      {
        id: "taste-skill",
        name: "taste-skill",
        nameZh: "设计品味",
        desc: "反\"AI 味\"布局：1200 行规则，设三个旋钮、跑禁用模式检查，专治千篇一律的落地页。",
        descEn: "Anti-slop layouts: ~1200 lines of rules, three dials, banned-pattern checks.",
        when: "落地页、作品集、改版，想要干净不油腻",
        whenEn: "Landing pages and portfolios that avoid generic AI templates",
        install: 'npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"',
        url: "https://github.com/Leonxlnx/taste-skill",
        stars: "95k",
        starsEn: "95k",
      },
      {
        id: "impeccable",
        name: "impeccable",
        nameZh: "极致打磨",
        desc: "24 个命令+40 个 playbook+反模式检测：shape、audit、critique、polish、bolder…像请了个设计总监坐旁边。",
        descEn: "24 commands, ~40 playbooks, anti-pattern detector. A design director over your shoulder.",
        when: "页面要出彩、要真实（不编产品事实）、做应用或仪表盘",
        whenEn: "Polishing apps, dashboards, and high-craft product UIs",
        install: "npx impeccable install",
        url: "https://github.com/paulbakaus/impeccable",
        stars: "80k",
        starsEn: "80k",
      },
      {
        id: "ui-ux-pro-max",
        name: "ui-ux-pro-max",
        nameZh: "UI/UX 重型知识库",
        desc: "Web/移动/桌面全覆盖：页面、组件、设计系统、无障碍、交互、响应式。想让 AI 真懂设计而不是套模板时用它。",
        descEn: "Heavyweight UI/UX knowledge: pages, components, design systems, a11y, interaction, responsive.",
        when: "复杂应用、设计系统搭建",
        whenEn: "Complex applications and full design system architecture",
        install: "/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill",
        url: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
        stars: "社区",
        starsEn: "Community",
      },
      {
        id: "design-md-skill",
        name: "design-md-skill",
        nameZh: "品牌设计语言索引",
        desc: "74 个真实品牌设计系统（Claude、Linear、Stripe、Apple、Tesla…）的索引 skill，选品牌后自动读对应 DESIGN.md。",
        descEn: "Index of 74 real brand design systems; picks a brand and reads its DESIGN.md.",
        when: "\"做个像 Linear 风格的 pricing page\"这种需求",
        whenEn: "Prompting brand-inspired interfaces like Linear or Stripe",
        install: "mkdir -p ~/.claude/skills/design-md && curl -fsSL https://raw.githubusercontent.com/arumwu/design-md-skill/main/SKILL.md -o ~/.claude/skills/design-md/SKILL.md",
        url: "https://github.com/arumwu/design-md-skill",
        stars: "社区",
        starsEn: "Community",
      },
      {
        id: "lemo-opuscar",
        name: "lemo-opuscar",
        nameZh: "纯代码短片 51 风格",
        desc: "不用视频模型也能出短片：51 种影片风格提示词 + 导演与技术指南（DIRECTOR/TECHNIQUE），Claude 直接写代码逐帧渲染成片，含新增的「实证影像」。",
        descEn: "Short films without a video model: 51 style prompts plus director/technique guides; Claude writes code that renders the film frame by frame.",
        when: "想要一支有风格的短片/动态演示，但不想开 After Effects 或视频模型",
        whenEn: "Code-rendered motion shorts and product demos without video models",
        install: "claude plugin marketplace add lemomo-ai/lemo-opuscar && claude plugin install lemo-opuscar@lemolab",
        url: "https://github.com/lemomo-ai/lemo-opuscar",
        stars: "4.7k",
        starsEn: "4.7k",
      },
    ],
  },
  {
    id: "brand",
    name: "品牌设计语言库",
    en: "Brand Library",
    blurb: "90+ 知名网站的 DESIGN.md，复制即用",
    blurbEn: "90+ real-world DESIGN.md specs ready to drop into your repo",
    skills: [
      {
        id: "awesome-design-md",
        name: "awesome-design-md",
        nameZh: "Awesome DESIGN.md",
        desc: "122k star 的品牌设计语言库：Linear、Stripe、Apple、Vercel、Notion…每个品牌一份 DESIGN.md（配色、字阶、组件、布局），丢进项目让 AI 照着生成。",
        descEn: "122k-star library of brand DESIGN.md files: colors, type scale, components, layout per brand.",
        when: "想要\"Stripe 那种 mesh 渐变感\"、\"Linear 那种极简\"",
        whenEn: "Applying proven brand tokens, type scales, and layout rules",
        install: "git clone --depth 1 https://github.com/VoltAgent/awesome-design-md.git",
        url: "https://github.com/VoltAgent/awesome-design-md",
        stars: "122k",
        starsEn: "122k",
      },
    ],
  },
  {
    id: "special",
    name: "专项技能",
    en: "Specialized",
    blurb: "移动端、动效、UX 审查等垂直场景",
    blurbEn: "Focused craft for mobile UI, motion physics, and UX edge cases",
    skills: [
      {
        id: "ui-ux-designer-skill",
        name: "ui-ux-designer",
        nameZh: "资深 UX 检查清单",
        desc: "把资深设计师的下意识检查编码成 skill：空状态、断网、表格为空时显示什么…AI 生成时自动过一遍。",
        descEn: "Encodes a senior designer's subconscious checks: empty states, offline, etc.",
        when: "表单、列表、详情页这种状态多的界面",
        whenEn: "State-heavy forms, data tables, and detail views",
        install: "见 dev.to 教程，下载 .skill 文件后在 Claude 设置中上传",
        installEn: "Download the .skill package from the dev.to guide and upload in Claude settings",
        url: "https://dev.to/zeeshani42/i-built-a-claude-skill-that-makes-ai-design-like-a-senior-ux-designer-2gdm",
        stars: "教程",
        starsEn: "Guide",
      },
      {
        id: "mobile-ui-design",
        name: "mobile-app-ui-design",
        nameZh: "移动端 UI 设计",
        desc: "8pt 网格、60/30/10 配色、命名模式（浮动统计条、分组卡片…），截图即 debugger：能从截图里看出边框裁切、头像被挡这类渲染 bug。",
        descEn: "8-pt grid, 60/30/10 color, named patterns. Screenshot-as-debugger.",
        when: "移动端 App 界面、设置页、列表页",
        whenEn: "Mobile app screens, settings sheets, and feed layouts",
        install: "git clone https://github.com/ceorkm/mobile-app-ui-design.git ~/.claude/skills/mobile-ui",
        url: "https://github.com/ceorkm/mobile-app-ui-design",
        stars: "社区",
        starsEn: "Community",
      },
      {
        id: "emil-design-eng",
        name: "emil-design-eng",
        nameZh: "动效工程",
        desc: "动画与微交互专项：缓动曲线、弹簧物理、手势反馈，让动效从\"能动\"到\"舒服\"。",
        descEn: "Animation and micro-interactions: easing, spring physics, gesture feedback.",
        when: "页面动效、过渡、加载动画",
        whenEn: "Micro-interactions, transitions, and spring physics",
        install: "在 Claude Skill 市场搜索 emil-design-eng",
        installEn: "Search for emil-design-eng in the Claude Skill marketplace",
        url: "https://web-hobbies.com/en/claude/best-ui-skills-for-claude/",
        stars: "评测推荐",
        starsEn: "Featured",
      },
    ],
  },
];
