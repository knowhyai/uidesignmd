import { ToolInputError } from './tool-input.ts';

export function hex(value?: string): string | undefined {
  if (!value || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return undefined;
  return value.length === 4 ? '#' + [...value.slice(1)].map((digit) => digit + digit).join('') : value;
}

const channels = (value: string) => [1, 3, 5].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
const toHex = (rgb: number[]) => '#' + rgb.map((byte) => Math.round(byte).toString(16).padStart(2, '0')).join('').toUpperCase();

export function parseColor(value: string) {
  const color = hex(value.trim());
  if (color) return color.toUpperCase();
  const body = /^rgb\(\s*([^()]+?)\s*\)$/i.exec(value.trim())?.[1];
  if (!body) return undefined;
  const parts = body.includes(',') ? body.split(',').map((part) => part.trim()) : body.split(/\s+/);
  if (parts.length !== 3 || parts.some((part) => !/^[+-]?(?:\d+\.?\d*|\.\d+)%?$/.test(part))) return undefined;
  const values = parts.map((part) => part.endsWith('%') ? parseFloat(part) / 100 * 255 : parseFloat(part));
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 255)) return undefined;
  return { hex: toHex(values), rgb: values };
}

export function luminance(value: string | number[]) {
  const [r, g, b] = (typeof value === 'string' ? channels(hex(value)!) : value).map((byte) => {
    const channel = byte / 255;
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}

export function contrast(first: string | number[], second: string | number[]) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
}

export function mix(base: string, tint: string, fraction: number) {
  const target = channels(tint);
  return toHex(channels(base).map((channel, i) => channel + (target[i] - channel) * fraction));
}

type Color = string | { hex: string; rgb: number[] };
const asRgb = (color: Color) => typeof color === 'string' ? channels(color) : color.rgb;
const asHex = (color: Color) => typeof color === 'string' ? color : color.hex;

export function nearestCompliant(foreground: Color, background: Color, minimum: number) {
  const source = asRgb(foreground);
  const bg = asRgb(background);
  const lightness = (Math.max(...source) + Math.min(...source)) / 510;
  const result = { hex: asHex(foreground), ratio: contrast(asHex(foreground), bg) };
  if (result.ratio >= minimum) return result;

  // With H and S fixed, each channel is piecewise linear in HSL lightness.
  // Between successive byte-rounding boundaries the entire hex value is constant.
  const middle = source.map((value) => lightness === 0 || lightness === 1 ? 127.5
    : lightness <= .5 ? value * .5 / lightness : 255 - (255 - value) * .5 / (1 - lightness));
  function search(end: number) {
    const endpoint = [255 * end, 255 * end, 255 * end];
    if (contrast(endpoint, bg) < minimum) return null;
    const stops = [[lightness, source], [.5, middle], [end, endpoint]] as const;
    const path = (lightness < .5 && end === 1 || lightness > .5 && end === 0)
      ? stops : [stops[0], stops[2]];

    for (let i = 1; i < path.length; i++) {
      const [startLightness, start] = path[i - 1];
      const [endLightness, finish] = path[i];
      const measure = (step: number) => {
        const color = toHex(start.map((value, channel) => value + (finish[channel] - value) * step));
        return { hex: color, ratio: contrast(color, bg) };
      };
      if (measure(1).ratio < minimum) continue;
      const steps = new Set([0, 1]);
      for (const [channel, from] of start.entries()) {
        const to = finish[channel];
        for (let byte = Math.floor(Math.min(from, to)); byte < Math.max(from, to); byte++) {
          const step = (byte + .5 - from) / (to - from);
          if (step > 0 && step < 1) steps.add(step);
        }
      }
      const ordered = [...steps].sort((a, b) => a - b);
      // Along one direction, each rounded channel and the luminance are monotone.
      // Check both the boundary and its following interval to account for rounding ties.
      let low = 0;
      let high = ordered.length * 2 - 2;
      const at = (index: number) => {
        const start = ordered[index >>> 1];
        return index % 2 ? measure((start + ordered[(index >>> 1) + 1]) / 2) : measure(start);
      };
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (at(mid).ratio >= minimum) high = mid;
        else low = mid + 1;
      }
      const distance = Math.abs(startLightness + (endLightness - startLightness) * ordered[low >>> 1] - lightness);
      return { ...at(low), distance };
    }
    return null;
  }

  const dark = search(0);
  const light = search(1);
  const closest = dark && light ? (dark.distance <= light.distance ? dark : light) : dark ?? light;
  return closest ? { hex: closest.hex, ratio: closest.ratio } : null;
}

function checkPair(foreground: Color, background: Color, largeText: boolean) {
  const ratio = contrast(asRgb(foreground), asRgb(background));
  const aaTarget = largeText ? 3 : 4.5;
  const aaNormal = ratio < 4.5 ? nearestCompliant(foreground, background, 4.5) : null;
  return {
    foreground: asHex(foreground), background: asHex(background), ratio,
    passes: { aa: ratio >= aaTarget, aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7 },
    fixes: {
      aa: largeText ? (ratio < aaTarget ? nearestCompliant(foreground, background, aaTarget) : null) : aaNormal,
      aaNormal,
      aaaNormal: ratio < 7 ? nearestCompliant(foreground, background, 7) : null,
    },
  };
}

const contextualTokens = ['background', 'primary', 'secondary', 'muted', 'accent', 'card', 'popover', 'destructive', 'sidebar'];
const tokenPairs = [
  ...contextualTokens.map((token) => [token === 'background' ? 'foreground' : token + '-foreground', token]),
  ['background-muted-foreground', 'background'], ['card-muted-foreground', 'card'],
  ['sidebar-primary-foreground', 'sidebar-primary'], ['sidebar-accent-foreground', 'sidebar-accent'],
  ['border', 'background'],
];

function readTokens(css: string) {
  const tokens: Record<string, Color | undefined> = Object.create(null);
  for (const [, name, value] of css.matchAll(/--(?:color-)?([\w-]+)\s*:\s*([^;{}]+)/g)) {
    tokens[name.toLowerCase()] = parseColor(value.replace(/\s*!important\s*$/i, ''));
  }
  return tokens;
}

function colorScopes(source: string) {
  if (!source.includes('{')) return new Map([[':root', readTokens(source)]]);
  const ancestors: string[] = [];
  const scopes = new Map<string, ReturnType<typeof readTokens>>();
  for (const [, text, brace] of source.matchAll(/([^{}]*)([{}])/g)) {
    if (brace === '{') {
      ancestors.push(text.trim());
      continue;
    }
    const selector = ancestors.join(' / ');
    const tokens = readTokens(text);
    if (Object.keys(tokens).length) {
      scopes.set(selector, Object.assign(scopes.get(selector) ?? Object.create(null), tokens));
    }
    ancestors.pop();
  }
  return scopes;
}

export function checkColorContrast(args: { foreground?: string; background?: string; css?: string; largeText?: boolean }) {
  const { css, largeText = false } = args;
  if (css === undefined) {
    const foreground = parseColor(args.foreground ?? '');
    const background = parseColor(args.background ?? '');
    if (!foreground || !background) throw new ToolInputError('Provide foreground and background as opaque hex or rgb() colors.');
    return { largeText, ...checkPair(foreground, background, largeText) };
  }
  if (args.foreground !== undefined || args.background !== undefined) throw new ToolInputError('Provide a color pair or a CSS block.');
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const scopes = colorScopes(source);
  const root = scopes.get(':root');
  const results = [...scopes].flatMap(([selector, scoped]) => {
    const tokens = { ...root, ...scoped };
    return tokenPairs.flatMap(([fg, bg]) => {
      if (!tokens[fg] || !tokens[bg] || (!Object.hasOwn(scoped, fg) && !Object.hasOwn(scoped, bg))) return [];
      return [{ selector, foregroundToken: '--' + fg, backgroundToken: '--' + bg, ...checkPair(tokens[fg], tokens[bg], largeText) }];
    });
  });
  if (!results.length) throw new ToolInputError('Provide a CSS block with a supported color pair, such as --foreground and --background.');
  return { largeText, pairs: results };
}
