#!/usr/bin/env node
// mark: the drawing kit. Render SVG to PNG and look at it, judge curves, draw exact shapes, build patterns, dither.
// Zero dependencies (Node 20+). Read tools/README.md for the method; `node tools/mark/mark.mjs help` for commands.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, basename, extname } from 'node:path';
import { renderToImage, closeRenderers } from '../lib/render.mjs';
import { encodePng, decodePng, blank, blit } from '../lib/png.mjs';
import { measureInk, components, inkMask, dominantColors } from '../lib/image.mjs';
import { parseColor } from '../lib/color.mjs';
import * as C from './curve.mjs';
import * as P from './pattern.mjs';
import * as D from './dither.mjs';

const HELP = `mark: draw, render and judge marks, patterns and SVG. All output is plain SVG or PNG.

LOOK
  render <file.svg> [--width 1024] [--bg dark|light|none|#hex] [--out f.png] [--renderer auto|builtin|rsvg|resvg|chromium]
         PNG of the SVG plus measures of the ink: margins, coverage, centre of weight, symmetry, parts and holes.
  sheet  <file.svg> [--out f.png] [--sizes 16,32,64,128,512] [--grounds "#111315,#f4f3ee"]
         Logo contact sheet on each ground: small sizes are also shown enlarged pixel by pixel. Reports what
         survives at small size (parts and holes that merge or vanish).
  inspect <file.svg> [--comb f.svg] [--png]
         Curve quality like a type designer: kinks, curvature jumps (G1 vs G2), crossed handles, tiny segments,
         self-crossings, nodes off the extremes. --comb writes nodes, handles and the curvature comb to look at.
  clean  <file.svg> [--dp 2] [--out f.svg] [--title "Name"]
         Delivery hygiene: rounds coordinates, removes editor metadata, ensures viewBox, role="img" and <title>.

DRAW (each prints SVG path data; add --svg to get a whole document, --out to write it)
  hobby "x,y x,y ..." [--closed] [--tension 1] [--curl 1]   smoothest curve through points, no tangents to pick
  spline "x,y x,y ..." [--closed]                            centripetal Catmull-Rom through points
  squircle --w 200 --h 200 --r 48 [--smooth 0.6]             rectangle with curvature-continuous corners
  superellipse --rx 100 --ry 100 [--n 4]                     |x/a|^n + |y/b|^n = 1
  rounded "x,y x,y ..." --r 12                               polygon with tangent-arc corners
  arc --cx 0 --cy 0 --r 80 --width 20 --from -90 --to 180 [--cap round]   an exact stroked arc, as a fill
  polygon --sides 6 --r 50 | star --points 5 --r 50 --inner 22

PATTERN (prints an SVG document)
  pattern --group p4m --motif "<path d>" | --motif-file m.svg  [--cell 40] [--w 480] [--h 320] [--tile] [--fill #hex] [--ground #hex|none]
          groups: p1 p2 pm pg cm pmm pmg pgg cmm p4 p4m p4g p3 p3m1 p31m p6 p6m   (--groups lists what each does)
          --tile writes one seamless cell for CSS background-image.
  rosette --n 8 [--mirror] --motif "<d>" [--size 400]
  truchet --cols 12 --rows 8 [--cell 40] [--kind arcs|diagonal|lines|dots] [--weight 0.22] [--seed 1]
  repeat --kind half-drop|brick|block --motif "<d>" [--cell 40] [--w 480] [--h 320]

IMAGE
  dither <in.png|in.svg> --palette "#111315,#eeeeea" [--method floyd] [--width 320] [--pixel 3] [--out f.png]
         methods: ${D.METHODS.join(' ')}
  halftone <in.png|in.svg> [--cell 8] [--angle 45] [--ink #hex] [--paper #hex] [--width 800] [--shape circle|square]

Renderers: rsvg-convert, resvg, Chromium (engine/lib/browser.mjs finds it) or the built-in one (always there; text is
drawn as bars, filters skipped, and the report says so). NORI_SVG_RENDERER forces one.`;

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2), v = argv[i + 1]; if (v === undefined || v.startsWith('--')) o[k] = true; else { o[k] = v; i++; } }
    else o._.push(a);
  }
  return o;
}
const die = (m) => { console.error(m); process.exit(2); };
const n = (v, d) => (v === undefined || v === true ? d : Number.isFinite(Number(v)) ? Number(v) : die(`not a number: ${v}`));
const points = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).map((p) => p.split(',').map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite));
const pct = (v) => `${(v * 100).toFixed(1)}%`;
const GROUNDS = { dark: '#111315', light: '#f4f3ee' };

async function readImage(file, width) {
  const src = readFileSync(file);
  if (extname(file).toLowerCase() === '.svg') return (await renderToImage(src.toString('utf8'), { width: width || 800 })).image;
  return decodePng(src);
}
function out(o, fallback, data) {
  const f = resolve(o.out || fallback);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, data);
  return f;
}
function emitPath(o, path, name) {
  const d = C.toD(path, n(o.dp, 2));
  if (!o.svg && !o.out) { console.log(d); return; }
  const b = C.bbox(path), pad = Math.max(b.w, b.h) * 0.1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[b.x - pad, b.y - pad, b.w + 2 * pad, b.h + 2 * pad].map((v) => +v.toFixed(2)).join(' ')}" role="img" aria-labelledby="t"><title id="t">${name}</title><path d="${d}" fill="${o.fill || '#111315'}"/></svg>`;
  if (o.out) console.log('wrote ' + out(o, name + '.svg', svg)); else console.log(svg);
}

function inkReport(img, label) {
  const m = measureInk(img);
  if (m.empty) return `${label}: EMPTY render, nothing drawn (check viewBox, fill and colours)`;
  const lines = [
    `${label}: ink box ${m.box.w}x${m.box.h} px, margins L ${pct(m.margins.left)} R ${pct(m.margins.right)} T ${pct(m.margins.top)} B ${pct(m.margins.bottom)}`,
    `  coverage ${pct(m.coverage)} of the canvas, ${pct(m.fillOfBox)} of the ink box; parts ${m.components.parts}, holes ${m.components.holes}${m.components.specks ? `, specks ${m.components.specks}` : ''}`,
    `  centre of weight off the box centre by x ${pct(m.centroidOffset[0])}, y ${pct(m.centroidOffset[1])}; mirror symmetry: left-right ${pct(m.symmetry.vertical)}, top-bottom ${pct(m.symmetry.horizontal)}`,
  ];
  const mx = Math.max(...Object.values(m.margins)), mn = Math.min(...Object.values(m.margins));
  if (mx - mn > 0.08 && Math.abs(m.margins.left - m.margins.right) > 0.06) lines.push('  note: left and right margins differ by more than 6% of the width: check that the mark is centred on purpose');
  if (Math.abs(m.centroidOffset[1]) > 0.06) lines.push(`  note: the weight sits ${m.centroidOffset[1] > 0 ? 'low' : 'high'} in its box; optical centre is usually slightly above the geometric one`);
  return lines.join('\n');
}

const cmd = process.argv[2];
const o = args(process.argv.slice(3));
try {
  if (!cmd || cmd === 'help' || cmd === '--help') console.log(HELP);

  else if (cmd === 'render') {
    const file = o._[0] || die('render needs an SVG file');
    const svg = readFileSync(file, 'utf8');
    const bg = o.bg === 'none' || o.bg === undefined ? null : GROUNDS[o.bg] || o.bg;
    const r = await renderToImage(svg, { width: n(o.width, 1024), renderer: o.renderer, background: null });
    const flat = bg ? flattenOn(r.image, bg) : r.image;
    const f = out(o, file.replace(/\.svg$/i, '') + '.png', encodePng(flat));
    console.log(`wrote ${f} (${r.image.w}x${r.image.h}, renderer ${r.renderer})`);
    for (const w of r.warnings) console.log('  warning: ' + w);
    console.log(inkReport(r.image, 'ink'));
    if (!bg) { const cols = dominantColors(r.image, 0.02); if (cols.length) console.log('  colours: ' + cols.map((c) => `${c.hex} ${pct(c.share)}`).join(', ')); }
  }

  else if (cmd === 'sheet') {
    const file = o._[0] || die('sheet needs an SVG file');
    const svg = readFileSync(file, 'utf8');
    const sizes = String(o.sizes || '16,32,64,128,512').split(',').map(Number).filter((v) => v > 0).sort((a, b) => a - b);
    const grounds = String(o.grounds || `${GROUNDS.dark},${GROUNDS.light}`).split(',').map((s) => s.trim());
    const renders = new Map();
    let renderer = '', warnings = [];
    for (const s of sizes) { const r = await renderToImage(svg, { height: s, renderer: o.renderer }); renders.set(s, r.image); renderer = r.renderer; warnings = r.warnings; }
    const big = Math.max(...sizes), cellSmall = 128, gap = 24;
    const smallSizes = sizes.filter((s) => s < big);
    const rowW = renders.get(big).w + gap + smallSizes.length * (cellSmall + gap) + gap;
    const rowH = Math.max(renders.get(big).h, cellSmall + gap + Math.max(...smallSizes.map((s) => renders.get(s).h), 0)) + gap * 2;
    const sheet = blank(rowW + gap, rowH * grounds.length, [0, 0, 0, 255]);
    grounds.forEach((g, gi) => {
      const c = (parseColor(g) || [0, 0, 0, 1]).slice(0, 3).map((v) => Math.round(v * 255));
      const y0 = gi * rowH;
      for (let y = y0; y < y0 + rowH; y++) for (let x = 0; x < sheet.w; x++) sheet.data.set([...c, 255], (y * sheet.w + x) * 4);
      blit(sheet, renders.get(big), gap, y0 + gap);
      let x = gap * 2 + renders.get(big).w;
      for (const s of smallSizes) {
        const img = renders.get(s), z = Math.max(1, Math.floor(cellSmall / Math.max(img.w, img.h)));
        blit(sheet, img, x, y0 + gap, z);
        blit(sheet, img, x, y0 + gap + cellSmall + gap);
        x += cellSmall + gap;
      }
    });
    const f = out(o, file.replace(/\.svg$/i, '') + '.sheet.png', encodePng(sheet));
    console.log(`wrote ${f} (renderer ${renderer})`);
    console.log(`layout: one row per ground (${grounds.join(', ')}); left the ${big} px render; then ${smallSizes.join(', ')} px enlarged pixel by pixel, with the true-size render under each`);
    for (const w of warnings) console.log('  warning: ' + w);
    const ref = measureInk(renders.get(big));
    console.log(inkReport(renders.get(big), `${big} px`));
    for (const s of smallSizes) {
      const comp = components(inkMask(renders.get(s), 64), renders.get(s).w, renders.get(s).h);
      const lost = [];
      if (!ref.empty && comp.parts < ref.components.parts) lost.push(`${ref.components.parts - comp.parts} part(s) merge`);
      if (!ref.empty && comp.holes < ref.components.holes) lost.push(`${ref.components.holes - comp.holes} counter(s) or hole(s) close`);
      console.log(`${s} px: parts ${comp.parts}, holes ${comp.holes}${lost.length ? ' -> ' + lost.join(', ') + ' at this size' : ' (same structure as the large render)'}`);
    }
    console.log('Look at the PNG now: is the idea still readable at 32 px, and is it still the same mark at 16 px?');
  }

  else if (cmd === 'inspect') {
    const file = o._[0] || die('inspect needs an SVG file');
    const src = readFileSync(file, 'utf8');
    const items = await C.pathsFromSvg(src);
    if (!items.length) die('no path, rect, circle, ellipse, polygon or polyline found');
    let fails = 0, warns = 0, all = [];
    const decimals = Math.max(0, ...[...src.matchAll(/\d\.(\d+)/g)].map((m) => m[1].length));
    items.forEach((it, i) => {
      const label = it.id ? `#${it.id}` : `${it.tag} ${i + 1}`;
      const r = C.inspectPath(it.path, { label });
      all.push(...it.path);
      const s = r.stats;
      console.log(`${label}: ${s.subpaths} subpath(s), ${s.nodes} nodes (${s.curves} curves, ${s.lines} lines); joins: ${s.corners} corners, ${s.G2} G2, ${s.G1} G1`);
      if (it.stroked) console.log(`  note: ${label} is stroked: outline strokes as fills for a delivered logo (use arc/bar/rounded to draw them as shapes)`);
      for (const is of r.issues) { if (is.level === 'fail') fails++; if (is.level === 'warn') warns++; console.log(`  ${is.level.toUpperCase()} ${is.where}: ${is.what}. Fix: ${is.fix}`); }
    });
    if (decimals > 3) { warns++; console.log(`WARN coordinates carry up to ${decimals} decimals: 2 are enough for a 24 to 512 unit viewBox (mark clean --dp 2)`); }
    if (!/viewBox=/.test(src)) { warns++; console.log('WARN no viewBox: the mark will not scale (mark clean adds it)'); }
    if (/<text[\s>]/.test(src)) { warns++; console.log('WARN live <text>: a logo must be outlines, or it changes with the fonts on each machine'); }
    if (o.comb) {
      const svg = C.combOverlay(all, { size: 900 });
      const f = out({ out: o.comb === true ? file.replace(/\.svg$/i, '') + '.comb.svg' : o.comb }, '', svg);
      console.log(`wrote ${f}: nodes and handles in amber, curvature comb in blue (a step in the comb is a visible kink)`);
      if (o.png) { const r = await renderToImage(svg, { width: 900 }); console.log('wrote ' + out({ out: f.replace(/\.svg$/, '.png') }, '', encodePng(r.image))); }
    }
    console.log(fails ? `${fails} fail(s), ${warns} warning(s)` : `no failures, ${warns} warning(s)`);
    process.exitCode = fails ? 1 : 0;
  }

  else if (cmd === 'clean') {
    const file = o._[0] || die('clean needs an SVG file');
    let s = readFileSync(file, 'utf8'), notes = [];
    const dp = n(o.dp, 2);
    const before = s.length;
    s = s.replace(/<\?xml[^>]*>\s*/g, '').replace(/<!DOCTYPE[^>]*>\s*/gi, '').replace(/<!--[\s\S]*?-->/g, '');
    s = s.replace(/<metadata[\s\S]*?<\/metadata>/g, '').replace(/<sodipodi:[\s\S]*?\/>/g, '').replace(/\s(inkscape|sodipodi|sketch|serif|xmlns:(inkscape|sodipodi|sketch|serif|xlink)|data-name|xml:space)(:[\w-]+)?="[^"]*"/g, '');
    const round = (str) => str.replace(/-?\d*\.\d+(?:e-?\d+)?/gi, (m) => { const v = Number(m); const r = (Math.round(v * 10 ** dp) / 10 ** dp).toString(); return r === '-0' ? '0' : r; });
    s = s.replace(/\s(d|points|transform|viewBox|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height)="([^"]*)"/g, (m, k, v) => ` ${k}="${round(v)}"`);
    const head = /<svg\b[^>]*>/.exec(s)?.[0];
    if (!head) die('no <svg> element');
    let nh = head;
    if (!/viewBox=/.test(head)) {
      const w = parseFloat(/\swidth="([\d.]+)/.exec(head)?.[1]), h = parseFloat(/\sheight="([\d.]+)/.exec(head)?.[1]);
      if (w && h) { nh = nh.replace('<svg', `<svg viewBox="0 0 ${w} ${h}"`); notes.push('added viewBox from width and height'); }
      else notes.push('WARNING: no viewBox and no numeric width/height; add a viewBox by hand');
    }
    if (!/\srole=/.test(nh)) { nh = nh.replace('<svg', '<svg role="img"'); notes.push('added role="img"'); }
    if (!/<title[\s>]/.test(s)) {
      const t = o.title && o.title !== true ? o.title : basename(file, '.svg');
      nh = nh.includes('aria-labelledby') ? nh : nh.replace('<svg', '<svg aria-labelledby="title"');
      s = s.replace(head, nh + `<title id="title">${t}</title>`); notes.push(`added <title>${t}</title>`);
    } else s = s.replace(head, nh);
    s = s.replace(/>\s+</g, '><').trim() + '\n';
    const f = out(o, file.replace(/\.svg$/i, '') + '.clean.svg', s);
    console.log(`wrote ${f}: ${before} -> ${s.length} bytes, coordinates at ${dp} decimals`);
    for (const nt of notes) console.log('  ' + nt);
  }

  else if (cmd === 'hobby' || cmd === 'spline') {
    const pts = points(o._[0]);
    if (pts.length < 2) die(`${cmd} needs at least two points: "x,y x,y ..."`);
    const p = cmd === 'hobby' ? C.hobby(pts, { closed: !!o.closed, tension: n(o.tension, 1), curl: n(o.curl, 1) }) : C.spline(pts, { closed: !!o.closed });
    emitPath(o, p, cmd);
  }
  else if (cmd === 'squircle') emitPath(o, C.squircle(n(o.x, 0), n(o.y, 0), n(o.w, 200), n(o.h, n(o.w, 200)), n(o.r, 48), n(o.smooth, 0.6)), 'squircle');
  else if (cmd === 'superellipse') emitPath(o, C.superellipse(n(o.cx, 0), n(o.cy, 0), n(o.rx, 100), n(o.ry, n(o.rx, 100)), n(o.n, 4)), 'superellipse');
  else if (cmd === 'rounded') emitPath(o, C.roundedPolygon(points(o._[0]), n(o.r, 12)), 'rounded');
  else if (cmd === 'arc') emitPath(o, C.arcBand(n(o.cx, 0), n(o.cy, 0), n(o.r, 80), n(o.width, 20), n(o.from, -90), n(o.to, 180), { cap: o.cap || 'butt' }), 'arc');
  else if (cmd === 'polygon') emitPath(o, C.polygon(n(o.cx, 0), n(o.cy, 0), n(o.r, 50), n(o.sides, 6), n(o.rotate, -90)), 'polygon');
  else if (cmd === 'star') emitPath(o, C.star(n(o.cx, 0), n(o.cy, 0), n(o.r, 50), n(o.inner, 22), n(o.points, 5), n(o.rotate, -90)), 'star');

  else if (cmd === 'pattern' || cmd === 'rosette' || cmd === 'repeat') {
    if (o.groups) { for (const g of P.GROUPS) console.log(`${g.padEnd(5)} ${P.GROUP_NOTES[g]}`); process.exit(0); }
    const motifD = o['motif-file'] ? [...readFileSync(o['motif-file'], 'utf8').matchAll(/\sd="([^"]+)"/g)].map((m) => m[1]).join(' ') : o.motif;
    if (!motifD) die(`${cmd} needs --motif "<path data>" or --motif-file m.svg (draw the motif inside one cell, origin at 0,0)`);
    const motif = C.parsePath(motifD);
    const fill = o.fill || '#eeeeea', ground = o.ground === 'none' ? null : o.ground || '#111315';
    let svg;
    if (cmd === 'pattern') {
      const cell = n(o.cell, 40);
      if (o.tile) svg = P.tileSvg(motif, { group: o.group || 'p4m', cell, ratio: n(o.ratio, 1), fill, ground });
      else { const w = n(o.w, 480), h = n(o.h, 320); svg = P.toSvg(P.wallpaper(motif, { group: o.group || 'p4m', cell, w, h, ratio: n(o.ratio, 1) }).paths, { w, h, fill, ground, title: `${o.group || 'p4m'} pattern` }); }
    } else if (cmd === 'rosette') {
      const size = n(o.size, 400), c = size / 2;
      const moved = C.transformPath(motif, C.translate(c, c));
      svg = P.toSvg(P.rosette(moved, { n: n(o.n, 8), center: [c, c], mirror: !!o.mirror }), { w: size, h: size, fill, ground, title: 'Rosette' });
    } else {
      const w = n(o.w, 480), h = n(o.h, 320);
      svg = P.toSvg(P.repeat(motif, { cell: n(o.cell, 40), w, h, kind: o.kind || 'half-drop', ratio: n(o.ratio, 1) }), { w, h, fill, ground, title: `${o.kind || 'half-drop'} repeat` });
    }
    if (o.out) console.log('wrote ' + out(o, 'pattern.svg', svg)); else console.log(svg);
  }
  else if (cmd === 'truchet') {
    const cols = n(o.cols, 12), rows = n(o.rows, 8), cell = n(o.cell, 40);
    const svg = P.toSvg(P.truchet({ cols, rows, cell, kind: o.kind || 'arcs', weight: n(o.weight, 0.22), seed: o.seed ?? 1 }), { w: cols * cell, h: rows * cell, fill: o.fill || '#eeeeea', ground: o.ground === 'none' ? null : o.ground || '#111315', title: 'Truchet tiling' });
    if (o.out) console.log('wrote ' + out(o, 'truchet.svg', svg)); else console.log(svg);
  }

  else if (cmd === 'dither') {
    const file = o._[0] || die('dither needs an image (PNG or SVG)');
    const pal = String(o.palette || '#111315,#eeeeea').split(',').map((s) => s.trim());
    let img = await readImage(file, n(o.width, 0) || 640);
    if (o.width) img = D.resize(img, n(o.width, img.w));
    let res = D.dither(img, pal, { method: o.method || 'floyd', strength: n(o.strength, 1) });
    if (o.pixel) res = D.pixelate(res, Math.max(1, Math.round(n(o.pixel, 2))));
    const f = out(o, file.replace(/\.(png|svg)$/i, '') + `.${o.method || 'floyd'}.png`, encodePng(res));
    console.log(`wrote ${f} (${res.w}x${res.h}, ${pal.length} colours, ${o.method || 'floyd'})`);
  }
  else if (cmd === 'halftone') {
    const file = o._[0] || die('halftone needs an image (PNG or SVG)');
    const img = await readImage(file, n(o.width, 0) || 800);
    const svg = D.halftone(img, { cell: n(o.cell, 8), angle: n(o.angle, 45), ink: o.ink || '#111315', paper: o.paper || '#eeeeea', width: n(o.width, 0) || null, shape: o.shape || 'circle' });
    const f = out(o, file.replace(/\.(png|svg)$/i, '') + '.halftone.svg', svg);
    console.log(`wrote ${f}`);
  }
  else die(`unknown command "${cmd}". node tools/mark/mark.mjs help`);
} catch (e) {
  console.error('error: ' + e.message);
  process.exitCode = 2;
} finally {
  await closeRenderers();
}

function flattenOn(img, bg) {
  const c = (parseColor(bg) || [0, 0, 0, 1]).map((v) => v * 255);
  const data = new Uint8Array(img.data.length);
  for (let i = 0; i < img.data.length; i += 4) {
    const a = img.data[i + 3] / 255;
    for (let k = 0; k < 3; k++) data[i + k] = Math.round(img.data[i + k] * a + c[k] * (1 - a));
    data[i + 3] = 255;
  }
  return { w: img.w, h: img.h, data };
}
