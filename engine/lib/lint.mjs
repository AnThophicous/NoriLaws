// Slop lint. Static rules read the parsed tree and the brand; rendered rules read the measurements.
import { walk, textOf } from './parse.mjs';
import { lch, parseColor, toHex } from './color.mjs';

const label = n => n.a?.id ? '#' + n.a.id : `<${n.tag}> L${n.line}`;
const kids = n => (n.children || []).filter(c => c.type === 'el');
const has = (n, fn) => { let f = false; walk(n, x => { if (x.type === 'el' && fn(x)) { f = true; return false; } }); return f; };
const count = (n, fn) => { let c = 0; walk(n, x => { if (x.type === 'el' && fn(x)) c++; }); return c; };
const isBtn = n => n.name === 'button' || (n.name === 'a' && /btn|button/.test(n.a.class || ''));
const isHead = n => /^h[1-3]$/.test(n.name);
const hasText = n => textOf(n).trim().length > 0;
const hueOf = hex => { const c = parseColor(hex); if (!c) return null; const l = lch(c); return { h: l.h, C: l.C, L: l.L }; };
const isPurple = ({ h, C }) => C > 0.07 && h >= 272 && h <= 335;
const ARROW = /[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2BFF\u2794\u2798-\u27AF\u27B1-\u27BE\u25B6\u25B8\u25BA\u25C0\u25C2\u25C4]/;
const EMOJI = /[\u{1f300}-\u{1faff}\u{2600}-\u{26ff}\u2705\u274C\u2728\u2B50\u2733\u2734\u2747\u2757\u2764]/u;
const SPARK = /[\u2726\u2727\u2728\u2605\u2606\u2736\u2737\u273A\u273B\u273C\u273D\u2747\u2748\u2749]/;

export function lintStatic(ctx) {
  const out = []; const add = (n, msg) => out.push({ line: n.line, id: label(n), msg });
  const root = ctx.root; if (!root) return out;
  const b = ctx.brand;
  const srcText = ctx.source || '';
  // pure black on pure white
  const ink = toHex(b.ink), paper = toHex(b.paper);
  if (ink === '#000000' && paper === '#ffffff') add(root, 'pure #000 text on #fff: soften ink (e.g. #141414) and warm or cool the paper');
  walk(root, n => {
    if (n.type !== 'el') return;
    const a = n.a;
    if (a.fg && a.bg) { const f = parseColor(a.fg), g = parseColor(a.bg); if (f && g && toHex(f) === '#000000' && toHex(g) === '#ffffff') add(n, 'pure #000 text on #fff: use ink/paper tokens'); }
    // glyph slop
    if (n.name !== 'style' && n.name !== 'script' && n.name !== 'svg') for (const c of n.children) if (c.type === 'text' && !c.raw) {
      const dec = decodeEntities(c.value);
      if (ARROW.test(dec)) add(n, 'arrow glyph in text: delete it, or use a round icon button end (end="plus")');
      else if (SPARK.test(dec)) add(n, 'sparkle glyph in text: delete it');
      else if (EMOJI.test(dec)) add(n, 'emoji in text: use an <icon> or nothing');
    }
    if (n.name === 'icon' || n.name === 'button') for (const k of ['name', 'icon', 'end']) { const v = a[k]; if (!v) continue;
      if (/arrow|sparkle|wand|magic|chevron/.test(v.replace(/^.*:/, '')) && (k === 'end' || /arrow|sparkle|wand|magic/.test(v))) add(n, `${k}="${v}" is an arrow/sparkle icon: pick a plain one (plus, play, mail, phone, calendar, check)`); }
    // gradient text
    if (/background-clip\s*:\s*text/i.test(a.style || '')) add(n, 'gradient-filled text: use one solid colour, or the two-tone <b> trick');
    if (n.name === 'style') { const css = n.children.map(c => c.value).join(''); if (/background-clip\s*:\s*text/i.test(css)) add(n, 'gradient-filled text in <style>: use a solid colour'); }
  });
  // purple surface (static: brand-derived palettes and explicit gradients)
  const hu = ['accent', 'ink'].map(k => hueOf(toHex(b[k])));
  const arts = ctx.lintNodes.filter(x => x.o.art);
  for (const { node, o } of arts) {
    const t = o.art.t.map(hueOf); const pur = t.filter(x => x && isPurple(x)).length;
    const big = ['page', 'board', 'panel', 'frame', 'art'].includes(node.name) && !(node.a.w && parseFloat(node.a.w) <= 480 && !/%/.test(node.a.w));
    if (pur >= 2 && big) add(node, `purple/indigo gradient as a surface (${o.art.n}): shift the palette toward a distinct hue (warm, green, or a neutral with one accent)`);
  }
  walk(root, n => { if (n.type !== 'el' || !n.a.bg) return; const m = /gradient\(([^)]*)\)/.exec(n.a.bg); if (!m) return; const cols = m[1].match(/#[0-9a-f]{3,8}/gi) || []; if (cols.filter(c => { const h = hueOf(c); return h && isPurple(h); }).length >= 2) add(n, 'purple/indigo gradient as a surface: pick another hue'); });
  // cream + serif + split hero
  const cream = (() => { const l = lch(b.paper); return l.L > .88 && l.h >= 60 && l.h <= 105 && l.C >= .012 && l.C <= .06; })();
  const serif = /serif|playfair|fraunces|newsreader|cormorant|garamond|caslon|lora|bodoni|gloock|merriweather|crimson|libre baskerville|spectral|dm serif|instrument serif|noto serif|source serif|abril|prata|cardo|vollkorn/i.test(b.display) && !/sans/i.test(b.display);
  const splits = [];
  walk(root, n => { if (n.type !== 'el') return; if (!(n.name === 'row' || /display\s*:\s*flex|grid/.test(n.a.style || ''))) return;
    const k = kids(n); if (k.length < 2 || k.length > 3) return;
    const first = k[0], last = k[k.length - 1];
    const textFirst = has(first, isHead) && !has(first, x => x.a.art || x.a.src || x.name === 'pic');
    const visLast = (last.a.art || last.a.src || last.name === 'frame' || last.name === 'panel' && (last.a.bg || last.a.art) || last.name === 'pic' || last.name === 'img') && !has(last, isHead);
    if (textFirst && visLast) splits.push(n); });
  for (const n of splits) {
    if (cream && serif) add(n, 'cream paper + serif display + split text/image hero is the default AI look: overlap the type on the art or change the layout');
    else add(n, 'text-left / visual-right split hero: put the headline over the art, or set it big and let the art bleed off an edge');
  }
  // eyebrows above headings
  let eyebrows = 0, heads = 0;
  walk(root, n => { if (n.type !== 'el' || !isHead(n)) return; heads++; const p = n.parent; if (!p) return; const sibs = kids(p); const i = sibs.indexOf(n); const prev = sibs[i - 1];
    if (prev && hasText(prev) && !isHead(prev) && (prev.a.caps !== undefined || /uppercase/.test(prev.a.style || '') || /^[A-Z0-9 ·&\-\/]{3,28}$/.test(textOf(prev).trim()) && textOf(prev).trim().length > 3) && textOf(prev).trim().length < 36) eyebrows++; });
  if (eyebrows >= 2 || (eyebrows >= 1 && heads <= 2 && eyebrows === heads)) add(root, `tracked all-caps eyebrow above ${eyebrows} heading(s): drop them, let the headline carry the section`);
  // badge pill with dot above headline
  walk(root, n => { if (n.type !== 'el' || n.name !== 'h1') return; const p = n.parent; const sibs = kids(p); const prev = sibs[sibs.indexOf(n) - 1]; if (!prev) return;
    const pill = prev.a.radius === 'full' || prev.a.radius === 'pill' || /badge|pill|chip/.test(prev.a.class || '') || /border-radius\s*:\s*(9999|999)/.test(prev.a.style || '');
    const dot = has(prev, x => x !== prev && ((x.a.radius === 'full' && +(x.a.w || 99) <= 14) || /\u25CF|•|\u25CF/.test(textOf(x)) || /border-radius\s*:\s*50%/.test(x.a.style || ''))) || /[\u25CF•\u25CF]/.test(textOf(prev));
    if (pill && dot && hasText(prev)) add(prev, 'badge pill with a dot above the headline: remove it'); });
  // three stats under two buttons
  walk(root, n => { if (n.type !== 'el') return; const k = kids(n);
    for (let i = 0; i < k.length - 1; i++) { if (count(k[i], isBtn) >= 2 && (count(k[i + 1], x => x.name === 'metric') >= 3 || kids(k[i + 1]).length >= 3 && kids(k[i + 1]).every(x => /^(metric|col|panel|div)$/.test(x.name) && /\d/.test(textOf(x) + (x.a.value || ''))))) add(k[i + 1], 'a row of three stats under two buttons: keep one proof point, make it specific'); } });
  // 3+ identical cards
  walk(root, n => { if (n.type !== 'el') return; const k = kids(n).filter(x => /^(panel|col|div|section|article)$/.test(x.name) && !x.a.area && !x.a.at);
    const sig = x => x.name + '|' + Object.keys(x.a).filter(q => !['id', 'class', 'area', 'at'].includes(q)).sort().join(',') + '|' + kids(x).map(y => y.name).join('>');
    const groups = {}; for (const x of k) (groups[sig(x)] = groups[sig(x)] || []).push(x);
    for (const g of Object.values(groups)) if (g.length >= 3 && kids(g[0]).length >= 2) add(g[0], `${g.length} identical cards in a row: vary size, span or content; make one the hero`); });
  // pastel icon squares in KPI tiles
  walk(root, n => { if (n.type !== 'el') return; const k = kids(n); const tiles = k.filter(x => has(x, y => y.name === 'metric' || /^\$?[\d.,]+[kmb%]?$/i.test(textOf(y).trim())) && has(x, y => y.name === 'icon' && (y.a.bg || /bg=/.test(y.a.style || ''))));
    if (tiles.length >= 3) add(tiles[0], 'KPI tiles with tinted icon squares: drop the icons or the tint, show one number large'); });
  // same radius on nested boxes
  for (const { node } of ctx.lintNodes) { if (node.a.radius === undefined) continue; let p = node.parent; while (p && p.name !== 'nori' && p.a.radius === undefined && !['panel', 'frame', 'art', 'field', 'item', 'avatar', 'pic'].includes(p.name)) p = p.parent;
    if (p && p.a && p.a.radius === node.a.radius && !['full', 'pill', 'none', '0'].includes(node.a.radius) && !['pic', 'avatar'].includes(node.name)) add(node, `radius="${node.a.radius}" equals its parent's: nested corners must be smaller (omit radius for concentric)`); }
  // fonts
  const fams = new Set([b.display, b.text].filter(Boolean)); walk(root, n => { if (n.type === 'el' && n.a.style) for (const m of n.a.style.matchAll(/font-family\s*:\s*([^;,]+)/gi)) { const f = m[1].replace(/["']/g, '').trim(); if (!/^(var\(|inherit|sans-serif|serif|system-ui|monospace|ui-)/.test(f) && !/mono|code/i.test(f)) fams.add(f); } });
  if (fams.size > 2) add(root, `${fams.size} font families (${[...fams].join(', ')}): keep two, plus mono as an aside`);
  return out;
}
function decodeEntities(s) { return s.replace(/&(#x[0-9a-f]+|#\d+|rarr|larr|uarr|darr|harr|nearr|check|bull);/gi, (m, e) => { if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)); return { rarr: '\u2192', larr: '\u2190', uarr: '\u2191', darr: '\u2193', harr: '\u2194', nearr: '\u2197', check: '\u2713', bull: '•' }[e.toLowerCase()]; }); }

export function lintRendered(ctx, M, canvasSize) {
  const out = []; if (!M) return out;
  const [cw, ch] = canvasSize;
  // everything centred
  const t = M.texts.filter(x => x.text.length > 2 && !x.rects.every(r => r[2] < 20));
  if (t.length >= 4) { const mid = cw / 2; const c = t.filter(x => { const r = x.rects[0]; return Math.abs(r[0] + r[2] / 2 - mid) < cw * .06; }); if (c.length / t.length >= .85) out.push({ id: '(page)', msg: `everything is centred (${c.length}/${t.length} text blocks): anchor most of the type to a left or right edge` }); }
  // purple dominant surface by measured area
  for (const a of M.arts || []) { if (a.area / (cw * ch) < .3) continue; const hs = a.t.map(h => { const c = parseColor(h); return c && lch(c); }).filter(Boolean); if (hs.filter(x => isPurple(x)).length >= 2) out.push({ id: a.sel, msg: 'purple/indigo gradient covers most of the canvas: pick another hue' }); }
  return out;
}
