// Colour math shared by the NoriLaws tools. Zero dependencies.
// sRGB <-> linear light <-> OKLab <-> OKLCH, CSS Color 4 gamut mapping, WCAG 2 contrast, colour parsing.
// OKLab matrices: Bjorn Ottosson, "A perceptual color space for image processing" (2020).
// Gamut mapping: CSS Color Module Level 4, section "Binary search gamut mapping with local MINDE" (JND 0.02).

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);

export function linearToOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export function oklabToLinear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** OKLCH object {L, C, h} (h in degrees) from OKLab. */
export function labToLch([L, a, b]) {
  const C = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L, C, h: C < 1e-6 ? 0 : h };
}
export const lchToLab = ({ L, C, h }) => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];

/** rgb: [r, g, b] in 0..1 (gamma-encoded sRGB). */
export const rgbToLab = (rgb) => linearToOklab(rgb.map(toLinear));
export const labToRgb = (lab) => oklabToLinear(lab).map(toGamma);
export const rgbToLch = (rgb) => labToLch(rgbToLab(rgb));
export const lchToRgb = (lch) => labToRgb(lchToLab(lch));

export function inGamut(rgb, eps = 1e-4) {
  return rgb.every((v) => v >= -eps && v <= 1 + eps);
}
export const deltaEOK = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** CSS Color 4 gamut mapping of an OKLCH colour into sRGB. Returns gamma-encoded rgb in 0..1. */
export function mapToGamut(lch) {
  const JND = 0.02, EPS = 0.0001;
  if (lch.L >= 1) return [1, 1, 1];
  if (lch.L <= 0) return [0, 0, 0];
  const origin = lchToRgb(lch);
  if (inGamut(origin)) return origin.map(clamp01);
  const cur = { ...lch };
  let clipped = lchToRgb(cur).map(clamp01);
  if (deltaEOK(rgbToLab(clipped), lchToLab(cur)) < JND) return clipped;
  let min = 0, max = lch.C, minInGamut = true;
  while (max - min > EPS) {
    const chroma = (min + max) / 2;
    cur.C = chroma;
    const rgb = lchToRgb(cur);
    if (minInGamut && inGamut(rgb)) { min = chroma; continue; }
    clipped = rgb.map(clamp01);
    const E = deltaEOK(rgbToLab(clipped), lchToLab(cur));
    if (E < JND) {
      if (JND - E < EPS) return clipped;
      minInGamut = false; min = chroma;
    } else max = chroma;
  }
  return clipped;
}

/** The largest chroma that sRGB can show at this lightness and hue (binary search, no clipping). */
const maxChromaCache = new Map();
export function maxChroma(L, h) {
  const key = `${L.toFixed(3)}:${h.toFixed(1)}`;
  const hit = maxChromaCache.get(key);
  if (hit !== undefined) return hit;
  let lo = 0, hi = 0.5;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(lchToRgb({ L, C: mid, h }), 1e-6)) lo = mid; else hi = mid;
  }
  if (maxChromaCache.size > 20000) maxChromaCache.clear();
  maxChromaCache.set(key, lo);
  return lo;
}

/** WCAG 2.x relative luminance and contrast ratio. */
export const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => toLinear(clamp01(v)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function hexToRgb(hex) {
  let s = String(hex).trim().replace(/^#/, '');
  if (s.length === 3 || s.length === 4) s = [...s].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) return null;
  const n = (i) => parseInt(s.slice(i, i + 2), 16) / 255;
  return s.length === 8 ? [n(0), n(2), n(4), n(6)] : [n(0), n(2), n(4)];
}
export const rgbToHex = (rgb) => '#' + rgb.slice(0, 3).map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('');

/** Hue distance on the circle, 0..180. */
export const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
/** Signed hue difference b - a in -180..180. */
export const hueDelta = (a, b) => ((((b - a) % 360) + 540) % 360) - 180;

/** A plain-language hue family for an OKLCH hue, for reports. Bands chosen on OKLCH hues of familiar colours. */
export function hueName(h, C = 1, L = 0.6) {
  if (C < 0.03) return L > 0.9 ? 'white' : L < 0.25 ? 'black' : 'grey';
  const bands = [[15, 'pink'], [45, 'red'], [70, 'orange'], [100, 'yellow'], [125, 'lime'], [165, 'green'], [200, 'teal'],
    [230, 'cyan'], [270, 'blue'], [305, 'violet'], [340, 'magenta'], [360, 'pink']];
  const name = bands.find(([max]) => h < max)[1];
  if ((name === 'orange' || name === 'yellow') && L < 0.55 && C < 0.13) return 'brown';
  return name;
}

const NAMED = {
  black: '000000', white: 'ffffff', red: 'ff0000', green: '008000', blue: '0000ff', yellow: 'ffff00', cyan: '00ffff', aqua: '00ffff',
  magenta: 'ff00ff', fuchsia: 'ff00ff', gray: '808080', grey: '808080', silver: 'c0c0c0', maroon: '800000', olive: '808000',
  lime: '00ff00', teal: '008080', navy: '000080', purple: '800080', orange: 'ffa500', pink: 'ffc0cb', brown: 'a52a2a',
  gold: 'ffd700', indigo: '4b0082', violet: 'ee82ee', coral: 'ff7f50', crimson: 'dc143c', salmon: 'fa8072', tomato: 'ff6347',
  khaki: 'f0e68c', beige: 'f5f5dc', ivory: 'fffff0', linen: 'faf0e6', tan: 'd2b48c', chocolate: 'd2691e', sienna: 'a0522d',
  orchid: 'da70d6', plum: 'dda0dd', lavender: 'e6e6fa', turquoise: '40e0d0', skyblue: '87ceeb', steelblue: '4682b4',
  royalblue: '4169e1', slategray: '708090', slategrey: '708090', darkgray: 'a9a9a9', darkgrey: 'a9a9a9', lightgray: 'd3d3d3',
  lightgrey: 'd3d3d3', dimgray: '696969', dimgrey: '696969', whitesmoke: 'f5f5f5', gainsboro: 'dcdcdc', snow: 'fffafa',
  firebrick: 'b22222', darkred: '8b0000', forestgreen: '228b22', seagreen: '2e8b57', darkgreen: '006400', midnightblue: '191970',
  darkblue: '00008b', rebeccapurple: '663399', hotpink: 'ff69b4', deeppink: 'ff1493', chartreuse: '7fff00', springgreen: '00ff7f',
  goldenrod: 'daa520', peru: 'cd853f', wheat: 'f5deb3', mintcream: 'f5fffa', honeydew: 'f0fff0', aliceblue: 'f0f8ff',
  ghostwhite: 'f8f8ff', seashell: 'fff5ee', oldlace: 'fdf5e6', floralwhite: 'fffaf0', cornsilk: 'fff8dc', papayawhip: 'ffefd5',
  mistyrose: 'ffe4e1', lightyellow: 'ffffe0', lightblue: 'add8e6', lightgreen: '90ee90', lightpink: 'ffb6c1', darkorange: 'ff8c00',
  darkviolet: '9400d3', darkslategray: '2f4f4f', darkslategrey: '2f4f4f', transparent: '00000000',
};

/** Parse a CSS colour: hex, rgb(), rgba(), hsl(), oklch(), oklab(), named. Returns [r, g, b, a] in 0..1 or null. */
export function parseColor(input) {
  if (input == null) return null;
  const s = String(input).trim().toLowerCase();
  if (s.startsWith('#')) { const c = hexToRgb(s); return c ? (c.length === 4 ? c : [...c, 1]) : null; }
  if (NAMED[s]) { const c = hexToRgb(NAMED[s]); return c.length === 4 ? c : [...c, 1]; }
  const m = /^([a-z]+)\(([^)]*)\)$/.exec(s);
  if (!m) return null;
  const parts = m[2].replace(/[,/]/g, ' ').split(/\s+/).filter(Boolean);
  const num = (p, scale = 1) => (p.endsWith('%') ? (parseFloat(p) / 100) * scale : parseFloat(p));
  const alpha = parts[3] !== undefined ? clamp01(num(parts[3], 1)) : 1;
  const fn = m[1];
  if (fn === 'rgb' || fn === 'rgba') {
    const ch = parts.slice(0, 3).map((p) => (p.endsWith('%') ? parseFloat(p) / 100 : parseFloat(p) / 255));
    return ch.some(Number.isNaN) ? null : [...ch.map(clamp01), alpha];
  }
  if (fn === 'hsl' || fn === 'hsla') {
    const h = parseFloat(parts[0]), sat = num(parts[1], 1) / (parts[1].endsWith('%') ? 1 : 100), l = num(parts[2], 1) / (parts[2].endsWith('%') ? 1 : 100);
    const k = (n) => (n + h / 30) % 12, a = sat * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4), alpha];
  }
  if (fn === 'oklch') {
    const L = num(parts[0], 1), C = num(parts[1], 0.4), h = parseFloat(parts[2]) || 0;
    return [...mapToGamut({ L, C, h }), alpha];
  }
  if (fn === 'oklab') {
    const lab = [num(parts[0], 1), num(parts[1], 0.4), num(parts[2], 0.4)];
    return [...mapToGamut(labToLch(lab)), alpha];
  }
  return null;
}

/** Format an OKLCH colour for CSS, with the hex it maps to. */
export const cssOklch = ({ L, C, h }) => `oklch(${(L * 100).toFixed(1)}% ${C.toFixed(3)} ${h.toFixed(1)})`;

/** A colour record used across the tools: hex, rgb, OKLCH (after gamut mapping). */
export function colorFromLch(lch) {
  const rgb = mapToGamut(lch);
  const hex = rgbToHex(rgb);
  const back = rgbToLch(hexToRgb(hex));
  return { hex, rgb: hexToRgb(hex), L: back.L, C: back.C, h: back.C < 1e-4 ? lch.h : back.h };
}
export function colorFromHex(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) throw new Error(`not a hex colour: ${hex}`);
  const lch = rgbToLch(rgb.slice(0, 3));
  return { hex: rgbToHex(rgb), rgb: rgb.slice(0, 3), ...lch };
}
