import { stringify } from 'yaml';
import { contrast, hex, mix, nearestCompliant } from './color-contrast.ts';
import { themeDeclarations } from './theme-export.ts';
import { ToolInputError } from './tool-input.ts';

export const moods = ['minimal', 'editorial', 'developer', 'warm', 'fintech'] as const;
export const surfaces = ['light', 'dark'] as const;
export const fontStyles = ['sans', 'serif', 'mono'] as const;

const direction = {
  minimal: ['8px', 'Prefer solid surfaces and clear boundaries. Give every screen one primary action.'],
  editorial: ['4px', 'Use a strong headline hierarchy, generous margins, and a readable measure for long text.'],
  developer: ['6px', 'Use dense, aligned layouts for tools. Reserve monospace for commands and identifiers.'],
  warm: ['12px', 'Use calm neutrals, generous spacing, and direct language that describes the next action.'],
  fintech: ['8px', 'Align numeric values and label financial states with text as well as color.'],
} as const;

const typography = {
  sans: ['system-ui, sans-serif', 'system-ui, sans-serif'],
  serif: ['Georgia, serif', 'system-ui, sans-serif'],
  mono: ['ui-monospace, monospace', 'system-ui, sans-serif'],
} as const;

type Options = {
  brandName: string; primaryColor: string; mood?: typeof moods[number];
  surface?: typeof surfaces[number]; fontStyle?: typeof fontStyles[number];
};

export function generateDesignMd({ brandName, primaryColor, mood = 'minimal', surface = 'light', fontStyle = 'sans' }: Options) {
  const brand = brandName.trim().replace(/\s+/g, ' ');
  const original = hex(primaryColor.trim())?.toUpperCase();
  if (!original) throw new ToolInputError('primaryColor must be a 3- or 6-digit hex color.');
  const [radius, principle] = direction[mood];
  const [heading, body] = typography[fontStyle];
  const dark = surface === 'dark';
  const background = dark ? '#151618' : '#FFFFFF';
  const foreground = dark ? '#F5F5F4' : '#18191B';
  const fit = (color: string, against: string) => nearestCompliant(color, against, 4.5)!.hex;
  const primary = fit(original, background);
  const muted = mix(background, foreground, .075);
  const accent = mix(background, primary, .1);
  const tokens = {
    background, foreground, primary, 'primary-foreground': fit(foreground, primary),
    muted, 'muted-foreground': fit(mix(muted, foreground, .55), muted),
    border: fit(mix(background, foreground, .26), background),
    accent, 'accent-foreground': fit(foreground, accent),
    card: background, 'card-foreground': foreground, popover: background, 'popover-foreground': foreground,
    secondary: muted, 'secondary-foreground': fit(foreground, muted),
    destructive: dark ? '#FCA5A5' : '#B4232F',
    'destructive-foreground': fit(foreground, dark ? '#FCA5A5' : '#B4232F'),
    input: fit(mix(background, foreground, .26), background),
    ring: primary,
    'font-body': body, 'font-heading': heading, 'font-code': 'ui-monospace, monospace', radius,
  };
  const pairs = [
    ['foreground', 'background'], ['primary', 'background'], ['primary-foreground', 'primary'],
    ['muted-foreground', 'muted'], ['border', 'background'], ['accent-foreground', 'accent'],
    ['card-foreground', 'card'], ['popover-foreground', 'popover'], ['secondary-foreground', 'secondary'],
    ['destructive-foreground', 'destructive'], ['input', 'background'], ['ring', 'background'],
  ] as const;
  const contrastChecks = pairs.map(([fg, bg]) => ({ foreground: fg, background: bg, ratio: contrast(tokens[fg], tokens[bg]) }));
  const spacing = { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', section: '48px' };
  const frontmatter = stringify({ name: brand, mood, surface, brandPrimary: original, colors: Object.fromEntries(
    Object.entries(tokens).filter(([, value]) => value.startsWith('#'))),
    typography: { heading, body, code: tokens['font-code'] }, spacing, radius,
  }, { lineWidth: 0 });
  const safeName = brand.replace(/[\\`*_{}\[\]()<>#!|&]/g, '\\$&');
  const markdown = `---
${frontmatter}---

# ${safeName}

## Direction

${principle}

## Color hierarchy

| Role | Hex | Use |
| --- | --- | --- |
| Background | ${background} | Page canvas |
| Foreground | ${foreground} | Body copy and headings |
| Primary | ${primary} | Primary controls and links on the canvas |
| Primary foreground | ${tokens['primary-foreground']} | Text on primary controls |
| Muted | ${muted} | Secondary surfaces |
| Muted foreground | ${tokens['muted-foreground']} | Text on muted surfaces |
| Border | ${tokens.border} | Control boundaries on the canvas |
| Accent | ${accent} | Selected or contextual surfaces |

${contrastChecks.map(({ foreground, background, ratio }) => `- \`${foreground}\` on \`${background}\` meets AA at ${ratio.toFixed(2)}:1.`).join('\n')}

## Typography

- Headings use ${heading} at 24–48px with a line height of 1.15.
- Body text uses ${body} at 16px with a line height of 1.55 and a measure of up to 65 characters.
- Code uses ${tokens['font-code']} at 14px with a line height of 1.5.

## Spacing and shape

Use 4, 8, 16, 24, and 32px spacing, with 48px between major sections. Set the default corner radius to ${radius}.

## Components

- Buttons use the primary pair, a clear action label, and a minimum height of 44px.
- Inputs have a visible label, a persistent boundary, and an inline error linked to the field.
- Cards use the card pair, start at 16px padding, and use headings to establish hierarchy.
- Keyboard focus uses a 2px outline with a 3px offset. Preserve a contrasting focus indicator on every surface.

## Do

- Check token pairs in their actual rendering context.
- Preserve reading order on narrow screens and respect reduced-motion preferences.

## Don't

- Use color as the only indicator for status or validation.
- Use decorative animation or several competing primary actions.
`;
  const shadcn = `:root {\n${themeDeclarations(tokens, '  ')}\n}\n`;
  const colors = Object.entries(tokens).filter(([, value]) => value.startsWith('#')).map(([key]) => `  --color-${key}: var(--${key});`);
  const tailwindV4 = `@import "tailwindcss";\n\n${shadcn}\n@theme inline {\n${colors.join('\n')}\n  --font-sans: var(--font-body);\n  --font-display: var(--font-heading);\n  --font-mono: var(--font-code);\n  --radius-lg: var(--radius);\n}\n`;
  return { brandName: brand, mood, surface, fontStyle, markdown, tailwindV4, shadcn, tokens, contrastChecks };
}
