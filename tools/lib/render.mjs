// SVG to an RGBA image, with the best renderer this machine has. Order: rsvg-convert, resvg, a Chromium-family browser,
// then the built-in renderer (always available, no fonts, no filters). NORI_SVG_RENDERER=builtin|rsvg|resvg|chromium forces one.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { renderSvg as builtin } from './svg.mjs';
import { decodePng } from './png.mjs';

const which = (name) => {
  for (const dir of (process.env.PATH || '').split(':')) { const p = join(dir, name); if (dir && existsSync(p)) return p; }
  return null;
};

let chromium = null; // { browser, page } kept for the life of the process

async function chromiumRender(svg, w, h) {
  if (!chromium) {
    const mod = await import('../../engine/lib/browser.mjs').catch(() => null);
    if (!mod || !mod.findBrowser()) return null;
    const browser = await mod.Browser.launch({ width: 800, height: 800 });
    const page = await browser.newPage({ width: 800, height: 800 });
    await page.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    chromium = { browser, page };
    process.once('exit', () => chromium?.browser.kill());
  }
  const { page } = chromium;
  await page.setViewport(w, h, 1);
  const html = `<!doctype html><html><head><style>html,body{margin:0;background:transparent}svg{display:block;width:${w}px;height:${h}px}</style></head><body>${svg.replace(/<\?xml[^>]*>/, '')}</body></html>`;
  await page.goto('data:text/html;base64,' + Buffer.from(html).toString('base64'));
  await page.eval('document.fonts ? document.fonts.ready.then(() => true) : true');
  return decodePng(await page.shot({ clip: { x: 0, y: 0, width: w, height: h, scale: 1 } }));
}
export async function closeRenderers() { if (chromium) { await chromium.browser.close(); chromium = null; } }

function intrinsicSize(svg) {
  const head = /<svg\b[^>]*>/i.exec(svg)?.[0] || '';
  const attr = (k) => new RegExp(`\\s${k}\\s*=\\s*["']([^"']+)["']`, 'i').exec(head)?.[1];
  const vb = (attr('viewBox') || '').split(/[\s,]+/).filter(Boolean).map(Number);
  const w = parseFloat(attr('width')), h = parseFloat(attr('height'));
  if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return { w: vb[2], h: vb[3] };
  return { w: w || 300, h: h || 150 };
}

/**
 * Render SVG source to { image, renderer, warnings }. width/height in pixels (one of them is enough).
 * background: a CSS colour to flatten onto, or null for transparency.
 */
export async function renderToImage(svg, { width, height, renderer = process.env.NORI_SVG_RENDERER || 'auto', background = null } = {}) {
  const size = intrinsicSize(svg);
  const W = Math.max(1, Math.round(width || (height ? (height * size.w) / size.h : size.w)));
  const H = Math.max(1, Math.round(height || (W * size.h) / size.w));
  const order = renderer === 'auto' ? ['rsvg', 'resvg', 'chromium', 'builtin'] : [renderer];
  const notes = [];
  for (const r of order) {
    try {
      let image = null;
      if (r === 'rsvg') {
        const bin = which('rsvg-convert');
        if (!bin) continue;
        const out = spawnSync(bin, ['-w', String(W), '-h', String(H), '-f', 'png'], { input: svg, maxBuffer: 1 << 28 });
        if (out.status !== 0) { notes.push('rsvg-convert failed: ' + String(out.stderr).trim().split('\n')[0]); continue; }
        image = decodePng(out.stdout);
      } else if (r === 'resvg') {
        const bin = which('resvg');
        if (!bin) continue;
        const out = spawnSync(bin, ['-w', String(W), '-h', String(H), '-', '-c'], { input: svg, maxBuffer: 1 << 28 });
        if (out.status !== 0) { notes.push('resvg failed: ' + String(out.stderr).trim().split('\n')[0]); continue; }
        image = decodePng(out.stdout);
      } else if (r === 'chromium') {
        image = await chromiumRender(svg, W, H);
        if (!image) continue;
      } else if (r === 'builtin') {
        const res = builtin(svg, { width: W, height: H });
        image = res.image;
        notes.push(...res.warnings);
      } else throw new Error(`unknown renderer "${r}" (builtin, rsvg, resvg, chromium)`);
      if (background) image = flatten(image, background);
      return { image, renderer: r === 'rsvg' ? 'rsvg-convert' : r, warnings: notes };
    } catch (e) {
      notes.push(`${r}: ${e.message}`);
      if (renderer !== 'auto') throw e;
    }
  }
  throw new Error('no renderer worked: ' + notes.join('; '));
}

import { parseColor } from './color.mjs';
export function flatten(img, background) {
  const c = parseColor(background) || [1, 1, 1, 1];
  const bg = c.slice(0, 3).map((v) => v * 255);
  const data = new Uint8Array(img.data.length);
  for (let i = 0; i < img.data.length; i += 4) {
    const a = img.data[i + 3] / 255;
    for (let k = 0; k < 3; k++) data[i + k] = Math.round(img.data[i + k] * a + bg[k] * (1 - a));
    data[i + 3] = 255;
  }
  return { w: img.w, h: img.h, data };
}
