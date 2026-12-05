// Nori fragment -> plain HTML. Resolves the brand, validates loudly, expands components, collects asset needs.
import { parse, textOf, decode } from './parse.mjs';
import * as S from './schema.mjs';
import { didYouMean } from './suggest.mjs';
import { parseColor, toHex, mix, contrast, css as colorCss, NAMED_COLORS } from './color.mjs';
import { fallbackStack } from './assets.mjs';
import { logoShow } from './logo.mjs';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escJ = s => s.replace(/&/g, '&amp;').replace(/'/g, '&#39;');
const num = v => /^-?\d*\.?\d+$/.test(String(v).trim());
const vwFix = s => s.replace(/(\d)(vw|vh|vmin|vmax)\b/g, (_, d, u) => `${d}cq${u.slice(1)}`);
export function splitTop(s) { // split on whitespace outside parentheses
  const out = []; let d = 0, cur = '';
  for (const ch of s.trim()) { if (ch === '(') d++; if (ch === ')') d--; if (/\s/.test(ch) && d === 0) { if (cur) out.push(cur); cur = ''; } else cur += ch; }
  if (cur) out.push(cur); return out;
}
const imgKey = (ctx, p) => { if (!ctx.images.has(p)) ctx.images.set(p, 'i' + ctx.images.size); return ctx.images.get(p); };
const ICON_TOKEN = n => `\u0001I:${n}\u0002`;
const IMG_TOKEN = n => `\u0001M:${n}\u0002`;

export function analyze(source, { file = 'concept.nori.html', baseDir = '.' } = {}) {
  const { root, problems: pp } = parse(source, S.VOID_NORI);
  const ctx = { file, baseDir, problems: [], icons: new Set(), images: new Map(), subjects: new Set(), chars: new Set(), fonts: {}, variants: [], mark: null, flute: false, artCount: 0, nodes: [], lintNodes: [], idn: 0, seedN: 0, usesGlass: false };
  const prob = (level, line, msg) => ctx.problems.push({ level, line, msg });
  for (const p of pp) prob(p.code === 'stray-close' || p.code === 'unclosed' ? 'error' : 'error', p.line, p.msg);

  const roots = root.children.filter(c => c.type === 'el');
  const nori = roots.find(c => c.name === 'nori');
  if (!nori) {
    prob('error', roots[0]?.line || 1, roots.length ? `file must start with a <nori> root (found <${roots[0].tag}>)` : 'file is empty: write a <nori> root with a <page> or <board> inside');
    return finish(ctx, null);
  }
  for (const c of roots) if (c !== nori) prob('error', c.line, `content outside <nori>: <${c.tag}> (only one root allowed)`);
  checkAttrs(nori, ctx, prob);
  const base = brandOf(nori.a, null, ctx, prob, nori);
  ctx.brand = base; ctx.root = nori;

  const kids = nori.children.filter(c => c.type === 'el');
  const markEl = kids.find(k => k.name === 'mark');
  const variants = kids.filter(k => k.name === 'variant');
  const rest = kids.filter(k => k.name !== 'variant' && k.name !== 'mark');
  if (markEl) ctx.mark = markSvg(markEl, prob, markEl.a.module);
  if (variants.length && rest.length) prob('error', rest[0].line, `<nori> mixes <variant> with <${rest[0].tag}>: wrap all content in <variant> tags`);
  const list = variants.length ? variants : [{ name: 'variant', a: {}, children: nori.children, line: nori.line, attrs: [], implicit: true }];
  list.forEach((v, i) => {
    if (!v.implicit) checkAttrs(v, ctx, prob);
    const brand = v.implicit ? base : brandOf(v.a, base, ctx, prob, v);
    const items = v.children.filter(c => c.type === 'el' && c.name !== 'mark');
    const cv = v.a.canvas || (v.implicit ? nori.a.canvas : null);
    let size = parseCanvas(cv || nori.a.canvas, prob, v.line) || null;
    if (!size) { const first = items.find(x => x.name === 'board'); size = first ? [1600, 1100] : [1440, 900]; }
    if (!items.length) prob('error', v.line, 'nothing to draw: add a <page> or <board>');
    const sc = { brand, box: null, depth: 0, frame: false, ctx, prob, parentNode: null };
    ctx.curVariant = i;
    const inner = v.children.filter(c => !(c.type === 'el' && c.name === 'mark')).map(c => emit(c, sc)).join('');
    ctx.variants.push({ name: (v.a.name || (variants.length ? `Variant ${i + 1}` : 'main')), brand, size, html: inner, line: v.line });
  });
  return finish(ctx, nori);
}

function finish(ctx, nori) {
  ctx.fontList = nori ? ['display', 'text', 'mono'].map(r => [r, ctx.brand[r]]).filter(([, f]) => f) : [];
  const seen = new Set(); ctx.fontList = ctx.fontList.filter(([, f]) => !seen.has(f) && seen.add(f));
  for (const v of ctx.variants) for (const r of ['display', 'text', 'mono']) if (v.brand[r] && !seen.has(v.brand[r])) { seen.add(v.brand[r]); ctx.fontList.push([r, v.brand[r]]); }
  return ctx;
}

function parseCanvas(v, prob, line) {
  if (!v) return null; const m = /^(\d+)\s*[x×*]\s*(\d+)$/i.exec(v.trim());
  if (!m) { prob('error', line, `canvas="${v}" must look like 1600x1000`); return null; }
  const w = +m[1], h = +m[2];
  if (w < 200 || h < 200 || w > 6000 || h > 6000) prob('error', line, `canvas ${w}x${h} out of range (200..6000)`);
  return [w, h];
}

function brandOf(a, parent, ctx, prob, node) {
  const b = parent ? { ...parent, raw: { ...parent.raw } } : { raw: {} };
  const get = (k, d) => a[k] !== undefined && a[k] !== '' ? a[k] : (parent?.raw[k] ?? d);
  const col = (k, d) => { const v = get(k, d); const c = parseColor(v); if (!c) { prob('error', node.line, `${k}="${v}" is not a colour (use #hex, rgb(), hsl() or oklch())`); return parseColor(d); } return c; };
  b.ink = col('ink', '#111114'); b.paper = col('paper', '#ecebe6'); b.accent = col('accent', '#ff4d1c');
  b.a2 = a.a2 || parent?.raw.a2 ? col('a2', '#000') : mix(b.accent, b.paper, 0.55);
  b.a3 = a.a3 || parent?.raw.a3 ? col('a3', '#000') : mix(b.accent, b.ink, 0.5);
  for (const k of ['ink', 'paper', 'accent', 'a2', 'a3']) if (a[k]) b.raw[k] = a[k];
  b.display = get('display', 'Inter Tight'); b.text = get('text', 'Inter'); b.mono = get('mono', 'JetBrains Mono');
  b.radius = num(get('radius', '24')) ? +get('radius', '24') : (prob('error', node.line, `radius="${get('radius')}" must be a number of px`), 24);
  b.unit = num(get('unit', '8')) ? +get('unit', '8') : (prob('error', node.line, `unit must be a number of px`), 8);
  b.seed = num(get('seed', '1')) ? +get('seed', '1') : 1;
  b.name = get('name', parent ? parent.name : '') || '';
  if (a.tone) b.tone = a.tone; else if (parent) b.tone = parent.tone;
  for (const k of ['display', 'text', 'mono']) if (a[k]) b.raw[k] = a[k];
  for (const k of ['radius', 'unit', 'seed', 'name', 'tone']) if (a[k]) b.raw[k] = a[k];
  return b;
}

function markSvg(el, prob, module) {
  const sv = el.children.find(c => c.type === 'el' && c.name === 'svg');
  if (!sv) { prob('error', el.line, '<mark> must contain one inline <svg viewBox="0 0 W H"> using fill="currentColor"'); return null; }
  const vb = (sv.a.viewbox || '').trim().split(/[\s,]+/).map(Number);
  if (vb.length !== 4 || vb.some(isNaN)) { prob('error', sv.line, '<mark><svg> needs a viewBox like "0 0 64 64"'); return null; }
  return { inner: sv.children.map(c => raw(c)).join(''), vb, module: module ? +module : null, line: sv.line };
}

// ---------- raw (verbatim) serialisation for svg and passthrough ----------
function raw(n) {
  if (n.type === 'text') return n.value;
  const at = n.attrs.map(x => x.value === '' && !x.raw ? ` ${x.name}` : ` ${x.name}="${esc(x.value)}"`).join('');
  if (n.selfClosed && !n.children.length) return n.svg ? `<${n.tag}${at}/>` : `<${n.tag}${at}>`;
  const body = n.children.map(raw).join('');
  return `<${n.tag}${at}>${body}</${n.tag}>`;
}

function checkAttrs(node, ctx, prob) {
  const t = S.TAGS[node.name]; const own = t ? t.own : [];
  const isHtml = !t;
  const allowed = new Set([...S.GLOBAL, ...own, ...(isHtml || node.name === 'button' || node.name === 'nav' ? S.HTML_ATTRS : [])]);
  if (node.name === 'nori' || node.name === 'variant') for (const k of S.BRAND) allowed.add(k);
  for (const at of node.attrs) {
    const n = at.name.toLowerCase();
    if (n.startsWith('data-') || n.startsWith('aria-') || n.startsWith('on')) { if (n.startsWith('on')) prob('warn', at.line, `<${node.tag}> ${at.name}: inline handlers are ignored in concepts`); continue; }
    if (!allowed.has(n)) {
      const dm = didYouMean(n, [...allowed]);
      prob('error', at.line, `unknown attribute ${at.name} on <${node.tag}>${dm ? `, did you mean ${dm}?` : ` (valid: ${[...own, 'area', 'at', 'bg', 'pad', '...'].slice(0, 8).join(' ')})`}`);
    }
  }
}

// ---------- value parsers ----------
function tokenColor(v, brand) {
  const m = { ink: brand.ink, paper: brand.paper, accent: brand.accent, a2: brand.a2, a3: brand.a3 };
  return m[v] || null;
}
/** returns {css, rgb|null} */
function color(v, sc, line, what, { allowCss = false } = {}) {
  v = String(v).trim(); const brand = sc.brand;
  if (v === 'none' || v === 'transparent') return { css: 'transparent', rgb: null };
  if (v === 'dim') return { css: 'var(--dim)', rgb: null };
  if (v === 'line') return { css: 'var(--line)', rgb: null };
  let m = /^([a-z0-9]+)\/(\d{1,3})$/.exec(v);
  if (m) { const c = color(m[1], sc, line, what); if (!c) return null; const a = Math.min(100, +m[2]);
    return { css: `color-mix(in oklab, ${c.css} ${a}%, transparent)`, rgb: c.rgb ? [...c.rgb.slice(0, 3), a / 100] : null, alpha: a / 100 }; }
  const tk = tokenColor(v, brand);
  if (tk) return { css: `var(--${v})`, rgb: tk };
  const rgb = parseColor(v);
  if (rgb) return { css: v.startsWith('#') || /^[a-z]+$/.test(v) ? v : v, rgb };
  if (allowCss && /^(linear|radial|conic|repeating-linear|repeating-radial)-gradient\(|^url\(|^var\(|^color-mix\(|^light-dark\(/.test(v)) return { css: vwFix(v), rgb: null, grad: /gradient/.test(v) ? v : null };
  const dm = didYouMean(v, [...S.TOKENS, ...NAMED_COLORS]);
  sc.prob('error', line, `${what}="${v}" is not a colour${dm ? `, did you mean ${dm}?` : ' (use ink, paper, accent, a2, a3, #hex, rgb(), hsl(), oklch(), or token/40 for opacity)'}`);
  return null;
}
function len(v, sc, line, what, { space = false, radius = false } = {}) {
  v = String(v).trim(); const u = sc.brand.unit;
  if (space && v in S.SPACE) return `${S.SPACE[v] * u}px`;
  if (radius) { if (v === 'full' || v === 'pill') return '9999px'; if (v in S.RADII) return `${+(S.RADII[v] * sc.brand.radius).toFixed(2)}px`; }
  if (num(v)) return `${v}px`;
  let m = /^(-?\d*\.?\d+)(px|rem|em|%|ch|ex|cqw|cqh|u|vw|vh|vmin|vmax)$/.exec(v);
  if (m) { if (m[2] === 'u') return `${+(m[1] * u).toFixed(2)}px`; return vwFix(v); }
  m = /^(\d+)\/(\d+)$/.exec(v); if (m) return `${+(100 * m[1] / m[2]).toFixed(4)}%`;
  const kw = { full: '100%', screen: '100%', auto: 'auto', fit: 'fit-content', min: 'min-content', max: 'max-content', half: '50%' }[v];
  if (kw && !space && !radius) return kw;
  if (/^(calc|clamp|min|max|var)\(/.test(v)) return vwFix(v);
  const words = [...(space ? Object.keys(S.SPACE) : []), ...(radius ? [...Object.keys(S.RADII), 'full'] : []), 'full', 'auto', 'fit', 'half'];
  const dm = didYouMean(v, words);
  sc.prob('error', line, `${what}="${v}" is not a length${dm ? `, did you mean ${dm}?` : ' (use 24, 24px, 3u, 50%, 1/2, lg, full, or calc())'}`);
  return null;
}
const multi = (v, f) => splitTop(v).map(f);
function sizeOf(v, sc, line) {
  v = v.trim(); if (v in S.TEXT_SIZES) return `${S.TEXT_SIZES[v]}px`;
  if (num(v)) return `${v}px`;
  if (/^[\d.]+(px|rem|em|%|vw|vh|cqw|ch)$|^(calc|clamp|min|max|var)\(/.test(v)) return vwFix(v);
  const dm = didYouMean(v, Object.keys(S.TEXT_SIZES));
  sc.prob('error', line, `size="${v}" is not a text size${dm ? `, did you mean ${dm}?` : ' (xs..9xl, 48, 48px, 6vw, 2rem)'}`); return null;
}
const atLen = (t, sc, line) => num(t) ? `${t}%` : len(t, sc, line, 'at');
function atOf(v, sc, line) {
  const toks = splitTop(v); const st = {}; let tx = '', ty = ''; const E = `${sc.brand.unit * 3}px`;
  const words = S.AT_WORDS; let i = 0; const nums = [];
  const centered = { x: false, y: false };
  if (toks.every(t => !words.includes(t))) { // x y
    if (toks.length > 2) sc.prob('error', line, `at="${v}": use "x y" (12% 30%) or words (bottom left, center, left 8% bottom 12%)`);
    const x = atLen(toks[0], sc, line), y = atLen(toks[1] ?? '0', sc, line);
    return `position:absolute;left:${x};top:${y}`;
  }
  const out = {}; let pend = null; const noLen = [];
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (words.includes(t)) {
      const nxt = toks[k + 1]; const hasLen = nxt && !words.includes(nxt);
      if (t === 'center') { if (hasLen) sc.prob('error', line, 'at: "center" takes no offset'); pend = 'center'; out.c = (out.c || 0) + 1; if (toks.length > 1) { out.cw = true; } else { out.left = '50%'; out.top = '50%'; centered.x = centered.y = true; } continue; }
      const off = hasLen ? atLen(nxt, sc, line) : E; if (hasLen) k++; else noLen.push(t);
      out[t] = off;
      if (hasLen && k === toks.length - 1) for (const w of noLen) out[w] = off; // one trailing length applies to every side word without its own
    } else sc.prob('error', line, `at="${v}": "${t}" needs a side word before it (left/right/top/bottom)`);
  }
  if (out.cw) { // "top center" / "left center"
    if (out.top !== undefined || out.bottom !== undefined) { out.left = '50%'; centered.x = true; } else if (out.left !== undefined || out.right !== undefined) { out.top = '50%'; centered.y = true; } else { out.left = '50%'; out.top = '50%'; centered.x = centered.y = true; }
  }
  let s = 'position:absolute;';
  for (const k of ['left', 'right', 'top', 'bottom']) if (out[k] !== undefined) s += `${k}:${out[k]};`;
  if (centered.x || centered.y) s += `translate:${centered.x ? '-50%' : '0'} ${centered.y ? '-50%' : '0'};`;
  return s;
}
function alignOf(v, flow, sc, line) {
  const toks = splitTop(v.replace(/,/g, ' ')); let ms, cs;  // main / cross
  const horiz = flow === 'row';
  const map = { top: 'flex-start', bottom: 'flex-end', left: 'flex-start', right: 'flex-end', center: 'center', stretch: 'stretch' };
  const vert = t => t === 'top' || t === 'bottom', hor = t => t === 'left' || t === 'right';
  let X = null, Y = null, between = false;
  const ws = toks.filter(t => { if (!S.ALIGN_WORDS.includes(t)) { const dm = didYouMean(t, S.ALIGN_WORDS); sc.prob('error', line, `align="${t}" is not a word${dm ? `, did you mean ${dm}?` : ' (top bottom left right center between stretch)'}`); return false; } return true; });
  for (const t of ws) { if (t === 'between') between = true; else if (vert(t)) Y = t; else if (hor(t)) X = t; }
  const c = ws.filter(t => t === 'center').length;
  if (c) { if (X && !Y) Y = 'center'; else if (Y && !X) X = 'center'; else if (!X && !Y) { X = 'center'; Y = 'center'; } }
  if (ws.includes('stretch')) { if (horiz) Y = Y || 'stretch'; else X = X || 'stretch'; }
  const mainWord = horiz ? X : Y, crossWord = horiz ? Y : X;
  let s = '';
  if (between) s += 'justify-content:space-between;'; else if (mainWord) s += `justify-content:${map[mainWord]};`;
  if (crossWord) s += `align-items:${map[crossWord]};`;
  return s;
}

// ---------- common attribute handling ----------
const PASS = new Set(['id', 'class', 'title', 'hidden', 'lang', 'role', 'tabindex']);
/** Builds class list, inline style and passthrough attrs for any element. */
function common(node, sc, d = {}) {
  const a = node.a, o = { cls: ['n'], st: [], attrs: [], data: [], box: null };
  const line = node.line, ctx = sc.ctx;
  const flowDefault = d.flow || null;
  const flow = a.flow ? (a.flow === 'col' || a.flow === 'row' ? a.flow : (sc.prob('error', line, `flow="${a.flow}" must be row or col`), flowDefault)) : flowDefault;
  const st = o.st;
  if (a.id) o.attrs.push(`id="${esc(a.id)}"`);
  if (a.class) o.cls.push(...a.class.split(/\s+/));
  for (const k of ['title', 'hidden', 'lang', 'role', 'tabindex']) if (a[k] !== undefined) o.attrs.push(a[k] === '' ? k : `${k}="${esc(a[k])}"`);
  for (const at of node.attrs) { const n = at.name.toLowerCase(); if (n.startsWith('aria-') || n.startsWith('data-')) o.attrs.push(`${at.name}="${esc(at.value)}"`); }
  o.attrs.push(`data-l="${node.line}"`);
  // layout
  if (a.area !== undefined) st.push(`grid-area:${/^[\w-]+$/.test(a.area) ? a.area : esc(a.area)}`);
  if (a.at !== undefined) st.push(atOf(a.at, sc, line));
  if (a.rot !== undefined) st.push(num(a.rot) ? `rotate:${a.rot}deg` : /^-?[\d.]+deg$/.test(a.rot) ? `rotate:${a.rot}` : (sc.prob('error', line, `rot="${a.rot}" must be degrees like -6`), ''));
  if (a.z !== undefined) st.push(num(a.z) ? `z-index:${a.z}` : (sc.prob('error', line, `z="${a.z}" must be an integer`), ''));
  if (a.w !== undefined) { const v = len(a.w, sc, line, 'w'); if (v) st.push(`width:${v}`); }
  if (a.h !== undefined) { const v = len(a.h, sc, line, 'h'); if (v) st.push(`height:${v}`); }
  let padPx = d.pad ?? null; // css value of padding (for concentric math)
  if (a.pad !== undefined) { const v = multi(a.pad, t => len(t, sc, line, 'pad', { space: true })); if (v.every(Boolean)) { st.push(`padding:${v.join(' ')}`); padPx = v.length === 1 ? v[0] : `min(${v.join(',')})`; } }
  else if (d.pad) st.push(`padding:${d.pad}`);
  if (a.gap !== undefined) { const v = multi(a.gap, t => len(t, sc, line, 'gap', { space: true })); if (v.every(Boolean)) st.push(`gap:${v.join(' ')}`); }
  if (flow) st.push(`flex-direction:${flow === 'col' ? 'column' : 'row'}`);
  if (a.align !== undefined) st.push(alignOf(a.align, flow || 'col', sc, line));
  // radius / concentric
  if (d.box || a.radius !== undefined) {
    const depth = sc.depth + 1; let r;
    if (a.radius !== undefined) r = multi(a.radius, t => len(t, sc, line, 'radius', { radius: true })).filter(Boolean).join(' ') || '0px';
    else if (sc.box && !d.fixedRadius) r = `max(0px, calc(var(--r${sc.box.d}) - var(--p${sc.box.d})))`;
    else r = d.fixedRadius || `${sc.brand.radius}px`;
    if (d.fixedRadius && a.radius === undefined) r = d.fixedRadius;
    st.push(`--r${depth}:${r}`, `--p${depth}:${padPx || '0px'}`, `border-radius:var(--r${depth})`);
    o.box = { d: depth, explicit: a.radius, padPx };
  }
  // paint
  let bg = null;
  if (a.bg !== undefined) { bg = color(a.bg, sc, line, 'bg', { allowCss: true }); if (bg) st.push(bg.grad || /^url|^var/.test(a.bg) ? `background:${bg.css}` : `background-color:${bg.css}`); }
  let fg = null;
  if (a.fg !== undefined) { fg = color(a.fg, sc, line, 'fg'); if (fg) { st.push(`--fg:${fg.css}`); if (fg.rgb) st.push(`--on:var(--${contrast(fg.rgb, sc.brand.ink) >= contrast(fg.rgb, sc.brand.paper) ? 'ink' : 'paper'})`); } }
  else if (bg && bg.rgb && (bg.alpha === undefined || bg.alpha > 0.5) && !d.keepFg) { // auto contrast
    const c1 = contrast(bg.rgb, sc.brand.paper), c2 = contrast(bg.rgb, sc.brand.ink);
    st.push(`--fg:var(--${c1 >= c2 ? 'paper' : 'ink'})`, `--on:${bg.css}`); o.autoFg = true;
  }
  o.bg = bg; o.fg = fg;
  if (a.tint !== undefined) { const t = color(a.tint, sc, line, 'tint'); if (t) st.push(`--tint:${t.css}`); }
  // type
  if (a.size !== undefined) { const v = sizeOf(a.size, sc, line); if (v) st.push(`font-size:${v}`); }
  if (a.weight !== undefined) { const w = S.WEIGHTS[a.weight] ?? (num(a.weight) && +a.weight >= 100 && +a.weight <= 900 ? +a.weight : null);
    if (w) st.push(`font-weight:${w}`); else sc.prob('error', line, `weight="${a.weight}" is not a weight${didYouMean(a.weight, Object.keys(S.WEIGHTS)) ? `, did you mean ${didYouMean(a.weight, Object.keys(S.WEIGHTS))}?` : ' (100..900, light, medium, semibold, bold)'}`); }
  if (a.track !== undefined) { const t = S.TRACKS[a.track] ?? (num(a.track) ? `${a.track}em` : /^-?[\d.]+(em|px)$/.test(a.track) ? a.track : null); if (t) st.push(`letter-spacing:${t}`); else sc.prob('error', line, `track="${a.track}" is not a tracking (tight, wide, widest, -0.03, 0.1em)`); }
  if (a.lead !== undefined) { const t = S.LEADS[a.lead] ?? (num(a.lead) ? a.lead : /^[\d.]+(px|em)$/.test(a.lead) ? a.lead : null); if (t) st.push(`line-height:${t}`); else sc.prob('error', line, `lead="${a.lead}" is not a line height (tight, snug, 1.1)`); }
  if (a.caps !== undefined) o.cls.push('n-caps');
  if (a.invert !== undefined) o.cls.push('n-inv');
  if (a.fit !== undefined) { o.cls.push('n-fit'); o.fit = true; }
  // glass
  if (a.glass !== undefined) {
    const g = a.glass || 'noise';
    if (g !== 'noise' && g !== 'flute') sc.prob('error', line, `glass="${g}" must be noise or flute${didYouMean(g, ['noise', 'flute']) ? `, did you mean ${didYouMean(g, ['noise', 'flute'])}?` : ''}`);
    else { o.cls.push('n-glass', g === 'flute' ? 'n-flute' : 'n-noise'); o.attrs.push(`data-glass="${g}"`); ctx.usesGlass = true; if (g === 'flute') { ctx.flute = true; if (a.ribs !== undefined) { if (num(a.ribs) && +a.ribs >= 4) o.attrs.push(`data-ribs="${a.ribs}"`); else sc.prob('error', line, `ribs="${a.ribs}" must be a rib width in px (>= 4)`); } } }
  } else if (a.ribs !== undefined) sc.prob('warn', line, 'ribs has no effect without glass="flute"');
  // art
  const hasArt = a.art !== undefined || (a.src !== undefined && node.name !== 'img');
  if (hasArt) { const j = artSpec(node, sc, d); if (j) { o.attrs.push(`data-art='${escJ(JSON.stringify(j))}'`); o.cls.push('n-ah'); o.art = j; ctx.artCount++; } }
  else { const tr = S.TREAT.filter(k => a[k] !== undefined && !['zoom', 'angle', 'light', 'pan', 'grain'].includes(k)); if (tr.length) sc.prob('warn', line, `${tr.join(', ')} on <${node.tag}> does nothing without art="..." or src="..."`); }
  if (a.style) st.push(vwFix(a.style).replace(/;?\s*$/, ''));
  ctx.lintNodes.push({ node, o });
  node.o = o;
  return o;
}

function artSpec(node, sc, d) {
  const a = node.a, line = node.line, brand = sc.brand; let n = a.art;
  if (n === undefined || n === '') { if (a.src !== undefined) n = 'image'; else { sc.prob('error', line, `art needs a name: ${S.ARTS.join(' ')}`); return null; } }
  if (!S.ARTS.includes(n)) { const dm = didYouMean(n, S.ARTS); sc.prob('error', line, `unknown art "${n}"${dm ? `, did you mean ${dm}?` : `: ${S.ARTS.join(' ')}`}`); return null; }
  const j = { n }; sc.ctx.subjects.add(n);
  if (n === 'image' && !a.src) sc.prob('error', line, 'art="image" needs src="file or url"');
  if (a.src !== undefined) { j.src = imgKey(sc.ctx, a.src); }
  // palette
  let toneStr = a.tone ?? brand.tone;
  let stops;
  if (toneStr) {
    stops = splitTop(toneStr.replace(/,\s*(?![^(]*\))/g, ' ')).map(t => color(t, sc, line, 'tone'));
    if (stops.some(x => !x || !x.rgb)) stops = null; else stops = stops.map(x => x.rgb);
    if (stops && (stops.length < 2 || stops.length > 5)) { sc.prob('error', line, `tone needs 2 to 5 colours (dark to light), got ${stops.length}`); stops = null; }
  }
  if (!stops) { const { ink, accent, paper } = brand; stops = [mix(ink, [0, 0, 0], 0.15), mix(ink, accent, 0.55), accent, mix(accent, paper, 0.6), paper]; }
  j.t = stops.map(toHex);
  j.s = a.seed !== undefined ? (num(a.seed) ? +a.seed : (sc.prob('error', line, 'seed must be a number'), 1)) : brand.seed * 7 + (sc.ctx.seedN++);
  const N = (k, def, lo, hi, what) => { if (a[k] === undefined) return undefined; const v = a[k] === '' ? def : a[k]; if (!num(v) || +v < lo || +v > hi) { sc.prob('error', line, `${k}="${a[k]}" must be a number ${lo}..${hi}${what ? ' (' + what + ')' : ''}`); return undefined; } return +v; };
  const set = (key, v) => { if (v !== undefined) j[key] = v; };
  set('ht', N('halftone', 8, 2, 80, 'dot cell in px')); set('an', N('angle', 45, -360, 360));
  if (a.dither !== undefined) { const v = a.dither || 'bayer4'; if (S.DITHERS.includes(v)) j.dt = v; else sc.prob('error', line, `dither="${v}" must be ${S.DITHERS.join(' | ')}${didYouMean(v, S.DITHERS) ? `, did you mean ${didYouMean(v, S.DITHERS)}?` : ''}`); }
  set('ink', N('inks', 3, 2, 4)); set('px', N('pixel', 12, 2, 200, 'block px')); set('as', N('ascii', 10, 4, 60, 'cell px'));
  if (a.glyphs !== undefined) j.gl = a.glyphs.slice(0, 24);
  set('st', N('strips', 14, 6, 80, 'row px')); set('po', N('posterize', 4, 2, 16)); set('cr', N('crest', 0.62, 0, 1, 'luminance'));
  set('mo', N('motion', 40, 1, 400, 'blur length px')); set('sp', N('spin', 10, 0.5, 90, 'degrees')); set('fr', N('fringe', 0.5, 0, 3)); set('gr', N('grain', 0.08, 0, 0.5));
  set('zm', N('zoom', 1, 0.2, 8)); set('li', N('light', 125, -360, 360, 'light direction in degrees'));
  if (a.neg !== undefined) j.ng = 1; if (a.live !== undefined) j.live = 1;
  if (a.pan !== undefined) { const p = splitTop(a.pan).map(Number); if (p.length === 2 && p.every(x => !isNaN(x))) j.pn = p; else sc.prob('error', line, 'pan="x y" needs two numbers (fractions of height), e.g. pan="0.2 -0.1"'); }
  const screens = ['ht', 'dt', 'as', 'st'].filter(k => j[k] !== undefined);
  if (screens.length > 1) sc.prob('warn', line, `${screens.map(k => ({ ht: 'halftone', dt: 'dither', as: 'ascii', st: 'strips' })[k]).join(' + ')} on one element: only the first applies (halftone, dither, ascii, strips)`);
  if (n === 'image' && !('ht' in j) && false) {}
  return j;
}

function cls(o, extra = []) { return [...o.cls, ...extra].filter(Boolean).join(' '); }
function open(tag, o, extra = [], more = '') {
  const st = o.st.length ? ` style="${esc(o.st.join(';').replace(/;;+/g, ';'))}"` : '';
  return `<${tag} class="${cls(o, extra)}"${st}${o.attrs.length ? ' ' + o.attrs.join(' ') : ''}${more}>`;
}
function kids(node, sc, o, depthBox = true) {
  const sub = { ...sc };
  if (o && o.box) { sub.box = { d: o.box.d, padPx: o.box.padPx }; sub.depth = o.box.d; }
  sub.parentNode = node;
  return node.children.map(c => emit(c, sub)).join('');
}
function kidsFit(node, sc, o) { // split children on <br> into fit lines
  const sub = { ...sc, parentNode: node }; const lines = [[]];
  for (const c of node.children) { if (c.type === 'el' && c.name === 'br') lines.push([]); else lines[lines.length - 1].push(c); }
  return lines.filter(l => l.length).map(l => `<span class="n-fl">${l.map(c => emit(c, sub)).join('').trim()}</span>`).join('');
}
function track(node, sc) { for (const c of node.children) if (c.type === 'text') for (const ch of decode(c.value)) sc.ctx.chars.add(ch); }

// ---------- emit ----------
const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4']);
function emit(node, sc) {
  if (node.type === 'text') { for (const ch of decode(node.value)) sc.ctx.chars.add(ch); return node.value; }
  const name = node.name;
  if (node.svg || name === 'svg') { checkRaw(node, sc); return raw(node); }
  if (name === 'style') return `<style>${node.children.map(c => c.value).join('').replace(/(\d)(vw|vh)\b/g, (_, d, u) => `${d}cq${u[1]}`)}</style>`;
  if (name === 'script') { sc.prob('warn', node.line, '<script> in a concept runs as-is; prefer static markup'); return raw(node); }
  if (name === 'variant' || name === 'nori') { sc.prob('error', node.line, `<${name}> is only valid ${name === 'variant' ? 'directly inside <nori>' : 'once, as the root'}`); return ''; }
  if (name === 'mark') { if (sc.parentNode?.name !== 'nori' && sc.parentNode?.name !== 'variant') sc.prob('error', node.line, '<mark> defines the brand mark: put it directly inside <nori>'); return ''; }
  const T = COMP[name];
  checkAttrs(node, sc.ctx, sc.prob);
  if (T) return T(node, sc);
  if (!S.HTML_TAGS.has(name)) {
    const dm = didYouMean(name, S.ALL_TAGS);
    sc.prob('error', node.line, `unknown tag <${node.tag}>${dm ? `, did you mean <${dm}>?` : `. Nori tags: ${Object.keys(S.TAGS).join(' ')}`}`);
    return `<div class="n n-unknown" data-l="${node.line}">${kids(node, sc, null)}</div>`;
  }
  return plain(node, sc);
}
function checkRaw(node, sc) { if (node.name === 'svg') { const hasNori = node.attrs.some(x => S.GLOBAL.has(x.name.toLowerCase()) && !['id', 'class', 'style', 'title', 'role', 'tabindex', 'lang', 'hidden'].includes(x.name.toLowerCase())); if (hasNori) sc.prob('error', node.line, '<svg> does not take Nori attributes: wrap it in <div> and put at/w/h/bg on the div'); } }

function plain(node, sc) {
  const o = common(node, sc, {});
  const name = node.name; const isHead = HEADINGS.has(name);
  const voidish = S.VOID_HTML?.has?.(name) || ['br', 'hr', 'img', 'input', 'source', 'wbr', 'col'].includes(name);
  const hasNori = node.attrs.some(x => S.GLOBAL.has(x.name.toLowerCase()) && !['id', 'class', 'title', 'hidden', 'lang', 'role', 'tabindex'].includes(x.name.toLowerCase()));
  const keepAttrs = node.attrs.filter(x => !S.GLOBAL.has(x.name.toLowerCase()) && !x.name.toLowerCase().startsWith('data-') && !x.name.toLowerCase().startsWith('aria-') && !x.name.toLowerCase().startsWith('on'))
    .map(x => x.raw === '' && x.value === '' ? x.name : `${x.name}="${esc(x.value)}"`).join(' ');
  let keepSrc = '';
  const attrs = ` ${keepAttrs}`.trimEnd();
  if (name === 'img' && node.a.src !== undefined) { imgKey(sc.ctx, node.a.src); keepSrc = ` src="${IMG_TOKEN(node.a.src)}"`; }
  if (name === 'img' && node.a.art !== undefined) sc.prob('error', node.line, '<img> cannot take art: use <pic art="..."> or <art>');
  if (voidish) return open(name, o, [], (attrs ? ' ' + keepAttrs : '') + keepSrc);
  let body;
  if (o.fit) body = kidsFit(node, sc, o); else body = kids(node, sc, o);
  if (isHead && node.children.every(c => c.type === 'text' && !c.value.trim())) sc.prob('warn', node.line, `empty <${name}>`);
  return `${open(name, o, [], attrs ? ' ' + keepAttrs : '')}${body}</${name}>`;
}

function icon(name, size) { return ICON_TOKEN(name); }
const svgi = (name, sc, line) => { if (!name) return ''; sc.ctx.icons.add(name.includes(':') ? name : 'lucide:' + name); return ICON_TOKEN(name.includes(':') ? name : 'lucide:' + name); };

const COMP = {
  page(node, sc) { const o = common(node, sc, { flow: 'col', keepFg: false }); return open('div', o, ['n-page']) + kids(node, sc, o) + '</div>'; },
  panel(node, sc) { const o = common(node, sc, { box: true, flow: 'col', pad: `${sc.brand.unit * 3}px` }); return open('section', o, ['n-panel']) + kids(node, sc, o) + '</section>'; },
  row(node, sc) { const o = common(node, sc, { flow: 'row' }); return open('div', o, ['n-row']) + kids(node, sc, o) + '</div>'; },
  col(node, sc) { const o = common(node, sc, { flow: 'col' }); return open('div', o, ['n-col']) + kids(node, sc, o) + '</div>'; },
  art(node, sc) { const o = common(node, sc, { box: node.a.radius !== undefined || !!sc.box }); if (node.a.art === undefined && node.a.src === undefined) sc.prob('error', node.line, '<art> needs art="name" (' + S.ARTS.join(' ') + ')'); return open('div', o, ['n-artbox']) + kids(node, sc, o) + '</div>'; },
  board(node, sc) {
    const o = common(node, sc, { flow: null }); const a = node.a; let extra = '';
    if (a.areas) {
      let rows = a.areas.includes('/') ? a.areas.split('/') : (a.areas.match(/'[^']*'|"[^"]*"/g) || []).map(s => s.slice(1, -1));
      if (!rows.length) rows = [a.areas];
      rows = rows.map(r => r.replace(/['"]/g, '').trim().split(/\s+/));
      const w = rows[0].length; if (rows.some(r => r.length !== w)) sc.prob('error', node.line, `board areas rows have different widths (${rows.map(r => r.length).join(', ')})`);
      const names = new Set(rows.flat().filter(x => x !== '.'));
      const kidsAreas = node.children.filter(c => c.type === 'el' && c.a.area).map(c => c.a.area);
      for (const k of kidsAreas) if (!names.has(k)) { const dm = didYouMean(k, [...names]); sc.prob('error', node.children.find(c => c.type === 'el' && c.a.area === k).line, `area "${k}" is not in the board's areas${dm ? `, did you mean ${dm}?` : ` (${[...names].join(' ')})`}`); }
      extra += `grid-template-areas:${rows.map(r => `"${r.join(' ')}"`).join(' ')};`;
      if (!a.cols) extra += `grid-template-columns:repeat(${w},minmax(0,1fr));`;
      if (!a.rows) extra += `grid-template-rows:repeat(${rows.length},minmax(0,1fr));`;
    }
    const tr = (v, k) => v.split(/\s+/).map(t => /^\d+$/.test(t) ? `minmax(0,${t}fr)` : /^\d*\.?\d+fr$/.test(t) ? `minmax(0,${t})` : vwFix(t)).join(' ');
    if (a.cols) extra += `grid-template-columns:${tr(a.cols)};`;
    if (a.rows) extra += `grid-template-rows:${tr(a.rows)};`;
    if (a.gap === undefined) extra += `gap:${sc.brand.unit * 2}px;`;
    if (a.pad === undefined) extra += `padding:${sc.brand.unit * 2}px;`;
    o.st.unshift(extra.replace(/;$/, ''));
    return open('div', o, ['n-board']) + kids(node, sc, o) + '</div>';
  },
  frame(node, sc) {
    const a = node.a; const kind = a.kind || 'desktop';
    if (!S.FRAME_KINDS.includes(kind)) sc.prob('error', node.line, `frame kind="${kind}" must be ${S.FRAME_KINDS.join(' | ')}${didYouMean(kind, S.FRAME_KINDS) ? `, did you mean ${didYouMean(kind, S.FRAME_KINDS)}?` : ''}`);
    const o = common(node, sc, { flow: 'col' });
    const K = { desktop: [1440, 900, 0, 16], phone: [390, 844, 11, 56], poster: [600, 848, 0, 4], icon: [512, 512, 0, 114], card: [560, 336, 0, 14], sign: [900, 420, 0, 10] }[S.FRAME_KINDS.includes(kind) ? kind : 'desktop'];
    const [sw, sh, bz, rr0] = K; const bar = a.chrome !== undefined && kind === 'desktop' ? 40 : 0;
    const rr = a.radius !== undefined ? parseFloat(len(a.radius, sc, node.line, 'radius', { radius: true })) || rr0 : rr0;
    const SLOT = /^(grid-area|position|left|right|top|bottom|translate|rotate|z-index|width|height)\b/;
    const slotSt = o.st.filter(s => SLOT.test(s)), scrSt = o.st.filter(s => !SLOT.test(s) && !/^--r\d|^--p\d|^border-radius/.test(s));
    const PAINTA = /^data-(art|glass|ribs|autofg)/; const scrAttrs = o.attrs.filter(x => PAINTA.test(x)), slotAttrs = o.attrs.filter(x => !PAINTA.test(x));
    const PAINTC = new Set(['n-ah', 'n-glass', 'n-flute', 'n-noise', 'n-caps', 'n-inv']);
    const slotCls = o.cls.filter(c => !PAINTC.has(c)), scrCls = o.cls.filter(c => PAINTC.has(c));
    const sr = Math.max(0, rr - bz);
    const padM = scrSt.find(s => s.startsWith('padding:')); const p1 = padM ? padM.slice(8).split(' ')[0] : '0px';
    const url = a.url ? `<span class="n-url">${esc(a.url)}</span>` : '';
    const chrome = bar ? `<div class="n-bar"><i></i><i></i><i></i>${url}</div>` : '';
    const inner = { ...sc, depth: 1, box: { d: 1, padPx: p1 }, frame: true, parentNode: node };
    const content = node.children.map(c => emit(c, inner)).join('');
    const devW = sw + bz * 2, devH = sh + bz * 2 + bar;
    o.box = { d: 1 };
    return `<div class="${[...slotCls, 'n-frame', 'k-' + kind].join(' ')}" style="${esc(slotSt.join(';'))}" ${slotAttrs.join(' ')} data-dw="${devW}" data-dh="${devH}">` +
      `<div class="n-dev" style="width:${devW}px;height:${devH}px;--r1:${rr}px;--bz:${bz}px">${chrome}` +
      `<div class="${[...scrCls, 'n-screen'].join(' ')}" style="${esc([`--r1:${sr}px`, `--p1:${p1}`, `border-radius:${sr}px`, ...scrSt].join(';'))}" ${scrAttrs.join(' ')} data-sw="${sw}" data-sh="${sh}">${content}</div></div></div>`;
  },
  scatter(node, sc) { const o = common(node, sc, {}); return open('div', o, ['n-sc']) + kids(node, sc, o) + '</div>'; },
  w(node, sc) {
    if (sc.parentNode?.name !== 'scatter') sc.prob('warn', node.line, '<w> is meant to sit inside <scatter>');
    const o = common(node, sc, {}); if (node.a.at === undefined && sc.parentNode?.name === 'scatter') sc.prob('error', node.line, '<w> needs at="x y" (percent of the scatter box)');
    return open('span', o, ['n-w']) + kids(node, sc, o) + '</span>';
  },
  pic(node, sc) {
    const a = node.a; if (a.art === undefined && a.src === undefined) sc.prob('error', node.line, '<pic> needs art="name" or src="file"');
    const o = common(node, sc, { box: true, fixedRadius: '9999px' });
    return open('span', o, ['n-pic']) + '</span>';
  },
  nav(node, sc) { const o = common(node, sc, { flow: 'row' }); const pill = node.a.pill !== undefined; return open('nav', o, ['n-nav', pill ? 'n-pillnav' : '']) + kids(node, sc, o) + '</nav>'; },
  logo(node, sc) {
    const o = common(node, sc, {}); const show = node.a.show || 'full';
    if (!S.LOGO_SHOW.includes(show)) sc.prob('error', node.line, `logo show="${show}" must be ${S.LOGO_SHOW.join(' | ')}${didYouMean(show, S.LOGO_SHOW) ? `, did you mean ${didYouMean(show, S.LOGO_SHOW)}?` : ''}`);
    if (node.children.length) return open('span', o, ['n-logo']) + kids(node, sc, o) + '</span>';
    const m = sc.ctx.mark;
    if (!m && show !== 'word') sc.prob('error', node.line, '<logo> needs a brand mark: add <mark><svg viewBox="0 0 64 64">...</svg></mark> inside <nori>, or put text/svg inside <logo>');
    return logoShow(show, o, sc, esc, open);
  },
  button(node, sc) {
    const a = node.a; const kind = a.kind || 'solid';
    if (!S.BUTTON_KINDS.includes(kind)) sc.prob('error', node.line, `button kind="${kind}" must be ${S.BUTTON_KINDS.join(' | ')}${didYouMean(kind, S.BUTTON_KINDS) ? `, did you mean ${didYouMean(kind, S.BUTTON_KINDS)}?` : ''}`);
    const o = common(node, sc, {});
    if (kind === 'accent' && !node.a.fg) o.st.push(`color:var(--${contrast(sc.brand.accent, sc.brand.ink) >= contrast(sc.brand.accent, sc.brand.paper) ? 'ink' : 'paper'})`);
    if (kind === 'glass') { o.cls.push('n-glass', 'n-noise'); sc.ctx.usesGlass = true; }
    const ic = a.icon ? `<span class="bi">${svgi(a.icon, sc, node.line)}</span>` : '';
    const en = a.end ? `<span class="be">${svgi(a.end, sc, node.line)}</span>` : '';
    return open('button', o, ['n-btn', 'k-' + kind, a.end ? 'has-end' : '', a.icon ? 'has-icon' : ''], ' type="button"') + ic + `<span class="bt">${kids(node, sc, o)}</span>` + en + '</button>';
  },
  icon(node, sc) { const o = common(node, sc, {}); if (!node.a.name) sc.prob('error', node.line, '<icon> needs name="set:name" (e.g. lucide:inbox, ph:tray, simple-icons:github)'); return open('span', o, ['n-icon']) + svgi(node.a.name, sc, node.line) + '</span>'; },
  avatar(node, sc) {
    const o = common(node, sc, { box: true, fixedRadius: '9999px' }); const nm = node.a.name || '';
    const ini = nm.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
    for (const ch of ini) sc.ctx.chars.add(ch);
    if (!o.bg && node.a.art === undefined && node.a.src === undefined) { let hsh = 0; for (const c of nm) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0; const c = mix(sc.brand.a2, sc.brand.ink, 0.15 + (hsh % 7) / 20); o.st.push(`background-color:${toHex(c)}`, `--fg:${contrast(c, sc.brand.paper) > contrast(c, sc.brand.ink) ? 'var(--paper)' : 'var(--ink)'}`); }
    return open('span', o, ['n-av']) + `<b>${esc(ini)}</b></span>`;
  },
  field(node, sc) {
    const a = node.a; const o = common(node, sc, { box: true, flow: 'row' });
    for (const ch of (a.label || '') + (a.value || '') + (a.placeholder || '')) sc.ctx.chars.add(ch);
    return open('div', o, ['n-field']) + (a.icon ? `<span class="fi">${svgi(a.icon, sc, node.line)}</span>` : '') +
      `<span class="ft">${a.label ? `<small>${esc(a.label)}</small>` : ''}<span class="${a.value ? 'fv' : 'fp'}">${esc(a.value || a.placeholder || '')}</span></span></div>`;
  },
  item(node, sc) {
    const a = node.a; const o = common(node, sc, { box: true, flow: 'row' });
    for (const ch of (a.title || '') + (a.sub || '') + (a.meta || '')) sc.ctx.chars.add(ch);
    return open('div', o, ['n-item', a.active !== undefined ? 'on' : '']) + (a.icon ? `<span class="ii">${svgi(a.icon, sc, node.line)}</span>` : '') +
      `<span class="it"><b>${esc(a.title || '')}</b>${a.sub ? `<small>${esc(a.sub)}</small>` : ''}</span>${a.meta ? `<span class="im">${esc(a.meta)}</span>` : ''}</div>`;
  },
  rail(node, sc) { const o = common(node, sc, { flow: 'col' }); return open('aside', o, ['n-rail']) + kids(node, sc, o) + '</aside>'; },
  sidebar(node, sc) { const o = common(node, sc, { flow: 'col' }); return open('aside', o, ['n-sidebar']) + kids(node, sc, o) + '</aside>'; },
  tabs(node, sc) { const o = common(node, sc, { flow: 'row' }); return open('div', o, ['n-tabs']) + kids(node, sc, o) + '</div>'; },
  tab(node, sc) { const o = common(node, sc, {}); return open('span', o, ['n-tab', node.a.active !== undefined ? 'on' : '']) + kids(node, sc, o) + '</span>'; },
  metric(node, sc) {
    const a = node.a; const o = common(node, sc, { flow: 'col' }); for (const ch of (a.label || '') + (a.value || '') + (a.delta || '')) sc.ctx.chars.add(ch);
    return open('div', o, ['n-metric']) + `${a.label ? `<small>${esc(a.label)}</small>` : ''}<b class="mv">${esc(a.value || '')}</b>${a.delta ? `<span class="md${/^\s*-/.test(a.delta) ? ' neg' : ''}">${esc(a.delta)}</span>` : ''}</div>`;
  },
  chart(node, sc) {
    const a = node.a; const o = common(node, sc, {}); const kind = a.kind || 'line';
    if (!['line', 'area', 'bars'].includes(kind)) sc.prob('error', node.line, `chart kind="${kind}" must be line | area | bars`);
    const d = (a.data || '').trim().split(/[\s,]+/).map(Number);
    if (!a.data || d.length < 2 || d.some(isNaN)) { sc.prob('error', node.line, 'chart needs data="3 5 4 8 6" (two or more numbers)'); return open('div', o, ['n-chart']) + '</div>'; }
    const W = 400, H = 120, p = 6, mn = Math.min(...d), mx = Math.max(...d), r = mx - mn || 1;
    const X = i => p + i * (W - 2 * p) / (d.length - 1), Y = v => H - p - (v - mn) / r * (H - 2 * p - 6) - 3;
    let body = '', dot = '';
    if (kind === 'bars') { const bw = (W - 2 * p) / d.length; body = d.map((v, i) => { const h = Math.max(2, (v - mn) / r * (H - 2 * p - 6) + 6); return `<rect x="${(p + i * bw + bw * 0.18).toFixed(1)}" y="${(H - p - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(10, bw * 0.3).toFixed(1)}" class="${i === d.length - 1 ? 'hi' : ''}"/>`; }).join(''); }
    else {
      const pts = d.map((v, i) => [X(i), Y(v)]); let dd = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; dd += `C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
      body = (kind === 'area' ? `<path d="${dd}L${X(d.length - 1).toFixed(1)} ${H}L${X(0).toFixed(1)} ${H}Z" class="ar"/>` : '') + `<path d="${dd}" class="ln"/>`;
      const last = pts[pts.length - 1]; dot = `<i style="left:${(last[0] / W * 100).toFixed(2)}%;top:${(last[1] / H * 100).toFixed(2)}%"></i>`;
    }
    return open('div', o, ['n-chart', 'c-' + kind]) + `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${body}</svg>${dot}</div>`;
  },
  statusbar(node, sc) {
    const o = common(node, sc, { flow: 'row' }); const t = node.a.time || '9:41'; for (const ch of t) sc.ctx.chars.add(ch);
    return open('div', o, ['n-status']) + `<b>${esc(t)}</b><span class="sb"><svg viewBox="0 0 18 12"><path d="M1 10h2v1H1zM5 7h2v4H5zM9 4h2v7H9zM13 1h2v10h-2z" fill="currentColor"/></svg><svg viewBox="0 0 16 12"><path d="M8 11.2 5.6 8.6a3.4 3.4 0 0 1 4.8 0zM3.8 6.7a6 6 0 0 1 8.4 0l-1.1 1.1a4.4 4.4 0 0 0-6.2 0zM1.5 4.4a9.2 9.2 0 0 1 13 0l-1.1 1.1a7.7 7.7 0 0 0-10.8 0z" fill="currentColor"/></svg><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/><path d="M24 4v4c.8-.3 1.5-1 1.5-2S24.800 4.300 24 4z" fill="currentColor" opacity=".5"/></svg></span></div>`;
  },
  swatches(node, sc) {
    const o = common(node, sc, { flow: 'col' }); const b = sc.brand;
    const names = [['ink', b.ink], ['paper', b.paper], ['accent', b.accent], ...(sc.ctx.root.a.a2 || b.raw.a2 ? [['a2', b.a2]] : []), ...(sc.ctx.root.a.a3 || b.raw.a3 ? [['a3', b.a3]] : [])];
    return open('div', o, ['n-sw']) + names.map(([n, c]) => `<div class="sw" style="background:var(--${n});color:var(--${contrast(c, b.paper) >= contrast(c, b.ink) ? 'paper' : 'ink'})"><b>${n}</b><span>${toHex(c).toUpperCase()}</span></div>`).join('') + '</div>';
  },
  specimen(node, sc) {
    const o = common(node, sc, { flow: 'col' }); const b = sc.brand; for (const ch of 'AaBbCc 0123456789 Regular Medium Bold') sc.ctx.chars.add(ch); for (const f of [b.display, b.text, b.mono]) for (const ch of f) sc.ctx.chars.add(ch);
    return open('div', o, ['n-sp']) + `<div class="aa">Aa</div><div class="sl"><span style="font-family:var(--fd)">${esc(b.display)}</span><small>Display</small></div>` +
      (b.text !== b.display ? `<div class="sl"><span style="font-family:var(--ft)">${esc(b.text)}</span><small>Text</small></div>` : '') +
      (sc.ctx.root.a.mono ? `<div class="sl"><span style="font-family:var(--fm)">${esc(b.mono)}</span><small>Mono</small></div>` : '') +
      `<div class="sl wr"><span style="font-weight:400">Regular</span><span style="font-weight:500">Medium</span><span style="font-weight:600">Semibold</span></div></div>`;
  },
};
export { COMP, ICON_TOKEN, IMG_TOKEN, esc };

// brand -> CSS custom properties for a canvas
export function brandVars(b) {
  const h = c => toHex(c);
  return `--ink:${h(b.ink)};--paper:${h(b.paper)};--accent:${h(b.accent)};--a2:${h(b.a2)};--a3:${h(b.a3)};--r:${b.radius}px;--u:${b.unit}px;--fd:${fallbackStack(b.display, 'display')};--ft:${fallbackStack(b.text, 'text')};--fm:${fallbackStack(b.mono, 'mono')}`;
}
