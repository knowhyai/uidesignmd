import { brands } from './brands';
import { techniques } from './techniques';

export const faq = [
  {
    question: 'What is a DESIGN.md file?',
    answer: 'DESIGN.md is a plain-text specification for an interface. It can describe semantic colors, typography, spacing, borders, shadows, and the states that a component needs to support. Teams can review it alongside code, point a coding assistant at it, and keep token decisions in version control. Start with the sections related to the screen you are building. A single working set of tokens and a handful of component rules are usually enough for a first implementation.',
  },
  {
    question: `What is included in the ${brands.length} design system references?`,
    answer: 'Each reference has a palette, a small interface specimen, the full upstream Markdown, and a prompt you can use to adapt the system. The specimens use extracted colors from the source. They show how a surface, label, and action sit together at interface scale. The full documents provide the rationale and wider token set. Named proprietary typefaces appear for reference, and the preview uses an available local fallback when a font is unavailable.',
  },
  {
    question: 'How do I use a reference with Cursor, Claude Code, or Windsurf?',
    answer: 'Download DESIGN.md into the repository root or copy the text into an existing design specification. Tell your assistant which screen to build and ask it to map reference colors and type to the project’s semantic tokens. Include your existing component library, the smallest viewport you support, and any states that matter. Ask the assistant for the proposed token changes before you apply them. Review the result in a browser with real content, keyboard navigation, and reduced motion enabled.',
  },
  {
    question: 'Can I use a DESIGN.md file in a commercial project?',
    answer: 'The reference documents in the library carry the VoltAgent MIT license. Keep the MIT copyright and permission notice with copies or substantial portions of the files. UIDesignMD includes the notice with downloads and clipboard copies. Brand names, logos, photography, and proprietary fonts can have separate rights. Keep your own product identity, use properly licensed assets, and apply the design principles to the audience and purpose of your product.',
  },
  {
    question: 'What can I try in the Motion, Scroll, and VFX labs?',
    answer: 'The Motion Lab covers press feedback, origin-aware popovers, state changes, segmented controls, toasts, and spring tuning. The Scroll Lab gives each pattern its own reading viewport. You can scroll at your own pace or use the auto-scroll demonstration. VFX Controls focuses on short, directional feedback for buttons, cards, badges, and forms. Every example runs in the page. Open a code or prompt tab when you want the implementation details.',
  },
  {
    question: `When should I use the ${techniques.length} UI/UX guides?`,
    answer: 'Use the guides when you know the desired behavior and need a name or a concrete implementation brief. Search by terms such as masonry, empty state, or focus ring. Each guide includes a demo, an explanation of where the pattern fits, and copyable prompts you can adapt. The category navigation also helps you browse adjacent patterns. When a page needs several interaction patterns, check how they work together with a keyboard and on a narrow screen.',
  },
  {
    question: 'How should I adapt motion for people who prefer reduced motion?',
    answer: 'Start by making every state understandable from text, color, or position alone. Use the operating system’s reduced-motion preference to suppress sweeping changes, parallax, flashing, and spring travel. Keep focus indicators, progress, and error feedback available so the experience still makes sense. Test the preference while an interaction is in progress. A user should be able to finish a task and recover from an error with the same controls in either mode.',
  },
  {
    question: 'What will the Pro Engineering Pack add?',
    answer: 'The planned one-time pack adds original tooling around the reference library. It includes coding-agent rule files and Tailwind v4 token packs, production-oriented Motion, Scroll, and VFX components, and an audit checklist based on the guide collection. The free references and public demos remain available. The Pro page shows the current checkout status and offers email access to launch notices while checkout is closed.',
  },
];
