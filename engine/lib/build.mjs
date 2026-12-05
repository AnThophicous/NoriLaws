// Source text -> analysis + one self-contained HTML string (runtime, fonts, icons, images inlined).
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze, brandVars, esc, ICON_TOKEN, IMG_TOKEN } from './compile.mjs';
import { fetchFont, fetchIcon, fetchImage } from './assets.mjs';

const RT = join(dirname(fileURLToPath(import.meta.url)), '..', 'runtime');
const rd = f => readFileSync(join(RT, f), 'utf8');
let RUNTIME = null;
function runtime() {
  if (RUNTIME) return RUNTIME;
  const subj = {}; for (const f of readdirSync(join(RT, 'subjects'))) subj[f.replace('.glsl', '')] = rd('subjects/' + f);
  return RUNTIME = { js: rd('runtime.js'), css: rd('runtime.css'), glsl: { common: rd('common.glsl'), mainS: rd('main_subject.glsl'), treat: rd('treat.glsl'), glass: rd('glass.glsl'), subj } };
}
export const runtimeBytes = () => { const r = runtime(); return r.js.length + r.css.length; };
const scriptSafe = s => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');

const ICON_FALLBACK = '<svg class="n-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/></svg>';
function iconSvg(txt) {
  const m = /<svg([^>]*)>([\s\S]*)<\/svg>/.exec(txt); if (!m) return ICON_FALLBACK;
  const vb = /viewBox="([^"]+)"/.exec(m[1])?.[1] || '0 0 24 24';
  let inner = m[2]; if (!/stroke=|fill=/.test(inner.slice(0, 120))) inner = `<g fill="currentColor">${inner}</g>`;
  return `<svg class="n-i" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
}

/** @returns {Promise<{ctx, html:string|null, assets:{fonts:[], icons:[], images:[]}, ms:number}>} */
export async function build(source, { file = 'concept.nori.html', baseDir = '.', serveToken = null } = {}) {
  const t0 = performance.now();
  const ctx = analyze(source, { file, baseDir });
  const res = { ctx, html: null, assets: { fonts: [], icons: [], images: [] }, ms: 0 };
  if (!ctx.variants.length) return res;
  // assets in parallel
  const chars = [...ctx.chars].join('');
  const usesMono = !!ctx.root.a.mono || /n-sp|lg-grid|lg-space|lg-min|<code|<pre|<kbd|var\(--fm\)|"(as|st)":|font-family:[^;"]*mono/i.test(ctx.variants.map(v => v.html).join(''));
  ctx.fontList = ctx.fontList.filter(([r]) => r !== 'mono' || usesMono);
  const italic = /<em[\s>]|<i[\s>]|italic|oblique/i.test(ctx.variants.map(v => v.html).join(''));
  const fonts = await Promise.all(ctx.fontList.map(async ([role, fam]) => ({ role, fam, ...(await fetchFont(fam, chars, { italic })) })));
  const iconNames = [...ctx.icons], imgSrcs = [...ctx.images.keys()];
  const [icons, images] = await Promise.all([
    Promise.all(iconNames.map(async n => ({ name: n, ...(await fetchIcon(n)) }))),
    Promise.all(imgSrcs.map(async s => ({ src: s, key: ctx.images.get(s), ...(await fetchImage(s, baseDir)) }))),
  ]);
  res.assets = { fonts, icons, images };
  const iconMap = Object.fromEntries(icons.map(i => [i.name, i.svg ? iconSvg(i.svg) : ICON_FALLBACK]));
  const imgMap = Object.fromEntries(images.map(i => [i.src, i.uri || '']));
  const fill = h => h.replace(/\u0001I:([^\u0002]+)\u0002/g, (_, n) => iconMap[n] || ICON_FALLBACK).replace(/\u0001M:([^\u0002]+)\u0002/g, (_, s) => imgMap[s] || '');
  const R = runtime();
  const needed = new Set([...ctx.subjects]); const subj = {}; for (const n of needed) if (R.glsl.subj[n]) subj[n] = R.glsl.subj[n];
  const glsl = { common: R.glsl.common, mainS: R.glsl.mainS, treat: R.glsl.treat, glass: ctx.flute ? R.glsl.glass : '', subj };
  const nimg = {}; for (const i of images) if (i.uri) nimg[i.key] = i.uri;
  const title = esc(ctx.brand.name || file.replace(/.*[\\/]/, '').replace(/\.nori\.html$|\.html$/, ''));
  const vhtml = ctx.variants.map((v, i) => {
    const [w, h] = v.size;
    return `<div class="n-v${i === 0 ? ' on' : ''}" data-n="${i + 1}" data-name="${esc(v.name)}"><div class="n-canvas" style="width:${w}px;height:${h}px;--fs:${+Math.min(24, Math.max(15, w / 90)).toFixed(2)}px;${esc(brandVars(v.brand))}">${fill(v.html)}</div></div>`;
  }).join('\n');
  const faces = fonts.map(f => f.css).filter(Boolean).join('\n');
  res.html = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>\n<style>${faces}</style>\n<style>${R.css}</style></head>\n<body>\n<div class="n-stage"><div class="n-world">\n${vhtml}\n</div></div>\n` +
    `<script>window.NORI_GLSL=${scriptSafe(JSON.stringify(glsl))};window.NORI_IMG=${scriptSafe(JSON.stringify(nimg))};${serveToken ? `window.NORI_SERVE=${JSON.stringify(serveToken)};` : ''}</script>\n<script>${scriptSafe(R.js)}</script>\n</body></html>`;
  res.ms = Math.round(performance.now() - t0);
  return res;
}
