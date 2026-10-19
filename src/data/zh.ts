// Vibe Coding 设计学习资源 · 中文数据
// 整理时间：2026-10-17，共 29 个资源，5 大类

export interface Resource {
  name: string;
  url: string;
  desc: string;
  tags: string[];
}

export interface Category {
  id: string;
  title: string;
  subtitle: string;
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
    subtitle:
      "vibe coding 做设计的核心瓶颈是“说不清想要什么”。把“那种图片参差不齐往下流的布局”说成“瀑布流 / Masonry”，AI 一次做对的概率大很多。这类网站就是帮你做“翻译”的，这一类最值得先看。",
    resources: [
      {
        name: "NameThatUI",
        url: "https://namethatui.com/",
        desc: "UI 视觉词典：用大白话描述想要的效果，得到准确术语 + 可直接粘贴给 AI 编程助手的 prompt。站内有 Bento Grid、轮播、骨架屏、Toast 等上百个模式，每个都带 prompt。",
        tags: ["英文", "免费", "术语→Prompt"],
      },
      {
        name: "沉思波 Vibe Coding 学习中心 · 术语图鉴",
        url: "https://www.chensibo.cn/glossary.html",
        desc: "中文 26 条术语，教你把“鼠标放上去有个小提示”说成“给按钮加 Tooltip”。另有需求四要素方法论，适合第一次用 AI 做东西的人。",
        tags: ["中文", "免费", "方法论"],
      },
      {
        name: "easings.net",
        url: "https://easings.net/",
        desc: "Easing 函数速查站：30 种缓动曲线可视化对照，附每种的 CSS cubic-bezier 值和适用场景，选缓动前先来这里看“手感”。",
        tags: ["英文", "免费", "开源", "缓动曲线"],
      },
      {
        name: "AI Camera Movements",
        url: "https://www.aicameramovements.com/",
        desc: "运镜提示词库：按运镜名搜索或分类筛选，每个运镜配循环预览和可复制 prompt，四段式模板（动作 / 速度 / 构图 / 落点）。",
        tags: ["英文", "免费", "运镜→Prompt"],
      },
      {
        name: "fontjoy",
        url: "https://fontjoy.com/",
        desc: "AI 字体搭配生成器：用深度学习给标题和正文找搭档字体，一键生成多套组合，附搭配原理说明。",
        tags: ["英文", "免费", "字体搭配"],
      },
      {
        name: "awesome-fonts",
        url: "https://github.com/brabadu/awesome-fonts",
        desc: "字体资源策展清单：字体发现与搭配工具、真实案例库、免费可商用英文字体索引，找字体时当目录查。",
        tags: ["英文", "免费", "开源", "字体索引"],
      },
    ],
  },
  {
    id: "courses",
    title: "二、系统学 Vibe Coding",
    subtitle: "从提示词、上下文管理到完整工程闭环，选一条路径走一遍。",
    resources: [
      {
        name: "vibe-coding-cn",
        url: "https://github.com/tradecatlabs/vibe-coding-cn",
        desc: "中文从入门到精通教程：Prompt、Skill、上下文管理、Quality Gate、从想法到产品的完整工程闭环。",
        tags: ["中文", "免费", "开源"],
      },
      {
        name: "Where to Learn Vibe Coding for Free",
        url: "https://zalt.me/blog/learn-vibe-coding-free",
        desc: "免费学习路径指南：The Vibecoder's Handbook（免费章节）+ DeepLearning.AI 的 Vibe Coding 101 + Codecademy 入门课，组合成一套免费课程表。",
        tags: ["英文", "免费", "学习路径"],
      },
      {
        name: "7 Best Vibe Coding Courses",
        url: "https://www.hostinger.com/tutorials/vibe-coding-courses/",
        desc: "7 家课程横评：Coursera（最适合新手）、Udemy（自学做项目）、Codecademy（交互练习）、freeCodeCamp（免费）等。",
        tags: ["英文", "免费", "横评"],
      },
      {
        name: "Best Vibe Coding Courses for Non-Technical Founders",
        url: "https://www.datacamp.com/blog/best-vibe-coding-course-for-non-technical-founders",
        desc: "面向非技术背景的课程对比，DataCamp 的 Replit 实战课约 3 小时能做出可部署应用。",
        tags: ["英文", "免费", "非技术背景"],
      },
      {
        name: "Stop Typing Vague Prompts",
        url: "https://leafyte.medium.com/stop-typing-vague-prompts-how-students-can-get-better-at-vibe-coding-62785a9040dc",
        desc: "专治“提示词太模糊”：一次只改一件事、给窄范围修正指令，并附可直接套用的 prompt 模板（角色 / 目标 / 约束 / 不要做清单 / 验收标准）。",
        tags: ["英文", "免费", "Prompt 模板"],
      },
      {
        name: "motion-design-skill",
        url: "https://github.com/LottieFiles/motion-design-skill",
        desc: "给 AI agent 用的动效设计原则 skill：时长、缓动、编排节奏规则化（含迪士尼 12 原则），照着它让 AI 做动效更稳。",
        tags: ["英文", "免费", "开源", "动效原则"],
      },
    ],
  },
  {
    id: "inspiration",
    title: "三、设计灵感库：找参照",
    subtitle:
      "先有参照再让 AI 写，返工少一半。按“真实产品截图”（学 UX 决策、抄布局逻辑）和“创意概念”（定视觉方向）两类分。",
    resources: [
      {
        name: "Mobbin",
        url: "https://mobbin.com/",
        desc: "真实 App（Airbnb、Spotify、Duolingo 等）的截图与完整用户流程，按登录、结算、空状态等场景分类。免费版有限，Pro 约 $10/月。",
        tags: ["英文", "部分免费", "真实产品"],
      },
      {
        name: "Refero",
        url: "https://refero.design/",
        desc: "网页版 Mobbin：11 万+ 真实 SaaS 网页按定价页、文档页、用户评价等组件分类，有免费档。",
        tags: ["英文", "免费档", "真实产品"],
      },
      {
        name: "Collect UI",
        url: "https://collectui.com/",
        desc: "把 Dribbble 作品按登录表单、404 页、个人主页等组件分类聚合，免费、每日更新，找某个具体组件看 20 种做法最快。",
        tags: ["英文", "免费", "组件灵感"],
      },
      {
        name: "Dribbble",
        url: "https://dribbble.com/",
        desc: "设计师社区，看排版、配色、动效趋势。",
        tags: ["英文", "免费", "创意概念"],
      },
      {
        name: "Behance",
        url: "https://www.behance.net/",
        desc: "完整项目案例，看设计师怎么做整套方案。",
        tags: ["英文", "免费", "创意概念"],
      },
      {
        name: "Awwwards",
        url: "https://www.awwwards.com/",
        desc: "全球顶尖网页设计评选，找前沿交互灵感。",
        tags: ["英文", "免费", "创意概念"],
      },
      {
        name: "Lapa Ninja",
        url: "https://www.lapa.ninja/",
        desc: "落地页专项灵感库，收录大量真实落地页设计。",
        tags: ["英文", "免费", "落地页"],
      },
      {
        name: "Land-book",
        url: "https://land-book.com/",
        desc: "落地页专项灵感库，按风格与行业筛选网站首页设计。",
        tags: ["英文", "免费", "落地页"],
      },
      {
        name: "15 Best Web Design Inspiration Sites (2026)",
        url: "https://colorlib.com/wp/showcase-inspiration-sites-web-design/",
        desc: "上面这些站的横向对比表：按需求选站（要 App 模式看 Mobbin、要 SaaS 组件看 Refero、要落地页看 Lapa Ninja 等）。",
        tags: ["英文", "免费", "横评"],
      },
    ],
  },
  {
    id: "components",
    title: "四、AI 直接可用的组件与模板：抄作业",
    subtitle: "赶时间直接生成，白拿 prompt 和组件，解决“空白画布”问题。",
    resources: [
      {
        name: "v0.app",
        url: "https://v0.app/",
        desc: "Vercel 出品：文字描述直接生成 React + Tailwind + shadcn/ui 的生产级组件。",
        tags: ["英文", "免费档", "AI 生成"],
      },
      {
        name: "21st.dev",
        url: "https://21st.dev/",
        desc: "开源 React 组件市场：每个组件都附“一键复制 prompt”，粘贴到 Cursor / v0 就能生成适配你项目的代码；还支持 MCP 接入。",
        tags: ["英文", "免费", "开源", "MCP"],
      },
      {
        name: "shadcn/ui",
        url: "https://ui.shadcn.com/",
        desc: "复制粘贴式 React 组件库（v0 生成代码用的就是这套），代码拿来即归你，可随意改。",
        tags: ["英文", "免费", "开源"],
      },
      {
        name: "10 种 Vibe Coding 网站设计灵感",
        url: "https://www.aiposthub.com/vibe-coding-website-ideas/",
        desc: "10 个完整网站创意（热成像风格首页、音频可视化等），每个都带可直接使用的 prompt 和实现小提醒（繁体中文）。",
        tags: ["繁体中文", "免费", "Prompt"],
      },
      {
        name: "animate.css",
        url: "https://github.com/animate-css/animate.css",
        desc: "最常用的纯 CSS 动效库：77 个开箱即用的入场 / 退场 / 强调动画，按 7 大类组织，加个类名就能用，另支持减少动态偏好。",
        tags: ["英文", "免费", "开源", "CSS 动效"],
      },
      {
        name: "SpinKit",
        url: "https://github.com/tobiasahlin/SpinKit",
        desc: "纯 CSS loading 动画集合：旋转、脉冲、波浪、骨架感十几种加载样式，复制即用，加载反馈不用再手写。",
        tags: ["英文", "免费", "开源", "加载动画"],
      },
      {
        name: "apple-bento-grid",
        url: "https://github.com/hubeiqiao/apple-bento-grid",
        desc: "Apple 风便当盒布局模板：3 套布局模板与卡片类型分布规则（Hero / Stat / Quote 各放哪、占几格），附设计系统文档。",
        tags: ["英文", "免费", "开源", "Bento 布局"],
      },
    ],
  },
  {
    id: "frontend",
    title: "五、前端实现教程：想自己动手时看",
    subtitle: "AI 生成之后想微调样式时，这些教程帮你理解底层是怎么实现的。",
    resources: [
      {
        name: "CSS 三行代码实现瀑布流",
        url: "https://segmentfault.com/a/1190000047543077",
        desc: "讲 CSS 新特性 Grid Lanes：display: grid-lanes 三行搞定瀑布流，不用 JS 算位置，附报纸式复杂版式等进阶玩法。（注：Grid Lanes 目前仍是实验性 CSS 特性）",
        tags: ["中文", "免费", "CSS"],
      },
    ],
  },
];

export const learningPath = {
  title: "建议的学习顺序",
  steps: [
    {
      n: "1",
      text: "先看 NameThatUI（术语词典），建立“效果→术语”的映射，这是 vibe coding 设计的最小可用技能；",
    },
    {
      n: "2",
      text: "挑一个系统教程走一遍完整流程；",
    },
    {
      n: "3",
      text: "做东西时去灵感库找 2–3 个参照，截图或描述丢给 AI；",
    },
    {
      n: "4",
      text: "赶时间直接用 v0 / 21st.dev 生成，白拿 prompt 和组件。",
    },
  ],
};

export const footer = {
  brand: "KNOWHY · 新知无尽",
  note: "knowhy.net 旗下站点 · design.knowhy.net",
};
