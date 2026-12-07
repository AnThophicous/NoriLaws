// node --test tools/test
import test from 'node:test';
import assert from 'node:assert/strict';
import { hexToRgb, rgbToLch, lchToRgb, mapToGamut, inGamut, contrast, maxChroma, parseColor, colorFromHex } from '../lib/color.mjs';
import { encodePng, decodePng } from '../lib/png.mjs';
import { parsePath, bbox, toD, areaAndCentroid } from '../lib/path.mjs';
import { renderSvg } from '../lib/svg.mjs';
import { measureInk } from '../lib/image.mjs';
import { hobby, spline, squircle, inspectPath, arcBand, ring, bar } from '../mark/curve.mjs';
import { wallpaper, GROUPS, truchet } from '../mark/pattern.mjs';
import { dither, bayer } from '../mark/dither.mjs';
import * as E from '../color/engine.mjs';

const close = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);

test('colour: OKLCH round trip, gamut mapping, WCAG contrast', () => {
  for (const hex of ['#b300ff', '#e8b23a', '#111315', '#ffffff', '#2a6']) {
    const rgb = hexToRgb(hex).slice(0, 3), back = lchToRgb(rgbToLch(rgb));
    back.forEach((v, i) => close(v, rgb[i], 1e-6, `${hex} channel ${i}`));
  }
  assert.ok(inGamut(mapToGamut({ L: 0.7, C: 0.4, h: 145 })), 'mapped colour is in sRGB');
  close(contrast(hexToRgb('#777777'), hexToRgb('#ffffff')), 4.48, 0.01, '#777 on white');
  close(contrast([0, 0, 0], [1, 1, 1]), 21, 1e-9, 'black on white');
  assert.ok(maxChroma(0.6, 300) > maxChroma(0.6, 100), 'violet holds more chroma than yellow at L 0.6');
  assert.deepEqual(parseColor('oklch(100% 0 0)').map((v) => Math.round(v * 255)), [255, 255, 255, 255]);
});

test('png: encode and decode round trip', () => {
  const w = 7, h = 5, data = new Uint8Array(w * h * 4).map((_, i) => (i * 37) % 256);
  const img = decodePng(encodePng({ w, h, data }));
  assert.equal(img.w, w); assert.equal(img.h, h);
  assert.deepEqual([...img.data], [...data]);
});

test('path: arcs, bounding box, area', () => {
  const p = parsePath('M10 0A10 10 0 1 1 -10 0A10 10 0 1 1 10 0Z');
  const b = bbox(p);
  close(b.w, 20, 1e-6, 'circle width'); close(b.h, 20, 1e-6, 'circle height');
  close(Math.abs(areaAndCentroid(p).area), Math.PI * 100, 0.5, 'circle area');
  assert.equal(toD(parsePath('M0 0h10v10h-10z')), 'M0 0H10V10H0Z');
});

test('built-in renderer: coverage matches geometry', () => {
  const r = renderSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="#000"/></svg>', { width: 100 });
  const ink = r.image.data.reduce((s, v, i) => (i % 4 === 3 ? s + v / 255 : s), 0);
  close(ink, Math.PI * 900, 15, 'circle pixels');
  const m = measureInk(r.image);
  assert.equal(m.components.parts, 1); assert.equal(m.components.holes, 0);
  const ringImg = renderSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${toD(ring(50, 50, 40, 12))}"/></svg>`, { width: 100 }).image;
  assert.equal(measureInk(ringImg).components.holes, 1, 'a ring has one hole');
});

test('curves: Hobby makes a circle, Catmull-Rom passes through points, squircle is G2', () => {
  const h = hobby([[100, 0], [0, 100], [-100, 0], [0, -100]], { closed: true });
  close(Math.hypot(h[0].segs[0].c1[0] - 100, h[0].segs[0].c1[1]), 55.23, 0.05, 'Hobby handle on a circle');
  const pts = [[0, 0], [10, 40], [60, 45], [70, 0]];
  const s = spline(pts);
  assert.deepEqual(s[0].segs.map((g) => g.p), pts.slice(1));
  const r = inspectPath(squircle(0, 0, 200, 200, 48, 0.6));
  assert.ok(r.joins.every((j) => j.kind === 'G2'), 'squircle joins are curvature-continuous');
  const kinked = inspectPath(parsePath('M0 0C10 0 20 10 30 10C40 10.5 50 12 60 20'));
  assert.ok(kinked.issues.some((i) => i.level === 'fail' && /kink/.test(i.what)), 'a 3-degree break is caught');
});

test('shapes drawn as fills have the right extent', () => {
  const b = bbox(arcBand(0, 0, 80, 20, 0, 360));
  close(b.w, 180, 0.01, 'full arc band outer diameter');
  const bb = bbox(bar([0, 0], [100, 0], 10, { cap: 'round' }));
  close(bb.w, 110, 0.01, 'round caps add half the width at each end');
});

test('patterns: every wallpaper group places its copies', () => {
  const motif = parsePath('M2 2L10 3L4 9Z');
  const counts = { p1: 1, p2: 2, pm: 2, p4: 4, p4m: 8, p6: 6, p6m: 12, cmm: 8 };
  for (const g of GROUPS) {
    const { paths } = wallpaper(motif, { group: g, cell: 40, w: 400, h: 400 });
    assert.ok(paths.length > 20, `${g} fills the area`);
  }
  for (const [g, n] of Object.entries(counts)) {
    const { paths } = wallpaper(motif, { group: g, cell: 40, w: 40, h: 40 });
    assert.ok(paths.length >= n, `${g} puts at least its ${n} symmetric copies in one cell (got ${paths.length})`);
  }
  assert.equal(truchet({ cols: 3, rows: 2, kind: 'arcs' }).length, 12);
});

test('dither: only palette colours, tone preserved in linear light', () => {
  const w = 64, h = 64, data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set([188, 188, 188, 255], i * 4); // sRGB 188 is about 50% linear light
  const out = dither({ w, h, data }, ['#000000', '#ffffff'], { method: 'floyd' });
  let white = 0;
  for (let i = 0; i < w * h; i++) { const v = out.data[i * 4]; assert.ok(v === 0 || v === 255); if (v === 255) white++; }
  close(white / (w * h), 0.5, 0.05, 'share of white pixels');
  assert.deepEqual(bayer(2), [[0.125, 0.625], [0.875, 0.375]]);
});

test('palette engine: rules hold, verdicts teach, boldness follows acceptance', () => {
  const m = E.freshModel();
  const list = E.generate(m, { seed: 3, pool: 120 });
  assert.ok(list.length >= 3);
  for (const p of list) assert.ok(E.passes(p).ok, `${p.id} passes the contrast rules`);
  const bold = E.fromHexes(['#ffffff', '#f5f5f5', '#e2e2e2', '#000000', '#5c5c5c', '#b300ff', '#ffffff']);
  assert.ok(bold.boldness > 0.9, 'white, electric violet and black is bold');
  const calm = E.fromHexes(['#141516', '#1c1d1f', '#2c2d30', '#ececea', '#a3a4a6', '#8fa3b0', '#101112']);
  assert.ok(calm.boldness < 0.4, 'grey-blue on charcoal is calm');
  const before = E.meanScore(m, E.vec(bold.features));
  for (let i = 0; i < 6; i++) E.recordVerdict(m, bold, 'ship');
  assert.ok(E.meanScore(m, E.vec(bold.features)) > before, 'shipping raises the score of similar palettes');
  assert.ok(m.bold.band > E.START_BAND, 'shipping bold palettes moves the frontier up');
  const m2 = E.freshModel();
  for (let i = 0; i < 6; i++) E.recordVerdict(m2, bold, 'reject', { why: 'too bold' });
  for (let i = 0; i < 4; i++) E.recordVerdict(m2, calm, 'ship');
  assert.ok(m2.bold.band < E.START_BAND, 'rejecting bold and shipping calm moves it down');
  assert.ok(E.tasteTerm(m2, bold) < 0 && E.tasteTerm(m2, calm) > 0, 'taste memory remembers both');
});
