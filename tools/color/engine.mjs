// The palette engine. It generates role palettes (ground, surface, line, text, muted, accent, onAccent, accent2) from
// colour theory, rejects any that fail contrast, scores the rest with a model that starts as a colour-theory prior and
// learns from verdicts, and explores bolder palettes as bold ones are accepted.
//
// Learning, in short (see tools/color/README.md):
//  - Each palette becomes a feature vector x in [0, 1] (contrast, hierarchy, harmony, chroma, mud, vibration...).
//  - Model: Bayesian logistic regression with a diagonal Gaussian posterior N(m, 1/P) per weight. The prior mean m0 is
//    colour theory; every verdict (ship / reject, or A over B) updates m and P (Laplace step, forgetting factor 0.99).
//  - Ranking: Thompson sampling (draw w ~ N(m, 1/P), score w . x) plus a taste memory: palettes near ones the designer
//    shipped score up, near rejected ones score down.
//  - Boldness: every palette has a boldness b in [0, 1], in six bands. Each band keeps a Beta posterior of how often
//    its palettes are accepted. The frontier is the boldest band the designer accepts (it starts at band 4 of 6, so the
//    engine is bold from day one). Every batch keeps a daring slot one band above the frontier; when that band is
//    accepted twice, the frontier moves up. Rejections ("too bold") move it down. It grows bolder only when bolder
//    palettes are actually shipped.
import { colorFromLch, colorFromHex, contrast, maxChroma, hueDist, hueName, cssOklch, rgbToLab, deltaEOK } from '../lib/color.mjs';
import { rng, seedOf } from '../lib/random.mjs';

export const ROLES = ['ground', 'surface', 'line', 'text', 'muted', 'accent', 'onAccent', 'accent2'];
export const SCHEMES = ['mono', 'analogous', 'complementary', 'split', 'triadic', 'ink', 'tinted', 'flood', 'duotone', 'warmcool'];
export const SCHEME_NOTES = {
  mono: 'one hue: neutrals tinted with it, one accent of it',
  analogous: 'accent and a second accent 25 to 45 degrees apart',
  complementary: 'second accent opposite the first, kept small or quiet',
  split: 'second accent 150 degrees away: contrast with less clash than a complement',
  triadic: 'second accent 120 degrees away; only two of the three hues are used',
  ink: 'achromatic neutrals and one accent at the edge of the gamut: the loudest calm',
  tinted: 'neutrals strongly tinted with the accent hue: warm, enveloping',
  flood: 'the ground is the colour; text and actions are cut out of it',
  duotone: 'ground tinted with one hue, accent from another',
  warmcool: 'neutrals of one temperature, accent of the opposite',
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const wrapH = (h) => ((h % 360) + 360) % 360;
const lerp = (a, b, t) => a + (b - a) * t;

/* --------------------------------------------------------------------------------------------- generation */

/** A colour at lightness L and hue h with chroma as a fraction of the most sRGB can show there. */
function relColor(L, h, rel) { return colorFromLch({ L, C: maxChroma(L, h) * clamp(rel), h: wrapH(h) }); }

/** Move a colour's lightness until its contrast with `against` reaches `target` (keeps hue, re-fits chroma). */
function fitContrast(col, against, target, direction, relKeep = null) {
  if (contrast(col.rgb, against.rgb) >= target) return col;
  const rel = relKeep ?? (col.C / Math.max(1e-6, maxChroma(col.L, col.h)));
  let lo = col.L, hi = direction > 0 ? 1 : 0, best = null;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2, c = relColor(mid, col.h, rel);
    if (contrast(c.rgb, against.rgb) >= target) { best = c; hi = mid; } else lo = mid;
  }
  return best;
}

function pickHue(r, brand) {
  if (brand.length) {
    const chromatic = brand.filter((c) => c.C > 0.04).sort((a, b) => b.C - a.C);
    if (chromatic.length) return chromatic[0].h;
  }
  return r() * 360;
}

/**
 * Build one palette. opts: { scheme, hue, ground: 'dark'|'light', bold (0..1 target), brand: [colour], seed }.
 * Returns null when no colours satisfy the contrast rules.
 */
export function buildPalette({ scheme, hue, ground = 'dark', bold = 0.5, brand = [], seed = 1 }) {
  const r = rng(seed);
  const dark = ground === 'dark';
  const h0 = wrapH(hue);
  const b = clamp(bold);
  // Accent chroma as a share of the gamut edge: calm 0.35, bold up to 1.
  const accRel = clamp(0.3 + 0.7 * b + r.range(-0.08, 0.08), 0.18, 1);
  let neutralHue = h0, neutralC = r.range(0.004, 0.018), accent2Hue = null, flood = false;
  switch (scheme) {
    case 'mono': neutralC = r.range(0.008, 0.022); break;
    case 'analogous': accent2Hue = h0 + r.pick([-1, 1]) * r.range(25, 45); break;
    case 'complementary': accent2Hue = h0 + 180 + r.range(-10, 10); break;
    case 'split': accent2Hue = h0 + r.pick([150, 210]); break;
    case 'triadic': accent2Hue = h0 + r.pick([120, 240]); break;
    case 'ink': neutralC = r.range(0, 0.004); break;
    case 'tinted': neutralC = r.range(0.022, 0.045); break;
    case 'flood': flood = true; break;
    case 'duotone': neutralHue = h0 + r.pick([150, 180, 210]); neutralC = r.range(0.018, 0.04); break;
    case 'warmcool': {
      const warm = Math.cos(((h0 - 60) * Math.PI) / 180) > 0;
      neutralHue = warm ? r.range(235, 265) : r.range(55, 80); neutralC = r.range(0.01, 0.025); break;
    }
    default: throw new Error(`unknown scheme "${scheme}"`);
  }
  const N = (L, C = neutralC) => colorFromLch({ L, C: Math.min(C, maxChroma(L, wrapH(neutralHue)) * 0.9), h: wrapH(neutralHue) });
  const roles = {};

  // Brand colours lock the accent (and the ground, when one of them is very dark or very light and achromatic).
  const brandAccent = brand.filter((c) => c.C > 0.04).sort((a, b2) => b2.C - a.C)[0];
  const brandGround = brand.find((c) => (dark ? c.L < 0.3 : c.L > 0.9));

  if (flood) {
    // The ground is the hue. Dark floods sit mid-low in lightness with high chroma; light floods are high and soft.
    const gL = dark ? r.range(0.32, 0.5) : r.range(0.82, 0.92);
    // Deep floods can take the full gamut; light floods near the gamut edge turn neon, so they stop at 90%.
    roles.ground = brandAccent && Math.abs(brandAccent.L - gL) < 0.25 ? brandAccent : relColor(gL, h0, dark ? clamp(0.55 + 0.45 * b) : clamp(0.45 + 0.45 * b, 0, 0.9));
    const g = roles.ground;
    roles.surface = relColor(clamp(g.L + (dark ? 0.06 : -0.05)), h0, clamp(0.45 + 0.4 * b));
    roles.line = relColor(clamp(g.L + (dark ? 0.14 : -0.12)), h0, 0.4);
    const light = colorFromLch({ L: 0.97, C: 0.01, h: h0 }), deep = colorFromLch({ L: 0.16, C: 0.02, h: h0 });
    roles.text = contrast(light.rgb, g.rgb) >= contrast(deep.rgb, g.rgb) ? light : deep;
    const towardText = roles.text.L > g.L ? 1 : -1;
    roles.muted = fitContrast(colorFromLch({ L: lerp(g.L, roles.text.L, 0.62), C: g.C * 0.35, h: h0 }), g, 4.6, towardText, 0.25);
    if (roles.muted) roles.muted = fitContrast(roles.muted, roles.surface, 4.5, towardText, 0.25);
    // Action: the text colour as a solid (an inverse button), or a second hue when the scheme allows.
    roles.accent = roles.text;
    roles.onAccent = g;
    if (b > 0.55) {
      const h2 = h0 + r.pick([150, 180, 210, 120, 240]);
      roles.accent2 = fitContrast(relColor(dark ? 0.85 : 0.5, h2, 0.9), g, 3, dark ? 1 : -1, 0.9);
    }
  } else {
    // Neutrals.
    const gL = brandGround ? brandGround.L : dark ? r.range(0.13, 0.21) : r.range(0.975, 1);
    roles.ground = brandGround || (dark ? N(gL) : N(gL, Math.min(neutralC, 0.012)));
    const g = roles.ground;
    roles.surface = dark ? N(clamp(g.L + r.range(0.035, 0.07))) : (g.L > 0.99 ? N(0.965, Math.min(neutralC, 0.01)) : N(1, 0));
    roles.line = dark ? N(clamp(g.L + r.range(0.1, 0.15))) : N(clamp(g.L - r.range(0.1, 0.14)), Math.min(neutralC, 0.012));
    roles.text = dark ? N(r.range(0.93, 0.975), Math.min(neutralC, 0.012)) : N(r.range(0.14, 0.22), Math.min(neutralC, 0.02));
    roles.text = fitContrast(roles.text, g, 12, dark ? 1 : -1) || roles.text;
    roles.muted = N(dark ? r.range(0.72, 0.8) : r.range(0.42, 0.52), Math.min(neutralC * 1.2, 0.03));
    roles.muted = fitContrast(roles.muted, g, 4.6, dark ? 1 : -1);
    if (roles.muted) roles.muted = fitContrast(roles.muted, roles.surface, 4.5, dark ? 1 : -1);
    // Accent: from the brand, or at the requested boldness, fitted to 3:1 on the ground (4.5:1 on light grounds, where
    // accents are often also link text).
    let acc = brandAccent || relColor(dark ? r.range(0.66, 0.84) : r.range(0.45, 0.62), h0, accRel);
    if (!brandAccent) acc = fitContrast(acc, g, dark ? 3.2 : 4.5, dark ? 1 : -1, accRel) || acc;
    roles.accent = acc;
    const onLight = colorFromLch({ L: 0.985, C: 0.005, h: h0 }), onDark = colorFromLch({ L: 0.17, C: 0.02, h: h0 });
    roles.onAccent = contrast(onLight.rgb, acc.rgb) >= contrast(onDark.rgb, acc.rgb) ? onLight : onDark;
    if (accent2Hue !== null) {
      const rel2 = scheme === 'complementary' ? accRel * r.range(0.45, 0.75) : accRel * r.range(0.7, 1);
      roles.accent2 = fitContrast(relColor(dark ? r.range(0.68, 0.84) : r.range(0.45, 0.6), accent2Hue, rel2), g, 3, dark ? 1 : -1, rel2);
    }
  }
  for (const k of ['ground', 'surface', 'line', 'text', 'muted', 'accent', 'onAccent']) if (!roles[k]) return null;
  if (roles.accent2 === null) delete roles.accent2;
  const p = { scheme, ground: dark ? 'dark' : 'light', hue: Math.round(h0), roles };
  return passes(p).ok ? p : null;
}

/** Hard rules no learning may override. */
export function passes(p) {
  const R = p.roles, fails = [];
  const c = (a, b) => contrast(R[a].rgb, R[b].rgb);
  if (c('text', 'ground') < 7) fails.push(`text on ground ${c('text', 'ground').toFixed(2)}:1 (needs 7, AAA body)`);
  if (c('text', 'surface') < 4.5) fails.push(`text on surface ${c('text', 'surface').toFixed(2)}:1 (needs 4.5)`);
  if (c('muted', 'ground') < 4.5) fails.push(`muted on ground ${c('muted', 'ground').toFixed(2)}:1 (needs 4.5)`);
  if (c('muted', 'surface') < 4.5) fails.push(`muted on surface ${c('muted', 'surface').toFixed(2)}:1 (needs 4.5)`);
  if (R.accent !== R.text && c('accent', 'ground') < 3) fails.push(`accent on ground ${c('accent', 'ground').toFixed(2)}:1 (needs 3 for controls)`);
  if (c('onAccent', 'accent') < 4.5) fails.push(`label on accent ${c('onAccent', 'accent').toFixed(2)}:1 (needs 4.5)`);
  if (R.accent2 && c('accent2', 'ground') < 3) fails.push(`accent2 on ground ${c('accent2', 'ground').toFixed(2)}:1 (needs 3)`);
  return { ok: !fails.length, fails };
}

/* --------------------------------------------------------------------------------------------- features */

const rel = (col) => col.C / Math.max(1e-4, maxChroma(col.L, col.h));
/** Cohen-Or et al. (2006) hue templates: sector widths in degrees. Fit = 1 - chroma-weighted distance outside the best sectors. */
const TEMPLATES = [[[0, 18]], [[0, 93.6]], [[0, 79.2], [90, 18]], [[0, 18], [180, 18]], [[0, 180]], [[0, 93.6], [180, 93.6]], [[0, 93.6], [180, 18]]];
function harmonyFit(cols) {
  const ch = cols.filter((c) => c.C > 0.03);
  if (ch.length < 2) return 1;
  let best = Infinity;
  for (const t of TEMPLATES) for (let rot = 0; rot < 360; rot += 3) {
    let cost = 0;
    for (const c of ch) {
      let d = Infinity;
      for (const [centre, width] of t) d = Math.min(d, Math.max(0, hueDist(c.h, rot + centre) - width / 2));
      cost += d * c.C;
    }
    best = Math.min(best, cost / ch.reduce((s, c) => s + c.C, 0));
  }
  return clamp(1 - best / 60);
}
const warmth = (h) => Math.cos(((h - 60) * Math.PI) / 180);

export const FEATURES = [
  ['textContrast', 'text contrast with the ground (log scale)'],
  ['hierarchy', 'muted text sits a clear step below text (about a third of the way back to the ground)'],
  ['salience', 'accent stands out from the ground (OKLab distance)'],
  ['harmony', 'chromatic hues fit one of the classic harmony templates (Cohen-Or 2006)'],
  ['hueFamilies', 'number of distinct chromatic hue families beyond the first'],
  ['tint', 'neutrals carry a little of a hue'],
  ['overTint', 'neutrals carry so much hue they turn muddy'],
  ['tintCoherence', 'neutral tint and accent share a hue'],
  ['mud', 'accent in the dark-yellow and olive region (disliked across studies: Palmer and Schloss 2010)'],
  ['vibration', 'two saturated accents of equal lightness and distant hue: edges vibrate'],
  ['temperature', 'temperature contrast between accent and ground'],
  ['spread', 'lightness range of the whole palette'],
  ['elevation', 'surface one quiet step from the ground (3 to 8 points of lightness)'],
  ['halation', 'pure white text on near-black: glare in long reading'],
  ['accentChroma', 'accent chroma as a share of the gamut edge'],
  ['flood', 'the ground itself is coloured'],
  ['lightGround', 'light ground'],
  ['secondAccent', 'a second accent is present'],
  ['boldness', 'overall boldness of the palette'],
];
export const FEATURE_KEYS = FEATURES.map((f) => f[0]);

/** Boldness in [0, 1]: probabilistic OR of an electric accent, a coloured ground and a clashing second accent. */
export function boldness(p) {
  const R = p.roles;
  const accentBold = rel(R.accent) * clamp(R.accent.C / 0.24);
  const floodBold = rel(R.ground) * clamp(R.ground.C / 0.14);
  const clash = R.accent2 ? clamp(hueDist(R.accent.h, R.accent2.h) / 150) * rel(R.accent2) * clamp(R.accent2.C / 0.18) : 0;
  return clamp(1 - (1 - accentBold) * (1 - floodBold) * (1 - 0.6 * clash));
}

export function features(p) {
  const R = p.roles;
  // In a flood the ground is the colour, not a neutral: judge the tint of the text roles only.
  const neutrals = R.ground.C > 0.06 ? [R.text, R.muted] : [R.ground, R.surface, R.text, R.muted];
  const meanNeutralC = neutrals.reduce((s, c) => s + c.C, 0) / neutrals.length;
  const tC = contrast(R.text.rgb, R.ground.rgb);
  const dT = Math.abs(R.text.L - R.ground.L) || 1e-6, dM = Math.abs(R.muted.L - R.ground.L);
  const chromatic = [R.accent, R.accent2, R.ground].filter((c) => c && c.C > 0.04);
  const families = new Set(chromatic.map((c) => Math.round(c.h / 40) % 9)).size;
  const muddy = (c) => (c && c.h > 70 && c.h < 135 && c.L > 0.3 && c.L < 0.66 && c.C > 0.04 && rel(c) < 0.8 ? 1 : 0);
  const accentMud = Math.max(muddy(R.accent), 0.6 * muddy(R.accent2));
  const vib = R.accent2 && Math.abs(R.accent.L - R.accent2.L) < 0.08 && rel(R.accent) > 0.6 && rel(R.accent2) > 0.6 && hueDist(R.accent.h, R.accent2.h) > 90 ? 1 : 0;
  const Ls = Object.values(R).map((c) => c.L);
  const lab = (c) => rgbToLab(c.rgb);
  const f = {
    textContrast: clamp(Math.log(tC) / Math.log(21)),
    hierarchy: clamp(1 - Math.abs((dT - dM) / dT - 0.32) / 0.32),
    salience: clamp(deltaEOK(lab(R.accent), lab(R.ground)) / 0.45),
    harmony: harmonyFit([R.accent, R.accent2, ...neutrals].filter(Boolean)),
    hueFamilies: clamp((families - 1) / 3),
    tint: clamp(meanNeutralC / 0.02),
    overTint: clamp((meanNeutralC - 0.03) / 0.03),
    tintCoherence: meanNeutralC > 0.006 ? 1 - hueDist(R.ground.h, R.accent.h) / 180 : 0.5,
    mud: accentMud,
    vibration: vib,
    temperature: clamp(Math.abs(warmth(R.accent.h) * clamp(R.accent.C / 0.15) - warmth(R.ground.h) * clamp(R.ground.C / 0.05)) / 2),
    spread: clamp(Math.max(...Ls) - Math.min(...Ls)),
    elevation: clamp(1 - Math.abs(Math.abs(R.surface.L - R.ground.L) - 0.05) / 0.05),
    halation: R.text.L > 0.985 && R.ground.L < 0.12 ? 1 : 0,
    accentChroma: clamp(rel(R.accent)),
    flood: clamp(R.ground.C / 0.1),
    lightGround: R.ground.L > 0.6 ? 1 : 0,
    secondAccent: R.accent2 ? 1 : 0,
    boldness: boldness(p),
  };
  return f;
}
export const vec = (f) => [1, ...FEATURE_KEYS.map((k) => f[k])]; // index 0 is the bias

/* --------------------------------------------------------------------------------------------- model */

/** Colour-theory prior: mean and variance per weight (bias first). Weak by design: each is worth 10 to 30 verdicts. */
export const THEORY_PRIOR = {
  bias: [0, 4],
  textContrast: [1.2, 1], hierarchy: [0.8, 1], salience: [0.9, 1], harmony: [0.6, 1.5], hueFamilies: [-0.5, 1.5],
  tint: [0.3, 2], overTint: [-0.8, 1.5], tintCoherence: [0.3, 2], mud: [-1.5, 1], vibration: [-1, 1], temperature: [0.3, 2],
  spread: [0.5, 1], elevation: [0.5, 1.5], halation: [-0.6, 1.5], accentChroma: [0, 2], flood: [0, 2], lightGround: [0, 2],
  secondAccent: [-0.2, 2], boldness: [0, 2],
};

export function freshModel(prior = THEORY_PRIOR) {
  const keys = ['bias', ...FEATURE_KEYS];
  const m0 = keys.map((k) => (prior[k] || [0, 2])[0]), v0 = keys.map((k) => (prior[k] || [0, 2])[1]);
  return {
    version: 1, keys, m0, v0, m: m0.slice(), P: v0.map((v) => 1 / v),
    verdicts: 0, accepted: 0,
    bold: { band: START_BAND, bands: BANDS.map(() => ({ a: 1, b: 1, n: 0 })), history: [] },
    memory: [], // { lab: [[...] x roles], sign: +1|-1 }
  };
}

const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

/** One verdict: x is a feature vector (or a difference for pairwise), y in {0, 1}. Laplace step with forgetting. */
export function update(model, x, y, { gamma = 0.99 } = {}) {
  const p = sigmoid(dot(model.m, x));
  const robust = (p > 0.9 && y === 0) || (p < 0.1 && y === 1) ? 0.5 : 1;
  for (let i = 0; i < x.length; i++) {
    const g = (p - y) * x[i] + (model.m[i] - model.m0[i]) / model.v0[i];
    model.P[i] += p * (1 - p) * x[i] * x[i];
    model.m[i] -= (robust * g) / model.P[i];
    const P0 = 1 / model.v0[i];
    model.P[i] = P0 + gamma * (model.P[i] - P0);
  }
  return p;
}

export function meanScore(model, x) { return dot(model.m, x); }
export function thompsonScore(model, x, r) { return x.reduce((s, v, i) => s + v * r.normal(model.m[i], 1 / Math.sqrt(model.P[i])), 0); }

const sig = (p) => ['ground', 'text', 'accent', 'accent2'].map((k) => (p.roles[k] ? rgbToLab(p.roles[k].rgb) : rgbToLab(p.roles.accent.rgb)));
export function distance(a, b) { const A = Array.isArray(a) ? a : sig(a), B = Array.isArray(b) ? b : sig(b); return A.reduce((s, v, i) => s + deltaEOK(v, B[i]), 0) / A.length; }
export function tasteTerm(model, p) {
  const s = sig(p);
  let t = 0;
  for (const mem of model.memory) { const d = distance(s, mem.lab); t += mem.sign * Math.exp(-(d * d) / (2 * 0.06 * 0.06)); }
  return clamp(t, -2, 2);
}

/** Record a verdict on one palette. verdict: 'ship' | 'reject' | 'neither'. */
export function recordVerdict(model, p, verdict, { why = '' } = {}) {
  if (verdict === 'neither') return null;
  const y = verdict === 'ship' ? 1 : 0;
  const prob = update(model, vec(features(p)), y);
  model.verdicts++;
  if (y) model.accepted++;
  model.memory.push({ lab: sig(p), sign: y ? 1 : -1 });
  if (model.memory.length > 200) model.memory.shift();
  adaptBoldness(model, boldness(p), y, why);
  return prob;
}
/** Pairwise: the designer preferred `win` over `lose`. */
export function recordPreference(model, win, lose) {
  const a = vec(features(win)), b = vec(features(lose));
  const prob = update(model, a.map((v, i) => (i === 0 ? 0 : v - b[i])), 1);
  model.verdicts++;
  model.memory.push({ lab: sig(win), sign: 1 }, { lab: sig(lose), sign: -0.5 });
  adaptBoldness(model, boldness(win), 1, '');
  return prob;
}

/** Boldness bands: [low, high). The engine starts at START_BAND. */
export const BANDS = [[0, 0.25], [0.25, 0.4], [0.4, 0.55], [0.55, 0.7], [0.7, 0.85], [0.85, 1.01]];
export const START_BAND = 3;
export const bandOf = (b) => Math.max(0, BANDS.findIndex(([lo, hi]) => b >= lo && b < hi));
const mid = (i) => (BANDS[i][0] + Math.min(1, BANDS[i][1])) / 2;
export function frontier(model) { return mid(model.bold.band); }
export const acceptance = (B) => B.a / (B.a + B.b);

function adaptBoldness(model, b, accepted, why) {
  const S = model.bold, i = bandOf(b);
  // Forget slowly, so taste can change with the project.
  for (const B of S.bands) { B.a = 1 + (B.a - 1) * 0.97; B.b = 1 + (B.b - 1) * 0.97; }
  const tooBold = !accepted && /bold|loud|much|calm|strong|forte|demais|exager|ousad/i.test(why || '');
  const tooSafe = !accepted && /safe|boring|bland|timid|sem gra|careta|morno|t[ií]mid/i.test(why || '');
  if (accepted) S.bands[i].a += 1; else S.bands[i].b += tooBold ? 2 : 1;
  S.bands[i].n++;
  if (tooBold) for (let j = i + 1; j < BANDS.length; j++) S.bands[j].b += 0.5; // bolder bands inherit the doubt
  if (tooSafe) for (let j = 0; j <= i; j++) S.bands[j].b += 0.5;               // and safer ones inherit this one
  // The frontier is the boldest band accepted about as often as the best band (within 0.1). Bands need two verdicts
  // to count, except the current one. So it climbs only when bolder palettes are actually shipped.
  const before = S.band;
  const eligible = S.bands.map((B, j) => (B.n >= 2 || j === S.band ? acceptance(B) : -1));
  const best = Math.max(...eligible);
  let f = S.band;
  for (let j = BANDS.length - 1; j >= 0; j--) if (eligible[j] >= 0 && eligible[j] >= best - 0.1) { f = j; break; }
  S.band = Math.max(S.band - 1, Math.min(S.band + 1, f)); // one band per verdict, so a single verdict never swings it
  if (S.band !== before) S.history.push({ at: model.verdicts, event: S.band > before ? 'bolder' : 'calmer', F: +frontier(model).toFixed(2) });
}

/* --------------------------------------------------------------------------------------------- the engine */

/**
 * Generate and rank palettes.
 * opts: { brand: [hex], hue, ground ('dark'|'light'|'any'), scheme ('auto'|name), count, seed, bold (fixed target or
 *         null for the learned frontier), calm (no daring slot), pool (candidates to sample) }
 */
export function generate(model, opts = {}) {
  const { brand = [], hue = null, ground = 'dark', scheme = 'auto', count = 5, seed = Date.now(), calm = false, pool = 360 } = opts;
  const r = rng(seed);
  const brandCols = brand.map((h) => colorFromHex(h));
  const F = opts.bold != null ? clamp(opts.bold) : frontier(model);
  const fb = opts.bold != null ? bandOf(F) : model.bold.band;
  const db = calm ? fb : Math.min(BANDS.length - 1, fb + 1);
  const inBand = (i) => r.range(BANDS[i][0], Math.min(1, BANDS[i][1]));
  const candidates = [];
  for (let i = 0; i < pool; i++) {
    const kind = i % 20 < 12 ? 'frontier' : i % 20 < 17 ? 'daring' : 'random';
    const target = kind === 'frontier' ? (opts.bold != null ? clamp(F + r.range(-0.06, 0.06)) : inBand(fb)) : kind === 'daring' ? inBand(db) : r();
    const sc = scheme === 'auto' ? (target > 0.75 && r() < 0.35 ? r.pick(['ink', 'flood', 'duotone', 'complementary']) : r.pick(SCHEMES)) : scheme;
    const g = ground === 'any' ? (r() < 0.6 ? 'dark' : 'light') : ground;
    const h = hue != null ? hue + r.range(-6, 6) : pickHue(r, brandCols) + (brandCols.length ? 0 : 0);
    const p = buildPalette({ scheme: sc, hue: h, ground: g, bold: target, brand: brandCols, seed: `${seed}:${i}` });
    if (!p) continue;
    const f = features(p), x = vec(f);
    p.features = f;
    p.boldness = f.boldness;
    p.kind = kind;
    p.mean = meanScore(model, x) + tasteTerm(model, p);
    p.ts = thompsonScore(model, x, r) + tasteTerm(model, p);
    p.id = idOf(p);
    candidates.push(p);
  }
  if (!candidates.length) return [];
  // Rank by the Thompson score within bands; keep one daring slot unless calm; diversity filter.
  const byTs = candidates.slice().sort((a, b) => b.ts - a.ts);
  const picked = [];
  const minDist = 0.06;
  const tryAdd = (p) => { if (picked.length < count && picked.every((q) => distance(p, q) > minDist) && !picked.includes(p)) { picked.push(p); return true; } return false; };
  const frontierPool = byTs.filter((p) => (opts.bold != null ? Math.abs(p.boldness - F) < 0.1 : bandOf(p.boldness) === fb));
  for (const p of frontierPool) { if (picked.length >= Math.max(1, count - (calm ? 0 : 1) - 1)) break; tryAdd(p); }
  if (!calm && db > fb) for (const p of byTs.filter((q) => bandOf(q.boldness) === db)) if (tryAdd(p)) { p.kind = 'daring'; break; }
  for (const p of picked) if (p.kind === 'daring' && bandOf(p.boldness) <= fb) p.kind = 'frontier';
  if (opts.bold == null) for (const p of byTs.filter((q) => q.kind === 'random')) if (picked.length < count && tryAdd(p)) break;
  for (const p of frontierPool) { if (picked.length >= count) break; tryAdd(p); }
  for (const p of byTs) { if (picked.length >= count) break; if (opts.bold == null || Math.abs(p.boldness - F) < 0.2) tryAdd(p); }
  return r.shuffle(picked); // order bias: never let position decide
}

export const idOf = (p) => 'p' + seedOf(ROLES.map((k) => p.roles[k]?.hex || '').join('')).toString(36).slice(0, 6);

/** Explanations for a palette: the strongest learned contributions, and the theory notes behind them. */
export function explain(model, p, baseline = null) {
  const f = p.features || features(p), x = vec(f);
  // With a baseline (the batch average), say what sets this palette apart, not what every palette shares.
  const contrib = model.keys.slice(1).map((k, i) => ({ k, v: model.m[i + 1] * (x[i + 1] - (baseline ? baseline[i + 1] : 0)), note: FEATURES[i][1] }))
    .filter((c) => Math.abs(c.v) > 0.05).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 5);
  const R = p.roles;
  const lines = [];
  const accName = hueName(R.accent.h, R.accent.C, R.accent.L);
  lines.push(`${SCHEME_NOTES[p.scheme] || p.scheme}; ${p.ground} ground; accent ${accName} at ${(rel(R.accent) * 100).toFixed(0)}% of the most chroma sRGB shows at its lightness`);
  for (const c of contrib) {
    const more = !baseline || x[model.keys.indexOf(c.k)] >= baseline[model.keys.indexOf(c.k)];
    lines.push(`${c.v > 0 ? '+' : '-'} ${c.note}${baseline ? (more ? ': more than the rest of this batch' : ': less than the rest of this batch') : ''} (${c.k} ${c.v > 0 ? '+' : ''}${c.v.toFixed(2)})`);
  }
  return lines;
}

export function contrastTable(p) {
  const R = p.roles, c = (a, b) => contrast(R[a].rgb, R[b].rgb);
  const rows = [['text', 'ground'], ['text', 'surface'], ['muted', 'ground'], ['muted', 'surface'], ['accent', 'ground'], ['onAccent', 'accent']];
  if (R.accent2) rows.push(['accent2', 'ground']);
  return rows.map(([a, b]) => ({ pair: `${a} on ${b}`, ratio: c(a, b) }));
}

export function toCss(p, prefix = '') {
  const lines = [':root {'];
  for (const k of ROLES) if (p.roles[k]) lines.push(`  --${prefix}${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${p.roles[k].hex}; /* ${cssOklch(p.roles[k])} */`);
  lines.push('}', '@theme {');
  for (const k of ROLES) if (p.roles[k]) lines.push(`  --color-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${cssOklch(p.roles[k])};`);
  lines.push('}');
  return lines.join('\n');
}

/** A palette from explicit hex colours (to judge a brand's own palette). Order: ground surface line text muted accent onAccent [accent2]. */
export function fromHexes(hexes, { scheme = 'given' } = {}) {
  const cols = hexes.map((h) => colorFromHex(h));
  if (cols.length < 7) throw new Error('give 7 or 8 colours: ground surface line text muted accent onAccent [accent2]');
  const roles = {};
  ROLES.forEach((k, i) => { if (cols[i]) roles[k] = cols[i]; });
  const p = { scheme, ground: roles.ground.L > 0.6 ? 'light' : 'dark', hue: Math.round(roles.accent.h), roles };
  p.features = features(p); p.boldness = p.features.boldness; p.id = idOf(p);
  return p;
}

/** Serialise a palette for storage (hex only; everything else is recomputed). */
export const pack = (p) => ({ id: p.id, scheme: p.scheme, ground: p.ground, hue: p.hue, roles: Object.fromEntries(Object.entries(p.roles).map(([k, v]) => [k, v.hex])) });
export function unpack(o) {
  const roles = Object.fromEntries(Object.entries(o.roles).map(([k, v]) => [k, colorFromHex(v)]));
  const p = { scheme: o.scheme, ground: o.ground, hue: o.hue, roles };
  p.features = features(p); p.boldness = p.features.boldness; p.id = o.id || idOf(p);
  return p;
}
