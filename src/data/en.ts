// Vibe Coding design resources · English data
// Curated 2026-10-17 · 21 resources in 5 categories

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
  title: "Vibe Coding Design Resources",
  subtitle: "Describe what you want clearly, and AI gets it right the first time",
  meta: "Curated 2026-10-17 · 21 resources · 5 categories",
  nav: ["Glossary", "Courses", "Inspiration", "Components", "Frontend", "Learning path"],
};

export const categories: Category[] = [
  {
    id: "glossary",
    title: "1. Say it clearly: UI glossaries",
    subtitle:
      "The core bottleneck of designing with vibe coding is not being able to say what you want. Call “that layout where uneven images flow downward” what it is — “Masonry” — and AI is far more likely to nail it in one shot. These sites do that translation for you. Start here.",
    resources: [
      {
        name: "NameThatUI",
        url: "https://namethatui.com/",
        desc: "A visual UI dictionary: describe the effect you want in plain words and get the exact term plus a prompt you can paste straight into your AI coding assistant. Covers 100+ patterns — Bento Grid, carousels, skeleton screens, Toasts — each with a ready-made prompt.",
        tags: ["English", "Free", "Jargon-to-prompt"],
      },
      {
        name: "Chensibo Vibe Coding Learning Center · Glossary Atlas",
        url: "https://www.chensibo.cn/glossary.html",
        desc: "26 UI terms in Chinese — learn to say “add a Tooltip to the button” instead of “that little hint when the mouse hovers”. Also includes a four-element method for writing requirements; good for first-time AI builders.",
        tags: ["Chinese", "Free", "Method"],
      },
    ],
  },
  {
    id: "courses",
    title: "2. Learn vibe coding systematically",
    subtitle: "From prompts and context management to a full engineering loop — pick one path and walk it end to end.",
    resources: [
      {
        name: "vibe-coding-cn",
        url: "https://github.com/tradecatlabs/vibe-coding-cn",
        desc: "A Chinese tutorial from zero to mastery: prompts, skills, context management, quality gates, and the complete loop from idea to shipped product.",
        tags: ["Chinese", "Free", "Open source"],
      },
      {
        name: "Where to Learn Vibe Coding for Free",
        url: "https://zalt.me/blog/learn-vibe-coding-free",
        desc: "A free learning roadmap combining The Vibecoder's Handbook (free chapters), DeepLearning.AI's Vibe Coding 101, and Codecademy's intro course into one curriculum.",
        tags: ["English", "Free", "Learning path"],
      },
      {
        name: "7 Best Vibe Coding Courses",
        url: "https://www.hostinger.com/tutorials/vibe-coding-courses/",
        desc: "Seven courses compared: Coursera (best for beginners), Udemy (learn by building), Codecademy (interactive practice), freeCodeCamp (free), and more.",
        tags: ["English", "Free", "Comparison"],
      },
      {
        name: "Best Vibe Coding Courses for Non-Technical Founders",
        url: "https://www.datacamp.com/blog/best-vibe-coding-course-for-non-technical-founders",
        desc: "Course comparison for non-technical founders — DataCamp's hands-on Replit course gets you to a deployable app in about 3 hours.",
        tags: ["English", "Free", "Non-technical"],
      },
      {
        name: "Stop Typing Vague Prompts",
        url: "https://leafyte.medium.com/stop-typing-vague-prompts-how-students-can-get-better-at-vibe-coding-62785a9040dc",
        desc: "A cure for vague prompts: change one thing at a time, give narrowly-scoped correction instructions, plus reusable prompt templates (role / goal / constraints / don't-do list / acceptance criteria).",
        tags: ["English", "Free", "Prompt templates"],
      },
    ],
  },
  {
    id: "inspiration",
    title: "3. Design inspiration: find references",
    subtitle:
      "Find references before asking AI to build, and you'll redo half as much. Split into real product screenshots (learn UX decisions, borrow layout logic) and creative concepts (set the visual direction).",
    resources: [
      {
        name: "Mobbin",
        url: "https://mobbin.com/",
        desc: "Screenshots and full user flows from real apps (Airbnb, Spotify, Duolingo…) organized by scenario — onboarding, checkout, empty states. Free tier is limited; Pro is about $10/mo.",
        tags: ["English", "Freemium", "Real products"],
      },
      {
        name: "Refero",
        url: "https://refero.design/",
        desc: "Mobbin for the web: 110k+ real SaaS pages organized by component — pricing pages, docs, testimonials — with a free tier.",
        tags: ["English", "Free tier", "Real products"],
      },
      {
        name: "Collect UI",
        url: "https://collectui.com/",
        desc: "Dribbble shots aggregated by component — login forms, 404 pages, personal homepages. Free and updated daily; the fastest way to see 20 approaches to one component.",
        tags: ["English", "Free", "Component ideas"],
      },
      {
        name: "Dribbble",
        url: "https://dribbble.com/",
        desc: "Designer community — follow trends in typography, color, and motion.",
        tags: ["English", "Free", "Concept inspiration"],
      },
      {
        name: "Behance",
        url: "https://www.behance.net/",
        desc: "Full project case studies — see how designers put together an entire solution.",
        tags: ["English", "Free", "Concept inspiration"],
      },
      {
        name: "Awwwards",
        url: "https://www.awwwards.com/",
        desc: "The world's top web design awards — where to look for cutting-edge interaction ideas.",
        tags: ["English", "Free", "Concept inspiration"],
      },
      {
        name: "Lapa Ninja",
        url: "https://www.lapa.ninja/",
        desc: "A landing-page-only inspiration library with a large collection of real landing page designs.",
        tags: ["English", "Free", "Landing pages"],
      },
      {
        name: "Land-book",
        url: "https://land-book.com/",
        desc: "Another landing-page inspiration library — filter homepage designs by style and industry.",
        tags: ["English", "Free", "Landing pages"],
      },
      {
        name: "15 Best Web Design Inspiration Sites (2026)",
        url: "https://colorlib.com/wp/showcase-inspiration-sites-web-design/",
        desc: "A side-by-side comparison of the sites above: pick by need (Mobbin for app patterns, Refero for SaaS components, Lapa Ninja for landing pages…).",
        tags: ["English", "Free", "Comparison"],
      },
    ],
  },
  {
    id: "components",
    title: "4. AI-ready components & templates: copy the homework",
    subtitle: "In a hurry? Generate directly and take the prompts and components for free. Solves the blank-canvas problem.",
    resources: [
      {
        name: "v0.app",
        url: "https://v0.app/",
        desc: "By Vercel: describe in words, get production-grade React + Tailwind + shadcn/ui components.",
        tags: ["English", "Free tier", "AI generated"],
      },
      {
        name: "21st.dev",
        url: "https://21st.dev/",
        desc: "An open-source React component marketplace: every component ships with a one-click prompt — paste it into Cursor / v0 to generate code adapted to your project. Also supports MCP.",
        tags: ["English", "Free", "Open source", "MCP"],
      },
      {
        name: "shadcn/ui",
        url: "https://ui.shadcn.com/",
        desc: "Copy-paste React component library (the same set v0 generates with). The code is yours — change it freely.",
        tags: ["English", "Free", "Open source"],
      },
      {
        name: "10 Vibe Coding Website Design Ideas",
        url: "https://www.aiposthub.com/vibe-coding-website-ideas/",
        desc: "10 complete website ideas (thermal-imaging-style homepage, audio visualization…) each with a ready-to-use prompt and implementation notes (Traditional Chinese).",
        tags: ["Traditional Chinese", "Free", "Prompts"],
      },
    ],
  },
  {
    id: "frontend",
    title: "5. Frontend tutorials: for when you want to do it yourself",
    subtitle: "After AI generates the code and you want to tweak the styles, these tutorials explain how things work underneath.",
    resources: [
      {
        name: "CSS Masonry Layout in Three Lines of Code",
        url: "https://segmentfault.com/a/1190000047543077",
        desc: "On the new CSS Grid Lanes feature: display: grid-lanes builds a masonry layout in three lines — no JS position math — plus advanced newspaper-style layouts. (Note: Grid Lanes is still experimental CSS.)",
        tags: ["Chinese", "Free", "CSS"],
      },
    ],
  },
];

export const learningPath = {
  title: "Suggested learning order",
  steps: [
    {
      n: "1",
      text: "Start with NameThatUI (the glossary) and build your effect→term mapping — the minimum viable skill for vibe coding design.",
    },
    {
      n: "2",
      text: "Walk through one systematic course end to end.",
    },
    {
      n: "3",
      text: "When building, grab 2–3 references from the inspiration libraries and hand the screenshots or descriptions to AI.",
    },
    {
      n: "4",
      text: "In a hurry? Generate with v0 / 21st.dev and take the prompts and components.",
    },
  ],
};

export const footer = {
  brand: "KNOWHY · 新知无尽",
  note: "A knowhy.net site · design.knowhy.net",
};
