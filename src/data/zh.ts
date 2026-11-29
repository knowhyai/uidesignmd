// Vibe Coding 设计学习资源 · 双语数据
// 整理时间：2026-10-17，共 29 个资源，5 大类

export interface Resource {
  name: string;
  nameEn?: string;
  url: string;
  desc: string;
  descEn: string;
  tags: string[];
  iconSet: "si" | "lucide";
  iconName: string;
}

export interface Category {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  resources: Resource[];
}

export const site = {
  title: "Vibe Coding 设计学习资源",
  subtitle: "说清想要什么，AI 才能一次做对",
  meta: "整理时间：2026-10-17 · 共 29 个资源 · 5 大类",
  nav: ["术语词典", "系统教程", "灵感库", "组件模板", "前端教程", "学习顺序"],
};

export const categories: Category[] = [
  {
    id: "glossary",
    title: "一、说清需求：UI 术语词典",
    titleEn: "1. UI Glossaries & Naming",
    subtitle:
      "vibe coding 做设计的核心瓶颈是“说不清想要什么”。把“那种图片参差不齐往下流的布局”说成“瀑布流 / Masonry”，AI 一次做对的概率大很多。这类网站就是帮你做“翻译”的，这一类最值得先看。",
    subtitleEn:
      "Translate plain descriptions into exact UI terms, easings, camera moves, and font pairings so AI nails it on the first pass.",
    resources: [
      {
        name: "NameThatUI",
        url: "https://namethatui.com/",
        desc: "UI 视觉词典：用大白话描述想要的效果，得到准确术语 + 可直接粘贴给 AI 编程助手的 prompt。站内有 Bento Grid、轮播、骨架屏、Toast 等上百个模式，每个都带 prompt。",
        descEn: "Visual UI dictionary mapping plain descriptions to exact pattern names and copy-ready AI coding prompts across 100+ patterns.",
        tags: ["英文", "免费", "术语→Prompt"],
        iconSet: "lucide",
        iconName: "book-open",
      },
      {
        name: "沉思波 Vibe Coding 学习中心 · 术语图鉴",
        nameEn: "Chensibo Vibe Coding UI Glossary",
        url: "https://www.chensibo.cn/glossary.html",
        desc: "中文 26 条术语，教你把“鼠标放上去有个小提示”说成“给按钮加 Tooltip”。另有需求四要素方法论，适合第一次用 AI 做东西的人。",
        descEn: "26 Chinese UI glossary entries turning everyday wording into clear component specs, paired with a four-part prompt framework.",
        tags: ["中文", "免费", "方法论"],
        iconSet: "lucide",
        iconName: "languages",
      },
      {
        name: "easings.net",
        url: "https://easings.net/",
        desc: "Easing 函数速查站：30 种缓动曲线可视化对照，附每种的 CSS cubic-bezier 值和适用场景，选缓动前先来这里看“手感”。",
        descEn: "Visual cheat sheet of 30 easing curves with copyable CSS cubic-bezier values to pick the right motion feel.",
        tags: ["英文", "免费", "开源", "缓动曲线"],
        iconSet: "lucide",
        iconName: "spline",
      },
      {
        name: "AI Camera Movements",
        url: "https://www.aicameramovements.com/",
        desc: "运镜提示词库：按运镜名搜索或分类筛选，每个运镜配循环预览和可复制 prompt，四段式模板（动作 / 速度 / 构图 / 落点）。",
        descEn: "Searchable camera movement library with looping previews and four-part structured prompts for motion direction.",
        tags: ["英文", "免费", "运镜→Prompt"],
        iconSet: "lucide",
        iconName: "clapperboard",
      },
      {
        name: "fontjoy",
        url: "https://fontjoy.com/",
        desc: "AI 字体搭配生成器：用深度学习给标题和正文找搭档字体，一键生成多套组合，附搭配原理说明。",
        descEn: "Deep-learning font pairing generator that matches display and body typefaces with contrast controls.",
        tags: ["英文", "免费", "字体搭配"],
        iconSet: "lucide",
        iconName: "type",
      },
      {
        name: "awesome-fonts",
        url: "https://github.com/brabadu/awesome-fonts",
        desc: "字体资源策展清单：字体发现与搭配工具、真实案例库、免费可商用英文字体索引，找字体时当目录查。",
        descEn: "Curated index of free commercial fonts, pairing tools, and real-world typography showcases.",
        tags: ["英文", "免费", "开源", "字体索引"],
        iconSet: "si",
        iconName: "github",
      },
    ],
  },
  {
    id: "courses",
    title: "二、系统学 Vibe Coding",
    titleEn: "2. Vibe Coding Guides & Courses",
    subtitle: "从提示词、上下文管理到完整工程闭环，选一条路径走一遍。",
    subtitleEn: "End-to-end tutorials covering prompting, context engineering, quality gates, and motion design skills.",
    resources: [
      {
        name: "vibe-coding-cn",
        url: "https://github.com/tradecatlabs/vibe-coding-cn",
        desc: "中文从入门到精通教程：Prompt、Skill、上下文管理、Quality Gate、从想法到产品的完整工程闭环。",
        descEn: "Open-source Chinese handbook from beginner to shipping: prompts, skills, context management, and quality gates.",
        tags: ["中文", "免费", "开源"],
        iconSet: "si",
        iconName: "github",
      },
      {
        name: "Where to Learn Vibe Coding for Free",
        url: "https://zalt.me/blog/learn-vibe-coding-free",
        desc: "免费学习路径指南：The Vibecoder's Handbook（免费章节）+ DeepLearning.AI 的 Vibe Coding 101 + Codecademy 入门课，组合成一套免费课程表。",
        descEn: "Structured free curriculum combining The Vibecoder's Handbook, DeepLearning.AI Vibe Coding 101, and Codecademy.",
        tags: ["英文", "免费", "学习路径"],
        iconSet: "lucide",
        iconName: "route",
      },
      {
        name: "7 Best Vibe Coding Courses",
        url: "https://www.hostinger.com/tutorials/vibe-coding-courses/",
        desc: "7 家课程横评：Coursera（最适合新手）、Udemy（自学做项目）、Codecademy（交互练习）、freeCodeCamp（免费）等。",
        descEn: "Side-by-side comparison of 7 vibe coding courses across Coursera, Udemy, Codecademy, and freeCodeCamp.",
        tags: ["英文", "免费", "横评"],
        iconSet: "si",
        iconName: "hostinger",
      },
      {
        name: "Best Vibe Coding Courses for Non-Technical Founders",
        url: "https://www.datacamp.com/blog/best-vibe-coding-course-for-non-technical-founders",
        desc: "面向非技术背景的课程对比，DataCamp 的 Replit 实战课约 3 小时能做出可部署应用。",
        descEn: "Course roundup tailored to non-technical builders, highlighting hands-on deployable app tracks.",
        tags: ["英文", "免费", "非技术背景"],
        iconSet: "si",
        iconName: "datacamp",
      },
      {
        name: "Stop Typing Vague Prompts",
        url: "https://leafyte.medium.com/stop-typing-vague-prompts-how-students-can-get-better-at-vibe-coding-62785a9040dc",
        desc: "专治“提示词太模糊”：一次只改一件事、给窄范围修正指令，并附可直接套用的 prompt 模板（角色 / 目标 / 约束 / 不要做清单 / 验收标准）。",
        descEn: "Practical playbook for fixing vague prompts with narrow diffs and a reusable Role / Goal / Constraints / Acceptance template.",
        tags: ["英文", "免费", "Prompt 模板"],
        iconSet: "si",
        iconName: "medium",
      },
      {
        name: "motion-design-skill",
        url: "https://github.com/LottieFiles/motion-design-skill",
        desc: "给 AI agent 用的动效设计原则 skill：时长、缓动、编排节奏规则化（含迪士尼 12 原则），照着它让 AI 做动效更稳。",
        descEn: "LottieFiles agent skill codifying timing, easing, choreography, and Disney's 12 animation principles.",
        tags: ["英文", "免费", "开源", "动效原则"],
        iconSet: "si",
        iconName: "lottiefiles",
      },
    ],
  },
  {
    id: "inspiration",
    title: "三、设计灵感库：找参照",
    titleEn: "3. Design Inspiration & References",
    subtitle:
      "先有参照再让 AI 写，返工少一半。按“真实产品截图”（学 UX 决策、抄布局逻辑）和“创意概念”（定视觉方向）两类分。",
    subtitleEn: "Pick real-product flows and landing-page benchmarks before prompting to cut rework in half.",
    resources: [
      {
        name: "Mobbin",
        url: "https://mobbin.com/",
        desc: "真实 App（Airbnb、Spotify、Duolingo 等）的截图与完整用户流程，按登录、结算、空状态等场景分类。免费版有限，Pro 约 $10/月。",
        descEn: "Real mobile & web app flows from Airbnb, Spotify, and Duolingo organized by onboarding, checkout, and empty states.",
        tags: ["英文", "部分免费", "真实产品"],
        iconSet: "lucide",
        iconName: "smartphone",
      },
      {
        name: "Refero",
        url: "https://refero.design/",
        desc: "网页版 Mobbin：11 万+ 真实 SaaS 网页按定价页、文档页、用户评价等组件分类，有免费档。",
        descEn: "110k+ real SaaS web screens indexed by pricing tables, docs, testimonials, and UI patterns with a free tier.",
        tags: ["英文", "免费档", "真实产品"],
        iconSet: "lucide",
        iconName: "panel-top",
      },
      {
        name: "Collect UI",
        url: "https://collectui.com/",
        desc: "把 Dribbble 作品按登录表单、404 页、个人主页等组件分类聚合，免费、每日更新，找某个具体组件看 20 种做法最快。",
        descEn: "Daily component-sorted showcase for login forms, 404 pages, profiles, and focused UI states.",
        tags: ["英文", "免费", "组件灵感"],
        iconSet: "lucide",
        iconName: "layout-grid",
      },
      {
        name: "Dribbble",
        url: "https://dribbble.com/",
        desc: "设计师社区，看排版、配色、动效趋势。",
        descEn: "Global designer showcase for exploring typography, palette, and motion trends.",
        tags: ["英文", "免费", "创意概念"],
        iconSet: "si",
        iconName: "dribbble",
      },
      {
        name: "Behance",
        url: "https://www.behance.net/",
        desc: "完整项目案例，看设计师怎么做整套方案。",
        descEn: "Full case studies revealing end-to-end visual systems and brand identity decisions.",
        tags: ["英文", "免费", "创意概念"],
        iconSet: "si",
        iconName: "behance",
      },
      {
        name: "Awwwards",
        url: "https://www.awwwards.com/",
        desc: "全球顶尖网页设计评选，找前沿交互灵感。",
        descEn: "Award-winning web experiences highlighting cutting-edge layout and scroll interaction craft.",
        tags: ["英文", "免费", "创意概念"],
        iconSet: "si",
        iconName: "awwwards",
      },
      {
        name: "Lapa Ninja",
        url: "https://www.lapa.ninja/",
        desc: "落地页专项灵感库，收录大量真实落地页设计。",
        descEn: "Focused landing page gallery featuring thousands of live SaaS and product homepages.",
        tags: ["英文", "免费", "落地页"],
        iconSet: "lucide",
        iconName: "globe",
      },
      {
        name: "Land-book",
        url: "https://land-book.com/",
        desc: "落地页专项灵感库，按风格与行业筛选网站首页设计。",
        descEn: "Curated website gallery filterable by visual style, product type, and industry.",
        tags: ["英文", "免费", "落地页"],
        iconSet: "lucide",
        iconName: "compass",
      },
      {
        name: "15 Best Web Design Inspiration Sites (2026)",
        url: "https://colorlib.com/wp/showcase-inspiration-sites-web-design/",
        desc: "上面这些站的横向对比表：按需求选站（要 App 模式看 Mobbin、要 SaaS 组件看 Refero、要落地页看 Lapa Ninja 等）。",
        descEn: "Comparison guide showing which inspiration site fits each job — app flows, SaaS patterns, or landing pages.",
        tags: ["英文", "免费", "横评"],
        iconSet: "lucide",
        iconName: "award",
      },
    ],
  },
  {
    id: "components",
    title: "四、AI 直接可用的组件与模板：抄作业",
    titleEn: "4. AI-Ready Components & Templates",
    subtitle: "赶时间直接生成，白拿 prompt 和组件，解决“空白画布”问题。",
    subtitleEn: "Production React/CSS component libraries, prompt marketplaces, and layout blueprints to skip the blank canvas.",
    resources: [
      {
        name: "v0.app",
        url: "https://v0.app/",
        desc: "Vercel 出品：文字描述直接生成 React + Tailwind + shadcn/ui 的生产级组件。",
        descEn: "Vercel's UI generator turning natural language into production React, Tailwind, and shadcn/ui code.",
        tags: ["英文", "免费档", "AI 生成"],
        iconSet: "si",
        iconName: "vercel",
      },
      {
        name: "21st.dev",
        url: "https://21st.dev/",
        desc: "开源 React 组件市场：每个组件都附“一键复制 prompt”，粘贴到 Cursor / v0 就能生成适配你项目的代码；还支持 MCP 接入。",
        descEn: "Open-source React component registry with one-click AI prompts for Cursor/v0 and native MCP support.",
        tags: ["英文", "免费", "开源", "MCP"],
        iconSet: "lucide",
        iconName: "blocks",
      },
      {
        name: "shadcn/ui",
        url: "https://ui.shadcn.com/",
        desc: "复制粘贴式 React 组件库（v0 生成代码用的就是这套），代码拿来即归你，可随意改。",
        descEn: "Copy-and-own accessible React component collection built on Radix & Tailwind — the foundation behind v0.",
        tags: ["英文", "免费", "开源"],
        iconSet: "si",
        iconName: "shadcnui",
      },
      {
        name: "10 种 Vibe Coding 网站设计灵感",
        nameEn: "10 Vibe Coding Website Design Ideas",
        url: "https://www.aiposthub.com/vibe-coding-website-ideas/",
        desc: "10 个完整网站创意（热成像风格首页、音频可视化等），每个都带可直接使用的 prompt 和实现小提醒（繁体中文）。",
        descEn: "10 distinctive site concepts (thermal hero, audio visualizers, etc.) with copyable prompts and build tips.",
        tags: ["繁体中文", "免费", "Prompt"],
        iconSet: "lucide",
        iconName: "sparkles",
      },
      {
        name: "animate.css",
        url: "https://github.com/animate-css/animate.css",
        desc: "最常用的纯 CSS 动效库：77 个开箱即用的入场 / 退场 / 强调动画，按 7 大类组织，加个类名就能用，另支持减少动态偏好。",
        descEn: "77 drop-in pure CSS entrance, exit, and attention animations with built-in prefers-reduced-motion support.",
        tags: ["英文", "免费", "开源", "CSS 动效"],
        iconSet: "lucide",
        iconName: "wand-sparkles",
      },
      {
        name: "SpinKit",
        url: "https://github.com/tobiasahlin/SpinKit",
        desc: "纯 CSS loading 动画集合：旋转、脉冲、波浪、骨架感十几种加载样式，复制即用，加载反馈不用再手写。",
        descEn: "Pure CSS loading spinners, pulses, and waves you can paste directly without external dependencies.",
        tags: ["英文", "免费", "开源", "加载动画"],
        iconSet: "lucide",
        iconName: "loader",
      },
      {
        name: "apple-bento-grid",
        url: "https://github.com/hubeiqiao/apple-bento-grid",
        desc: "Apple 风便当盒布局模板：3 套布局模板与卡片类型分布规则（Hero / Stat / Quote 各放哪、占几格），附设计系统文档。",
        descEn: "Three Apple-style Bento Grid templates with card-span distribution rules and design-system docs.",
        tags: ["英文", "免费", "开源", "Bento 布局"],
        iconSet: "lucide",
        iconName: "grid-2x2",
      },
    ],
  },
  {
    id: "frontend",
    title: "五、前端实现教程：想自己动手时看",
    titleEn: "5. Frontend Craft Tutorials",
    subtitle: "AI 生成之后想微调样式时，这些教程帮你理解底层是怎么实现的。",
    subtitleEn: "Focused CSS & layout deep dives for polishing AI-generated markup by hand.",
    resources: [
      {
        name: "CSS 三行代码实现瀑布流",
        nameEn: "CSS Masonry in 3 Lines (Grid Lanes)",
        url: "https://segmentfault.com/a/1190000047543077",
        desc: "讲 CSS 新特性 Grid Lanes：display: grid-lanes 三行搞定瀑布流，不用 JS 算位置，附报纸式复杂版式等进阶玩法。（注：Grid Lanes 目前仍是实验性 CSS 特性）",
        descEn: "Deep dive into experimental CSS Grid Lanes (display: grid-lanes) for native masonry layouts without JS.",
        tags: ["中文", "免费", "CSS"],
        iconSet: "si",
        iconName: "css3",
      },
    ],
  },
];

export const learningPath = {
  title: "建议的学习顺序",
  titleEn: "Recommended Learning Path",
  steps: [
    {
      n: "1",
      text: "先看 NameThatUI（术语词典），建立“效果→术语”的映射，这是 vibe coding 设计的最小可用技能；",
      textEn: "Start with NameThatUI to map visual effects to exact UI terms — the minimum viable skill for AI design.",
    },
    {
      n: "2",
      text: "挑一个系统教程走一遍完整流程；",
      textEn: "Follow one structured vibe coding guide from prompt to quality gate.",
    },
    {
      n: "3",
      text: "做东西时去灵感库找 2–3 个参照，截图或描述丢给 AI；",
      textEn: "Grab 2–3 real product references from Mobbin or Refero before prompting.",
    },
    {
      n: "4",
      text: "赶时间直接用 v0 / 21st.dev 生成，白拿 prompt 和组件。",
      textEn: "When shipping fast, start from v0 or 21st.dev components and customize from there.",
    },
  ],
};

export const footer = {
  brand: "KNOWHY · 新知无尽",
  note: "knowhy.net 旗下站点 · design.knowhy.net",
};
