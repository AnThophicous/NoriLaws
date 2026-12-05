// Drive a headless browser: load the built HTML in capture mode, measure, screenshot, sample contrast behind text.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';
import { Browser } from './browser.mjs';
import { decodePng } from './png.mjs';
import { contrast } from './color.mjs';

const MEASURE = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'measure.js'), 'utf8');
const HIDE = `(() => { const s = document.createElement('style'); s.id = 'nori-hide'; s.textContent = '.n-canvas *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}.n-canvas *::placeholder{color:transparent!important}'; document.head.appendChild(s); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); })()`;
const UNHIDE = `document.getElementById('nori-hide')?.remove()`;

/** Worst-case contrast of each measured text over the pixels actually behind it. */
export function sampleContrast(texts, png, k) {
  const out = []; let skippedRot = 0;
  for (const t of texts) {
    if (t.color[3] < .05) continue;
    if (t.rotated) { skippedRot++; continue; }
    let worst = Infinity, wl = null;
    for (const r of t.rects) {
      const cy = r[1] + r[3] / 2, hh = r[3] * .3; // central band of the line box: where the glyph strokes are, not the leading
      const x0 = Math.max(0, Math.floor(r[0] * k)), y0 = Math.max(0, Math.floor((cy - hh) * k)), x1 = Math.min(png.w, Math.ceil((r[0] + r[2]) * k)), y1 = Math.min(png.h, Math.ceil((cy + hh) * k));
      if (x1 - x0 < 2 || y1 - y0 < 2) continue;
      const step = Math.max(1, Math.round(Math.sqrt((x1 - x0) * (y1 - y0) / 400))); const cs = [];
      for (let y = y0; y < y1; y += step) for (let x = x0; x < x1; x += step) {
        const o = (y * png.w + x) * 4, bg = [png.data[o], png.data[o + 1], png.data[o + 2]];
        let fg = t.color.slice(0, 3);
        if (t.inv) fg = bg.map(v => 255 - v); else if (t.color[3] < 1) fg = fg.map((v, i) => v * t.color[3] + bg[i] * (1 - t.color[3]));
        cs.push(contrast(fg, bg));
      }
      if (!cs.length) continue; cs.sort((a, b) => a - b);
      const c = cs[Math.min(cs.length - 1, Math.floor(cs.length * .06))]; // 6th percentile: worst case without lone speckles
      if (c < worst) { worst = c; wl = r; }
    }
    if (worst < Infinity) out.push({ sel: t.sel, text: t.text, ratio: worst, need: (t.fs >= 24 || (t.fs >= 18.66 && t.fw >= 700)) ? 3 : 4.5, inv: t.inv });
  }
  out.skippedRotated = skippedRot;
  return out;
}

/**
 * @param {string} htmlPath absolute path of the built page
 * @param {{canvas?:[number,number], mode?:'capture'|'sheet', variant?:number, pngWidth?:number, scale?:number, crop?:{id:string,zoom:number}, outPng?:string, measure?:boolean}} o
 */
export async function capture(htmlPath, o) {
  const t0 = performance.now(); const R = { png: null, measure: null, contrast: [], timing: {}, warnings: [] };
  let b;
  try {
    const [cw, ch] = o.canvas; const sheet = o.mode === 'sheet';
    const dsf = o.crop ? o.crop.zoom : (o.pngWidth / cw);
    b = o.browser || await Browser.launch({ width: cw, height: ch }); const own = !o.browser;
    R.timing.launch = Math.round(performance.now() - t0); const t1 = performance.now();
    const p = await b.newPage({ width: sheet ? Math.min(o.sheetW || 1600, 4000) : cw, height: ch, scale: sheet ? 1 : dsf });
    await p.goto(pathToFileURL(htmlPath).href + `?k=${o.variant || 0}` + (sheet ? '#sheet' : `#capture&v=${o.variant || 1}`));
    await p.eval(`window.__NORI.ready.then(() => document.fonts.ready)`);
    const st = await p.eval(`document.documentElement.dataset.ready`);
    R.timing.page = Math.round(performance.now() - t1); const t2 = performance.now();
    if (sheet) {
      const dim = await p.eval(`(() => { const w = document.querySelector('.n-world').getBoundingClientRect(); return [Math.ceil(w.width), Math.ceil(w.height)]; })()`);
      const k = Math.min(1, (o.pngWidth || 1600) / dim[0]);
      await p.setViewport(dim[0], dim[1], k); await p.eval('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
      R.png = await p.shot({ clip: { x: 0, y: 0, width: dim[0], height: dim[1], scale: 1 } }); R.size = [Math.round(dim[0] * k), Math.round(dim[1] * k)];
    } else {
      if (o.measure !== false) R.measure = await p.eval(MEASURE);
      let clip = { x: 0, y: 0, width: cw, height: ch, scale: 1 };
      if (o.crop) {
        const r = await p.eval(`(() => { const e = document.getElementById(${JSON.stringify(o.crop.id)}); if (!e) return null; const c = document.querySelector('.n-v.on .n-canvas').getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left - c.left, r.top - c.top, r.width, r.height]; })()`);
        if (!r) { R.cropError = `no element #${o.crop.id} (give it id="${o.crop.id}")`; }
        else { clip = { x: r[0], y: r[1], width: Math.min(r[2], 1600 / dsf), height: Math.min(r[3], 1600 / dsf), scale: 1 }; }
      }
      R.timing.measure = Math.round(performance.now() - t2); const t3 = performance.now();
      if (!R.cropError && !o.skipFinal) R.png = await p.shot({ clip });
      R.size = [Math.round(clip.width * dsf), Math.round(clip.height * dsf)];
      R.timing.shot = Math.round(performance.now() - t3);
      if (R.measure && !o.crop && o.measure !== false && R.measure.texts.length) {
        const t4 = performance.now();
        await p.eval(HIDE); const hid = await p.shot({ clip });
        R.contrast = sampleContrast(R.measure.texts, decodePng(hid), dsf);
        R.timing.contrast = Math.round(performance.now() - t4);
      }
      if (st === 'err') R.warnings.push('runtime reported an error state');
    }
    R.logs = p.logs; if (o.browser) { try { await b.send('Target.closeTarget', { targetId: p.targetId }); } catch {} }
    if (o.outPng && R.png) { mkdirSync(dirname(o.outPng), { recursive: true }); writeFileSync(o.outPng, R.png); }
  } finally { if (b && (!o.browser)) await b.close(); else if (o.page) {} }
  R.timing.total = Math.round(performance.now() - t0);
  return R;
}
