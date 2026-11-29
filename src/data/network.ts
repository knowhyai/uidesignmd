/**
 * KNOWHY 公开站群统一元数据（13 个站点 · 纯功能名称 · 中英双语）
 * 由 SharedHeader.astro、SharedFooter.astro 与站内导流模块共享。
 */
export interface KnowhySite {
  id: string;
  href: string;
  domain: string;
  zh: string;
  en: string;
  descZh: string;
  descEn: string;
  isHome?: boolean;
  current?: boolean;
}

export const KNOWHY_SITES: KnowhySite[] = [
  {
    id: "home",
    href: "https://knowhy.net/",
    domain: "knowhy.net",
    zh: "精选导航主站",
    en: "Curated Directory",
    descZh: "KNOWHY 全站工具与精选入口",
    descEn: "Main portal & curated directory",
    isHome: true,
  },
  {
    id: "design",
    href: "https://design.knowhy.net/",
    domain: "design.knowhy.net",
    zh: "UI 设计技巧查询",
    en: "UI Design Techniques",
    descZh: "156 实时演示、开源图标库与 Prompt",
    descEn: "156 live demos, icons & AI prompts",
    current: true,
  },
  {
    id: "pixjuice",
    href: "https://pixjuice.knowhy.net/",
    domain: "pixjuice.knowhy.net",
    zh: "像素特效换色工具",
    en: "Pixel VFX Recolor",
    descZh: "游戏像素特效与精灵图一键换色",
    descEn: "One-click pixel VFX & sprite recoloring",
  },
  {
    id: "news",
    href: "https://news.knowhy.net/",
    domain: "news.knowhy.net",
    zh: "AI 每日快讯",
    en: "AI News Flashes",
    descZh: "AI 行业热点速览与 RSS 订阅",
    descEn: "Daily AI briefings & RSS feed",
  },
  {
    id: "lab",
    href: "https://lab.knowhy.net/",
    domain: "lab.knowhy.net",
    zh: "AI 实战教程",
    en: "AI Tutorials",
    descZh: "AI 工程化指南、研究与工作流",
    descEn: "Hands-on AI guides & workflows",
  },
  {
    id: "models",
    href: "https://models.knowhy.net/",
    domain: "models.knowhy.net",
    zh: "AI 模型比价与参数库",
    en: "AI Model Specs & Pricing",
    descZh: "主流大模型价格、上下文与能力对比",
    descEn: "LLM pricing, context & spec comparison",
  },
  {
    id: "scope",
    href: "https://scope.knowhy.net/",
    domain: "scope.knowhy.net",
    zh: "全球项目与融资雷达",
    en: "Startup & Funding Radar",
    descZh: "全球新产品、独立开发与融资追踪",
    descEn: "Global indie launches & funding tracker",
  },
  {
    id: "apps",
    href: "https://apps.knowhy.net/",
    domain: "apps.knowhy.net",
    zh: "浏览器插件与效率工具",
    en: "Extensions & Utility Apps",
    descZh: "自研浏览器扩展与轻量效率软件",
    descEn: "Handcrafted extensions & utility apps",
  },
  {
    id: "parse",
    href: "https://parse.knowhy.net/",
    domain: "parse.knowhy.net",
    zh: "视频解析与文稿提取",
    en: "Video Transcript Parser",
    descZh: "快速解析视频链接并提取字幕文稿",
    descEn: "Parse videos and extract transcripts",
  },
  {
    id: "reset",
    href: "https://reset.knowhy.net/",
    domain: "reset.knowhy.net",
    zh: "AI 额度重置监控",
    en: "Quota Reset Monitor",
    descZh: "多平台 AI 订阅额度与重置时间追踪",
    descEn: "Track AI subscription quota reset times",
  },
  {
    id: "noaitell",
    href: "https://noaitell.com/",
    domain: "noaitell.com",
    zh: "AI 文本去痕清理",
    en: "AI Text Cleaner",
    descZh: "清除隐藏水印字符与 AI 排版痕迹",
    descEn: "Strip invisible watermarks & AI artifacts",
  },
  {
    id: "game",
    href: "https://game.knowhy.net/",
    domain: "game.knowhy.net",
    zh: "轻量网页小游戏",
    en: "Mini Web Games",
    descZh: "打开即玩的轻量休闲网页小游戏",
    descEn: "Instant-play lightweight browser games",
  },
  {
    id: "mail",
    href: "https://mail.knowhy.net/",
    domain: "mail.knowhy.net",
    zh: "临时邮箱工具",
    en: "Temp Mail Service",
    descZh: "注册测试用一次性匿名临时收件箱",
    descEn: "Disposable inbox for signups & testing",
  },
];
