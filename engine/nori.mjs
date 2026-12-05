#!/usr/bin/env node
// Nori Concept Engine CLI. Zero dependencies. Usage: node nori.mjs help
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, basename, dirname, join } from 'node:path';
import { build } from './lib/build.mjs';
import { lintStatic, lintRendered } from './lib/lint.mjs';
import { report } from './lib/report.mjs';
import { findBrowser, Browser } from './lib/browser.mjs';
import { capture } from './lib/render.mjs';
import { tokens } from './lib/tokens.mjs';
import { STARTERS } from './lib/starters.mjs';

const HELP = `nori: draft art-directed UI concepts in a few hundred tokens. Read CHEATSHEET.md first.
  nori new [name] [--kind board|hero|app|logo|variants] [--dir .nori]   write a starter file
  nori render <file...> [--out dir] [--width 1200] [--scale 1] [--variant 2] [--sheet] [--crop id@3] [--force]
        -> <out>/<name>.html (self-contained, offline) + .png (default 1200 px wide) + a short report
        --sheet   contact sheet of all <variant>s in one PNG     --crop id@3   zoom on element #id at 3x
  nori check <file>      lint + measure (overflow, clipped text, collisions, contrast), no PNG written
  nori tokens <file>     CSS custom properties + Tailwind v4 @theme from the brand root
  nori serve <file> [--port 4173]   live viewer for the client: pan/zoom, keys 1..9 variants, N = notes
        notes are appended to <file>.notes.md as "#id or path :: text :: note"
  Output dir defaults to ./.nori/out. Exit code 1 when the report says FAIL.
  Env: NORI_BROWSER=/path/to/chrome   NORI_CACHE=dir (fonts and icons cache)
  Errors never degrade silently: every unknown tag, attribute or value gets a line number and a did-you-mean.`;

function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const bool = ['sheet', 'force', 'help'].includes(k); if (bool) o[k] = true; else { o[k] = argv[++i]; if (o[k] === undefined) die(`--${k} needs a value`); } }
    else o._.push(a);
  }
  return o;
}
function die(m, code = 2) { console.error(m); process.exit(code); }
const num = (v, d, name) => { if (v === undefined) return d; const n = Number(v); if (!Number.isFinite(n) || n <= 0) die(`--${name} must be a positive number (got "${v}")`); return n; };

async function renderFile(file, o, browser, launchMs = 0) {
  const path = resolve(file);
  if (!existsSync(path)) return { text: `FAIL ${file}: file not found`, ok: false };
  const src = readFileSync(path, 'utf8');
  const b = await build(src, { file: basename(file), baseDir: dirname(path) });
  const ctx = b.ctx; ctx.source = src;
  const R = { file: basename(file), ctx, build: b, force: !!o.force, hasBrowser: true };
  const errs = ctx.problems.filter(p => p.level === 'error');
  R.lint = lintStatic(ctx);
  const outDir = resolve(o.out || '.nori/out'); mkdirSync(outDir, { recursive: true });
  const stem = basename(file).replace(/\.nori\.html$|\.html$/, '');
  if (b.html) { R.outHtml = join(outDir, stem + '.html'); writeFileSync(R.outHtml, b.html); }
  const check = o._check;
  if (!b.html || (errs.length && !o.force)) { return { text: report(R), ok: false }; }
  const bin = findBrowser();
  if (!bin) { R.hasBrowser = false; return { text: report(R), ok: !errs.length }; }
  const vi = o.variant ? Math.max(1, Math.min(ctx.variants.length, Number(o.variant) || 1)) : 1;
  const [cw, ch] = ctx.variants[vi - 1].size;
  const width = num(o.width, 1200, 'width'), scale = num(o.scale, 1, 'scale');
  const pngWidth = Math.round(Math.min(width, cw) * scale);
  const sheet = !!o.sheet && ctx.variants.length > 0;
  let crop = null;
  if (o.crop) { const m = /^([\w-]+)@([\d.]+)$/.exec(o.crop); if (!m) die(`--crop must look like id@3 (got "${o.crop}")`); crop = { id: m[1], zoom: Math.min(4, Number(m[2]) || 2) }; }
  let cap;
  try {
    const suffix = sheet ? '.sheet' : crop ? '.' + crop.id : (ctx.variants.length > 1 ? '.v' + vi : '');
    R.outPng = check ? null : join(outDir, stem + suffix + '.png');
    cap = await capture(R.outHtml, { canvas: [cw, ch], pngWidth: sheet ? (o.width ? width * scale : 1600) : pngWidth, mode: sheet ? 'sheet' : 'capture', variant: vi, crop, outPng: R.outPng, browser, skipFinal: !!check, sheetW: cw });
  } catch (e) { R.fatal = 'browser failed: ' + e.message; return { text: report(R), ok: false }; }
  cap.timing.launch = launchMs; cap.timing.total += launchMs; R.cap = cap; R.sheet = sheet;
  if (check) R.cap = { ...cap, png: Buffer.alloc(0), size: [0, 0] };
  if (cap.png) R.cap.png = cap.png; if (!R.cap.png) R.cap.png = Buffer.alloc(0);
  R.lint = R.lint.concat(lintRendered(ctx, cap.measure, [cw, ch]));
  let text = report(R); if (check) text = text.replace(/ {2}png 0x0 0 KB/, '').replace(/\npng .*$/, '');
  const bad = cap.contrast.some(c => c.ratio < c.need * 0.6) || (cap.measure?.errors.length > 0);
  return { text, ok: !errs.length && !(cap.measure && cap.measure.errors.some(e => /shader|WebGL/.test(e))), cap };
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2); const o = parseArgs(rest);
  if (!cmd || cmd === 'help' || cmd === '--help' || o.help) { console.log(HELP); return; }
  if (cmd === 'new') {
    const kind = o.kind || 'hero'; if (!STARTERS[kind]) die(`--kind must be one of ${Object.keys(STARTERS).join(', ')}${''}`);
    const dir = resolve(o.dir || '.nori'); mkdirSync(dir, { recursive: true });
    const name = (o._[0] || kind).replace(/[^\w.-]/g, '-'); const f = join(dir, name.endsWith('.nori.html') ? name : name + '.nori.html');
    if (existsSync(f)) die(`${f} already exists`); writeFileSync(f, STARTERS[kind]); console.log(f); return;
  }
  if (cmd === 'tokens') {
    if (!o._[0]) die('usage: nori tokens <file>'); const path = resolve(o._[0]); if (!existsSync(path)) die('file not found: ' + o._[0]);
    const { analyze } = await import('./lib/compile.mjs'); const ctx = analyze(readFileSync(path, 'utf8'), { file: basename(path), baseDir: dirname(path) });
    const errs = ctx.problems.filter(p => p.level === 'error'); for (const p of errs) console.error(`error L${p.line}: ${p.msg}`);
    console.log(tokens(ctx)); if (errs.length) process.exit(1); return;
  }
  if (cmd === 'serve') {
    if (!o._[0]) die('usage: nori serve <file>'); const path = resolve(o._[0]); if (!existsSync(path)) die('file not found: ' + o._[0]);
    const { serve } = await import('./lib/serve.mjs'); const s = await serve(path, { port: o.port ? Number(o.port) : 4173 });
    console.log(`serving ${basename(path)} at ${s.url}  (compile ${s.first.ms} ms${s.first.errs ? `, ${s.first.errs} errors shown in the page` : ''})`);
    console.log(`notes -> ${s.notesFile}\nCtrl+C to stop`); process.on('SIGINT', () => { s.stop(); process.exit(0); }); return;
  }
  if (cmd === 'render' || cmd === 'check') {
    if (!o._.length) die(`usage: nori ${cmd} <file...>`); if (cmd === 'check') o._check = true;
    let browser = null, fail = false, launchMs = 0;
    try {
      if (findBrowser()) { try { const t0 = performance.now(); browser = await Browser.launch({}); launchMs = Math.round(performance.now() - t0); } catch (e) { console.error('browser launch failed: ' + e.message); } }
      for (const f of o._) { const r = await renderFile(f, o, browser, launchMs); launchMs = 0; console.log(r.text); if (!r.ok) fail = true; if (o._.length > 1) console.log(''); }
    } finally { if (browser) await browser.close(); }
    process.exit(fail ? 1 : 0);
  }
  die(`unknown command "${cmd}". Try: new render check tokens serve help`);
}
main().catch(e => { console.error('nori: ' + (e.stack || e.message)); process.exit(1); });
