// Fonts (Google css2 -> woff2), icons (Iconify svg) and images, fetched at render time, cached on disk, inlined.
import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { homedir, platform } from 'node:os';
import { join, extname, resolve, isAbsolute } from 'node:path';
import { createHash } from 'node:crypto';

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
export function cacheDir() {
  const base = process.env.NORI_CACHE || (platform() === 'win32' ? process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local')
    : platform() === 'darwin' ? join(homedir(), 'Library', 'Caches') : process.env.XDG_CACHE_HOME || join(homedir(), '.cache'));
  const d = process.env.NORI_CACHE || join(base, 'nori-engine'); mkdirSync(d, { recursive: true }); return d;
}
const h = s => createHash('sha1').update(s).digest('hex').slice(0, 16);
async function get(url, { timeout = 9000, bin = false } = {}) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: ctl.signal });
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return bin ? Buffer.from(await r.arrayBuffer()) : await r.text();
  } finally { clearTimeout(t); }
}
function cached(file, fresh) { return existsSync(file) ? readFileSync(file) : null; }
const SERIF = /serif|playfair|fraunces|newsreader|cormorant|garamond|caslon|lora|bodoni|gloock|merriweather|crimson|libre baskerville|spectral|young|dm serif|instrument serif|noto serif|source serif|abril|prata|cardo|vollkorn/i;
const MONO = /mono|code|courier/i;
export const fallbackStack = (name, role) => `"${name}", ${MONO.test(name) || role === 'mono' ? 'ui-monospace, "SF Mono", Menlo, monospace' : SERIF.test(name) && !/sans/i.test(name) ? 'Georgia, "Times New Roman", serif' : 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'}`;
export const isSerif = name => SERIF.test(name) && !/sans/i.test(name);

/** @returns {{css:string, status:string, bytes:number}} css = ready @font-face rules with base64 data */
export async function fetchFont(family, chars, { italic = false } = {}) {
  const dir = join(cacheDir(), 'fonts'); mkdirSync(dir, { recursive: true });
  const key = join(dir, h(family) + '.json');
  let meta = null, src = 'cache';
  if (existsSync(key)) { try { meta = JSON.parse(readFileSync(key, 'utf8')); } catch {} }
  if (!meta) {
    src = 'net';
    const fam = family.trim().replace(/ /g, '+');
    const specs = [`${fam}:ital,wght@0,100..900;1,100..900`, `${fam}:wght@100..900`, `${fam}:ital@0;1`, `${fam}`];
    const res = await Promise.allSettled(specs.map(s => get(`https://fonts.googleapis.com/css2?family=${s}&display=swap`)));
    const ok = res.find(r => r.status === 'fulfilled');
    if (!ok) { const why = res[0].reason?.status === 400 ? 'not a Google font' : 'offline or blocked'; return { css: '', status: `FAIL (${why})`, bytes: 0, failed: true }; }
    meta = { css: ok.value }; try { writeFileSync(key, JSON.stringify(meta)); } catch {}
  }
  // split into subset blocks
  const blocks = [...meta.css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)].map(m => ({ subset: m[1], rule: m[2] }));
  const want = blocks.filter(b => {
    if (!italic && /font-style:\s*italic/.test(b.rule)) return false;
    if (b.subset === 'latin') return true;
    if (b.subset !== 'latin-ext') return false;
    const ur = /unicode-range:\s*([^;]+)/.exec(b.rule)?.[1]; if (!ur) return false;
    const ranges = ur.split(',').map(r => r.trim().replace('U+', '').split('-').map(x => parseInt(x, 16)));
    for (const ch of chars) { const c = ch.codePointAt(0); if (c < 0x100) continue; for (const [a, b2 = a] of ranges) if (c >= a && c <= b2) return true; }
    return false;
  });
  let bytes = 0; const out = [];
  for (const b of want) {
    const url = /url\((https:[^)]+)\)/.exec(b.rule)?.[1]; if (!url) continue;
    const f = join(dir, h(url) + '.woff2'); let buf = cached(f);
    if (!buf) { try { buf = await get(url, { bin: true }); writeFileSync(f, buf); src = 'net'; } catch { return { css: '', status: 'FAIL (font file unreachable)', bytes: 0, failed: true }; } }
    bytes += buf.length;
    out.push(b.rule.replace(/src:[^;]+;/, `src:url(data:font/woff2;base64,${buf.toString('base64')}) format('woff2');`).replace(/font-display:[^;]+;/, 'font-display:block;'));
  }
  return { css: out.join('\n'), status: `ok (${src}, ${(bytes / 1024).toFixed(0)} KB)`, bytes };
}

/** @returns {Promise<{svg:string|null,status:string}>} svg = inner markup with viewBox attr */
export async function fetchIcon(name) {
  const [set, icon] = name.includes(':') ? name.split(':') : ['lucide', name];
  if (!/^[a-z0-9][a-z0-9-]*$/.test(set) || !/^[a-z0-9][a-z0-9-]*$/.test(icon)) return { svg: null, status: 'bad name' };
  const dir = join(cacheDir(), 'icons'); mkdirSync(dir, { recursive: true });
  const f = join(dir, `${set}__${icon}.svg`); let txt = existsSync(f) ? readFileSync(f, 'utf8') : null, src = 'cache';
  if (!txt) {
    try { txt = await get(`https://api.iconify.design/${set}/${icon}.svg`, { timeout: 7000 }); src = 'net'; if (!/<svg/.test(txt)) throw new Error('not svg'); writeFileSync(f, txt); }
    catch (e) { return { svg: null, status: e.status === 404 ? 'not found' : 'offline' }; }
  }
  return { svg: txt, status: src };
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.avif': 'image/avif' };
export async function fetchImage(src, baseDir) {
  try {
    if (/^data:/.test(src)) return { uri: src, status: 'ok' };
    if (/^https?:\/\//.test(src)) {
      const dir = join(cacheDir(), 'images'); mkdirSync(dir, { recursive: true });
      const f = join(dir, h(src)); let buf = cached(f);
      if (!buf) { buf = await get(src, { bin: true, timeout: 12000 }); writeFileSync(f, buf); }
      const ext = extname(new URL(src).pathname).toLowerCase();
      return { uri: `data:${MIME[ext] || 'image/jpeg'};base64,${buf.toString('base64')}`, status: `ok (${(buf.length / 1024).toFixed(0)} KB)` };
    }
    const p = isAbsolute(src) ? src : resolve(baseDir, src);
    if (!existsSync(p)) return { uri: null, status: 'file not found: ' + p };
    const buf = readFileSync(p);
    return { uri: `data:${MIME[extname(p).toLowerCase()] || 'image/png'};base64,${buf.toString('base64')}`, status: `ok (${(buf.length / 1024).toFixed(0)} KB)` };
  } catch (e) { return { uri: null, status: 'FAIL ' + e.message }; }
}
