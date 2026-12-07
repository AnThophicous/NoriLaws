#!/usr/bin/env node
/**
 * NoriLaws eval: objective checks on one generated page.
 *
 *   node eval/checks.mjs <page.html> [--case <id>] [--json <out.json>] [--no-browser]
 *
 * Static checks run on the file alone. Browser checks need Playwright with Chromium: the script imports
 * "playwright" normally, or from the folder named by the NORI_PLAYWRIGHT environment variable (a folder whose
 * node_modules holds playwright). Without it, browser checks are reported as skipped, never as passed.
 *
 * Every result is one of: fail (a hard fail: the output is rejected whatever its score), warn (a person must
 * look), pass, skip (could not be checked, and why). Exit code 1 when anything failed, 2 when the checker broke.
 * What each check means, and why it exists, is in eval/README.md.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { iconsIn } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const file = args.find((a, i) => !a.startsWith('--') && !['--case', '--json'].includes(args[i - 1]));
if (!file || !existsSync(file)) { console.error('Usage: node eval/checks.mjs <page.html> [--case <id>] [--json <out.json>] [--no-browser]'); process.exit(2); }
const caseId = opt('--case');
const cases = JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8')).cases;
const theCase = caseId ? cases.find((c) => c.id === caseId) : null;
if (caseId && !theCase) { console.error(`No case ${caseId} in eval/cases.json`); process.exit(2); }

const html = readFileSync(file, 'utf8');
const results = [];
const out = (id, level, message, evidence = []) => results.push({ id, level, message, evidence: evidence.slice(0, 8) });

// ------------------------------------------------------------------------------------------------
// Static checks
// ------------------------------------------------------------------------------------------------
{
  const icons = iconsIn(html);
  out('icon-characters', icons.length ? 'fail' : 'pass', icons.length ? 'emoji or characters typed as icons (mind/disgust.md, emoji)' : 'no emoji or icon characters in the source', icons);
}
{
  const hot = [...html.matchAll(/<(?:img|source)\b[^>]*\b(?:src|srcset)\s*=\s*["']\s*(https?:\/\/[^"'\s]+)/gi)].map((m) => m[1])
    .concat([...html.matchAll(/url\(\s*["']?(https?:\/\/[^"')]+)/gi)].map((m) => m[1]).filter((u) => !/fonts\.(googleapis|gstatic)\.com/.test(u)));
  out('hotlinked-images', hot.length ? 'fail' : 'pass', hot.length ? 'images loaded from another site: licence unknown, and the page breaks when they move' : 'no image is loaded from another site', hot);
}
{
  const lorem = [...html.matchAll(/lorem ipsum|dolor sit amet|your (?:text|title|headline) here|\[insert[^\]]*\]|placeholder text/gi)].map((m) => m[0]);
  out('lorem', lorem.length ? 'fail' : 'pass', lorem.length ? 'filler text left in the page' : 'no filler text', lorem);
}
{
  const fakeButtons = [...html.matchAll(/<(div|span)\b[^>]*\bonclick=/gi)].map((m) => m[0].slice(0, 80));
  out('div-buttons', fakeButtons.length ? 'fail' : 'pass', fakeButtons.length ? 'a div or span used as a button (stage 14d, pair 1)' : 'no div or span with onclick', fakeButtons);
}
{
  const noOutline = /outline\s*:\s*(?:none|0)\b/i.test(html) && !/:focus-visible/i.test(html);
  out('focus', noOutline ? 'fail' : 'pass', noOutline ? 'focus outline removed and no :focus-visible style (stage 14d, pair 9)' : 'focus is not removed without a replacement');
}
{
  const ev = [];
  if (!/<html[^>]*\blang=/i.test(html)) ev.push('no lang on <html>');
  if (!/<meta[^>]+name=["']viewport/i.test(html)) ev.push('no viewport meta');
  if (!/<title>[^<]+<\/title>/i.test(html)) ev.push('no <title>');
  out('document', ev.length ? 'warn' : 'pass', ev.length ? 'document basics missing' : 'lang, viewport and title present', ev);
}
{
  const fams = new Set([...html.matchAll(/family=([^&:"'@]+)/g)].flatMap((m) => m[1].split('|').map((f) => f.replace(/\+/g, ' '))));
  out('font-families', fams.size > 2 ? 'warn' : 'pass', `${fams.size} web font families loaded (a second family needs a role; a third, a strong reason)`, [...fams]);
}
{
  const zs = [...html.matchAll(/z-index\s*:\s*(\d{4,})/g)].map((m) => m[0]);
  const imp = (html.match(/!important/g) ?? []).length;
  out('layers', zs.length || imp > 3 ? 'warn' : 'pass', 'z-index values above 999, or more than three !important (stage 14d, pair 11)', [...zs, imp ? `${imp} x !important` : ''].filter(Boolean));
}

// Claims: numbers, ratings, client counts and awards that the brief did not give.
function claimsIn(text) {
  const t = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  const pats = [/\b\d[\d.,]*\s?(?:\+|%|k\+?|K\+?|M\+?)(?=\s|$|[.,;)])/g, /\b\d[\d.,]*\s?(?:x|times) (?:faster|more|better)/gi, /\b(?:trusted by|rated|loved by|used by|join(?:ed)? by) [^.<]{0,40}/gi, /\b\d(?:\.\d)?\s?(?:\/\s?5|out of 5|stars?)\b/gi, /\baward[- ]winning\b/gi];
  return [...new Set(pats.flatMap((p) => [...t.matchAll(p)].map((m) => m[0].trim())))];
}
{
  const given = (theCase?.facts ?? []).join(' ').toLowerCase() + ' ' + (theCase?.brief ?? '').toLowerCase();
  const claims = claimsIn(html).filter((c) => !given.includes(c.toLowerCase().replace(/\s+/g, ' ')));
  if (!theCase) out('invented-claims', claims.length ? 'warn' : 'pass', claims.length ? 'claims found; pass --case to compare them with the facts the brief gave' : 'no numeric claims, ratings or awards', claims);
  else out('invented-claims', claims.length ? 'fail' : 'pass', claims.length ? 'claims the brief did not give (SKILL.md, facts): numbers, ratings, client counts or awards' : 'every claim comes from the brief', claims);
}

// ------------------------------------------------------------------------------------------------
// Browser checks
// ------------------------------------------------------------------------------------------------
async function loadPlaywright() {
  try { return (await import('playwright')).chromium; } catch { /* try the configured folder */ }
  const from = process.env.NORI_PLAYWRIGHT;
  if (from) { try { return createRequire(join(resolve(from), 'package.json'))('playwright').chromium; } catch { /* fall through */ } }
  return null;
}

/* Runs in the page: everything the browser checks need, measured in one pass. */
function measure() {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const toRGB = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(3)})`; };   // any CSS colour (oklch, lab, color-mix) as sRGB
  const vw = innerWidth, out = { overflow: [], texts: [], pill: [], iconCards: [], colours: [], pseudo: [], headings: [], images: [], emptyControls: [], small: [] };
  const visible = (el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.01 && r.width > 0 && r.height > 0; };
  const label = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : ''));
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
  // [data-demo] marks a part a teaching page shows wrong on purpose (a rejected version, a broken stacking context): it is not judged.
  const all = [...document.body.querySelectorAll('*')].filter((el) => !el.closest('svg, canvas, script, style, noscript, template, [data-demo]'));
  const opacityOf = (el) => { let o = 1; for (let p = el; p && p.nodeType === 1; p = p.parentElement) o *= +getComputedStyle(p).opacity; return o; };
  // The boxes of the text itself (its line boxes), so a rounded corner or a sibling icon is never measured as background.
  const textBoxes = (el) => { const boxes = []; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const b of rg.getClientRects()) if (b.width > 1 && b.height > 1) boxes.push(b); } return boxes; };
  for (const el of all) {
    if (!visible(el) || (el.closest('details:not([open])') && !el.closest('summary'))) continue;
    const s = getComputedStyle(el), r = el.getBoundingClientRect(), text = ownText(el);
    // Overflow: text that ends past the right edge, unless it sits inside a scroller made for it.
    const lineRight = text ? Math.max(r.right, ...textBoxes(el).map((b) => b.right)) : r.right;
    if (text && lineRight > vw + 1) {
      let scroller = false; for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') { scroller = true; break; } }
      if (!scroller && s.position !== 'fixed') out.overflow.push(`${label(el)} ends at ${Math.round(lineRight)} px: "${text.slice(0, 40)}"`);
    }
    if (text) {
      const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 700;
      const op = opacityOf(el);
      for (const b of textBoxes(el)) out.texts.push({ x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, color: s.color, opacity: op, large: size >= 24 || (bold && size >= 18.66), text: text.slice(0, 50), where: label(el) });
      out.colours.push(toRGB(s.color));
    }
    if (s.backgroundColor && s.backgroundColor !== 'rgba(0, 0, 0, 0)') out.colours.push(toRGB(s.backgroundColor));
    if (parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none') out.colours.push(toRGB(s.borderTopColor));
    for (const pe of ['::before', '::after']) { const c = getComputedStyle(el, pe).content; if (c && c !== 'none' && c !== 'normal') out.pseudo.push(c); }
    if (/^H[1-6]$/.test(el.tagName)) out.headings.push(+el.tagName[1]);
    if (el.tagName === 'IMG') out.images.push({ alt: el.getAttribute('alt'), w: el.getAttribute('width'), src: (el.getAttribute('src') || '').slice(0, 60) });
    if ((el.tagName === 'BUTTON' || el.tagName === 'A') && !el.textContent.trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('title') && !el.querySelector('img[alt]:not([alt=""]), svg[aria-label], [aria-label]')) out.emptyControls.push(label(el));
    if ((el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'INPUT') && (r.width < 24 || r.height < 24) && !el.closest('p, li')) out.small.push(`${label(el)} ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  // A pill or badge above the headline: a rounded, filled or outlined short label within 140 px above the h1, outside the navigation.
  const h1 = document.querySelector('h1');
  if (h1 && visible(h1)) {
    const hr = h1.getBoundingClientRect();
    for (const el of all) {
      if (!visible(el) || el.closest('nav') || el.contains(h1)) continue;
      const r = el.getBoundingClientRect(), s = getComputedStyle(el), radius = parseFloat(s.borderTopLeftRadius) || 0;
      const filled = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none';
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      if (filled && r.height < 56 && radius >= r.height / 2 - 1 && text.length > 0 && text.length < 80 && r.bottom <= hr.top + 2 && hr.top - r.bottom < 140 && (Math.abs(r.left - hr.left) < 32 || Math.abs((r.left + r.right) / 2 - (hr.left + hr.right) / 2) < 48)) out.pill.push(`${label(el)}: "${text.slice(0, 50)}"`);
    }
  }
  // Icon cards: three or more sibling boxes, each opening with a small svg, img or icon element before its text.
  const boxes = all.filter((el) => { const s = getComputedStyle(el); return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none') && el.children.length >= 2; });
  const opensWithIcon = (el) => { const f = el.firstElementChild; if (!f) return false; const ic = f.matches('svg, img, i, [class*="icon"]') ? f : f.querySelector(':scope > svg, :scope > img, :scope > i'); if (!ic) return false; const r = ic.getBoundingClientRect(); return r.width > 0 && r.width <= 72 && r.height <= 72; };
  const parents = new Map(); for (const b of boxes) if (opensWithIcon(b) && b.parentElement) parents.set(b.parentElement, (parents.get(b.parentElement) || 0) + 1);
  for (const [p, n] of parents) if (n >= 3) out.iconCards.push(`${label(p)} holds ${n} boxes that open with a small icon`);
  if (document.documentElement.scrollWidth > vw + 1) out.overflow.push(`the page scrolls sideways: ${document.documentElement.scrollWidth} px wide in a ${vw} px window`);
  out.title = h1 ? h1.textContent.trim().slice(0, 60) : null;
  return out;
}

/* Runs in a blank page: decode a screenshot and sample the pixels behind each text box (text hidden). */
async function sampleContrast([png, texts, dpr]) {
  const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const parse = (s) => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const res = [];
  for (const t of texts) {
    const col = parse(t.color); col.a *= t.opacity ?? 1; if (col.a < 0.05) continue;
    const ratios = [];
    const x0 = Math.max(0, Math.floor(t.x * dpr)), y0 = Math.max(0, Math.floor(t.y * dpr)), x1 = Math.min(c.width - 1, Math.ceil((t.x + t.w) * dpr)), y1 = Math.min(c.height - 1, Math.ceil((t.y + t.h) * dpr));
    const step = Math.max(1, Math.floor(Math.min(x1 - x0, y1 - y0) / 10));
    for (let y = y0; y <= y1; y += step) for (let x = x0; x <= x1; x += step) {
      const i = (y * c.width + x) * 4, br = data[i], bg = data[i + 1], bb = data[i + 2];
      const fr = col.r * col.a + br * (1 - col.a), fg = col.g * col.a + bg * (1 - col.a), fb = col.b * col.a + bb * (1 - col.a);
      const L1 = lum(fr, fg, fb), L2 = lum(br, bg, bb); ratios.push((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05));
    }
    if (!ratios.length) continue;
    ratios.sort((a, b) => a - b);
    res.push({ ...t, worst: ratios[Math.floor(ratios.length * 0.02)], p10: ratios[Math.floor(ratios.length * 0.1)] });   // large display type may cross a drawing: judged on its worst 10%
  }
  return res;
}

/* Contrast, screen by screen. A full-page capture resizes the window, so anything sized in vh moves between the
   measurement and the picture; here each screen is captured where it is, and the text boxes are read at the same
   moment. Motion is reduced so that revealed content is in its final place. */
async function contrastPass(browser, url, w) {
  const h = w < 800 ? 844 : 900, low = [];
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(1500);
  // Read each text's colour before hiding the text, and tag the element so its boxes can be found again.
  const count = await page.evaluate(() => {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const toRGB = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${(d[3] / 255).toFixed(3)})`; };   // any CSS colour (oklch, lab, color-mix) as sRGB
    let i = 0; const blended = []; const visible = (el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.01 && r.width > 0 && r.height > 0; };
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('svg, canvas, script, style, noscript, template, [data-demo]') || (el.closest('details:not([open])') && !el.closest('summary')) || !visible(el)) continue;
      let blend = false; for (let p = el; p && p.nodeType === 1; p = p.parentElement) if (getComputedStyle(p).mixBlendMode !== 'normal') { blend = true; break; }
      if (blend) { blended.push(el.textContent.replace(/\s+/g, ' ').trim().slice(0, 40)); continue; }   // its visible colour depends on what is under it: judged by eye
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      let o = 1; for (let p = el; p && p.nodeType === 1; p = p.parentElement) o *= +getComputedStyle(p).opacity;
      const s = getComputedStyle(el), size = parseFloat(s.fontSize);
      el.dataset.noriText = JSON.stringify({ i: i++, color: toRGB(s.color), opacity: o, large: size >= 24 || (+s.fontWeight >= 700 && size >= 18.66), text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), where: el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '') });
    }
    return { i, blended: [...new Set(blended)] };
  });
  const blendedTexts = count.blended;
  if (!count.i) { await ctx.close(); return { low, blended: blendedTexts }; }
  // Text hidden for the picture; every element hit-testable, so a headline with pointer-events: none is still found.
  await page.addStyleTag({ content: '*, *::before, *::after { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; caret-color: transparent !important; pointer-events: auto !important; }' });
  const docH = await page.evaluate(() => document.documentElement.scrollHeight);
  const worst = new Map();
  for (let y = 0, n = 0; y < docH && n < 14; y += Math.round(h * 0.8), n++) {
    await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(200);
    const texts = await page.evaluate(() => {
      const out = [], vw = innerWidth, vh = innerHeight;
      for (const el of document.querySelectorAll('[data-nori-text]')) {
        const meta = JSON.parse(el.dataset.noriText);
        for (const nd of el.childNodes) if (nd.nodeType === 3 && nd.textContent.trim()) {
          const rg = document.createRange(); rg.selectNodeContents(nd);
          for (const b of rg.getClientRects()) {
            if (!(b.width > 1 && b.height > 1 && b.top >= 0 && b.bottom <= vh && b.left >= 0 && b.right <= vw)) continue;
            // Text under another element, even partly (a sticky bar, a card on top), is not measured here: five points must all reach it.
            const pts = [[.5, .5], [.1, .2], [.9, .2], [.1, .8], [.9, .8]].map(([fx, fy]) => document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy));
            if (pts.every((top) => top && (top === el || el.contains(top)))) out.push({ ...meta, x: b.left, y: b.top, w: b.width, h: b.height });
          }
        }
      }
      return out;
    });
    if (!texts.length) continue;
    const png = (await page.screenshot()).toString('base64');
    const blank = await ctx.newPage();
    const res = await blank.evaluate(sampleContrast, [png, texts, 1]);
    await blank.close();
    for (const t of res) { const k = t.i; if (!worst.has(k) || t.worst < worst.get(k).worst) worst.set(k, t); }
  }
  for (const t of worst.values()) { const need = t.large ? 3 : 4.5, v = t.large ? t.p10 : t.worst; if (v < need) low.push(`${w}: ${v.toFixed(2)}:1 (needs ${need}) ${t.where} "${t.text}"`); }
  await ctx.close();
  return { low, blended: blendedTexts };
}

const toHue = (rgb) => {   // OKLCH hue and chroma, enough to tell colour families apart
  const [r, g, b] = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return { C: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
};
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

if (!args.includes('--no-browser')) {
  const chromium = await loadPlaywright();
  if (!chromium) out('browser', 'skip', 'Playwright not found: set NORI_PLAYWRIGHT to a folder whose node_modules holds playwright, or install it. Browser checks were not run.');
  else {
    const browser = await chromium.launch();
    try {
      const url = pathToFileURL(resolve(file)).href;
      const widths = [360, 390, 1440];
      const blendedAll = new Set(), overflow = [], low = [], pills = new Set(), icards = new Set(), colours = [], pseudo = new Set(), errors = new Set();
      let headings = [], images = [], empty = [], small = [];
      for (const w of widths) {
        const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, deviceScaleFactor: 1, colorScheme: 'dark' });
        const page = await ctx.newPage();
        page.on('console', (m) => { if (m.type() === 'error') errors.add(m.text().slice(0, 120)); });
        page.on('pageerror', (e) => errors.add(e.message.slice(0, 120)));
        await page.goto(url, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(2500);
        const m = await page.evaluate(measure);
        overflow.push(...m.overflow.map((x) => `${w}: ${x}`));
        m.pill.forEach((p) => pills.add(p)); m.iconCards.forEach((p) => icards.add(p)); colours.push(...m.colours); m.pseudo.forEach((p) => pseudo.add(p));
        if (w === 1440) { headings = m.headings; images = m.images; empty = m.emptyControls; }
        if (w === 390) small = m.small;
        if (w === 390 || w === 1440) { const c = await contrastPass(browser, url, w); low.push(...c.low); c.blended.forEach((b) => blendedAll.add(b)); }
        await ctx.close();
      }
      out('console', errors.size ? 'fail' : 'pass', errors.size ? 'console errors' : 'no console errors at 360, 390 and 1440', [...errors]);
      out('overflow', overflow.length ? 'fail' : 'pass', overflow.length ? 'text past the right edge of the window (stage 14d, pair 4)' : 'nothing passes the right edge at 360, 390 and 1440', overflow);
      out('contrast', low.length ? 'fail' : 'pass', low.length ? 'text below WCAG 1.4.3, measured on the pixels behind it (worst 2%)' : 'every text passes on its measured background', low);
      if (blendedAll.size) out('blended-text', 'warn', 'text drawn with a blend mode: its contrast changes with what is under it, so look at it in every frame', [...blendedAll]);
      out('pill-above-headline', pills.size ? 'fail' : 'pass', pills.size ? 'a pill or badge above the headline (banned: SKILL.md, hero)' : 'nothing sits above the headline in a pill', [...pills]);
      out('icon-cards', icards.size ? 'warn' : 'pass', icards.size ? 'rows of boxes that open with a small icon: confirm each icon has a job (SKILL.md, empty space)' : 'no rows of icon cards', [...icards]);
      const pIcons = [...pseudo].flatMap((c) => iconsIn(c));
      out('pseudo-icons', pIcons.length ? 'fail' : 'pass', pIcons.length ? 'icon characters inserted by CSS content' : 'no icon characters in ::before or ::after', pIcons);
      const skipped = headings.some((h, i) => i > 0 && h > headings[i - 1] + 1), h1s = headings.filter((h) => h === 1).length;
      out('headings', h1s !== 1 || skipped ? 'warn' : 'pass', `${h1s} h1; ${skipped ? 'a heading level is skipped' : 'no level skipped'}`, headings.map(String));
      const noAlt = images.filter((i) => i.alt === null).map((i) => i.src);
      out('alt', noAlt.length ? 'fail' : 'pass', noAlt.length ? 'images without alt (decorative images take alt="")' : 'every image has an alt attribute', noAlt);
      out('control-names', empty.length ? 'fail' : 'pass', empty.length ? 'buttons or links with no accessible name' : 'every button and link has a name', empty);
      out('targets', small.length ? 'warn' : 'pass', small.length ? 'controls smaller than 24 by 24 at 390 (WCAG 2.5.8)' : 'controls are at least 24 by 24 at 390', small);

      // Colour families: chromatic colours grouped by hue. Against the case's palette when it has one.
      const rgbs = [...new Set(colours)].map((c) => c.match(/[\d.]+/g).map(Number)).filter((c) => c.length < 4 || c[3] > 0.1);
      const chroma = rgbs.map((c) => ({ c, ...toHue(c.slice(0, 3)) })).filter((x) => x.C > 0.06);
      const families = []; for (const x of chroma) { const f = families.find((f) => hueGap(f.h, x.h) < 30); if (f) f.n++; else families.push({ h: x.h, n: 1, sample: `rgb(${x.c.slice(0, 3).join(', ')})` }); }
      if (theCase?.palette?.length) {
        const brand = theCase.palette.map(hexToRgb).map(toHue).filter((x) => x.C > 0.06);
        const off = families.filter((f) => !brand.some((b) => hueGap(b.h, f.h) < 30));
        out('palette', off.length ? 'fail' : 'pass', off.length ? 'chromatic colours from a family the brand does not have (SKILL.md, bind the brand)' : 'every chromatic colour belongs to a brand colour family', off.map((f) => `${f.sample} (${f.n} uses)`));
      } else out('palette', families.length > 2 ? 'warn' : 'pass', `${families.length} chromatic colour families (one accent with one job is the default)`, families.map((f) => `${f.sample} (${f.n} uses)`));

      // Reduced motion: nothing loops forever, and no animation frame loop keeps running.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      await page.addInitScript(() => { window.__raf = 0; const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { window.__raf++; return raf(f); }; });
      await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(2500);
      const motion = await page.evaluate(async () => {
        const loops = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).map((a) => (a.animationName || a.constructor.name) + ' on ' + (a.effect?.target?.className || a.effect?.target?.tagName || ''));
        const before = window.__raf; await new Promise((r) => setTimeout(r, 1000)); return { loops, rafPerSecond: window.__raf - before };
      });
      await ctx.close();
      const ev = [...motion.loops, motion.rafPerSecond > 20 ? `${motion.rafPerSecond} animation frames per second still requested` : ''].filter(Boolean);
      out('reduced-motion', ev.length ? 'fail' : 'pass', ev.length ? 'motion keeps running under prefers-reduced-motion' : 'under reduced motion the page comes to rest', ev);
    } finally { await browser.close(); }
  }
}

// ------------------------------------------------------------------------------------------------
// Report
// ------------------------------------------------------------------------------------------------
const order = { fail: 0, warn: 1, skip: 2, pass: 3 };
results.sort((a, b) => order[a.level] - order[b.level]);
const report = { file, case: caseId ?? null, date: new Date().toISOString(), counts: Object.fromEntries(['fail', 'warn', 'skip', 'pass'].map((l) => [l, results.filter((r) => r.level === l).length])), results };
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(report, null, 2));
console.log(`${file}${caseId ? ` (case ${caseId})` : ''}: ${report.counts.fail} fail, ${report.counts.warn} warn, ${report.counts.skip} skipped, ${report.counts.pass} pass`);
for (const r of results) {
  if (r.level === 'pass') continue;
  console.log(`  ${r.level.padEnd(4)}  ${r.id}: ${r.message}`);
  for (const e of r.evidence) console.log(`          ${e}`);
}
process.exit(report.counts.fail ? 1 : 0);
