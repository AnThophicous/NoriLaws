/* Nori runtime: layout, type setting, procedural art (one shared WebGL2 context), glass, viewer. No dependencies. */
(function () {
'use strict';
const D = document, W = window, N = W.__NORI = { t0: performance.now(), errors: [], notes: [], stats: { arts: 0, programs: 0 } };
const Q = (s, r = D) => Array.from(r.querySelectorAll(s));
const G = W.NORI_GLSL || { subj: {} };
const MODE = /capture/.test(location.hash) ? 'capture' : /sheet/.test(location.hash) ? 'sheet' : 'view';
const REDUCED = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
const vOpt = /v=(\d+)/.exec(location.hash);
D.addEventListener('DOMContentLoaded', () => { D.body.dataset.mode = MODE; });
const err = m => { N.errors.push(m); };

/* ---------- colour ---------- */
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
function hex2lab(h) {
  h = h.replace('#', ''); const r = lin(parseInt(h.slice(0, 2), 16)), g = lin(parseInt(h.slice(2, 4), 16)), b = lin(parseInt(h.slice(4, 6), 16));
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
}
function pal5(stops) {
  const L = stops.map(hex2lab), n = L.length, out = [];
  for (let i = 0; i < 5; i++) { const t = i / 4 * (n - 1), k = Math.min(Math.floor(t), n - 2), f = t - k; for (let c = 0; c < 3; c++) out.push(L[k][c] + (L[k + 1][c] - L[k][c]) * f); }
  return new Float32Array(out);
}
const relLum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const _cc = D.createElement('canvas'); _cc.width = _cc.height = 1; const _cx = _cc.getContext('2d', { willReadFrequently: true });
/* resolve a CSS colour (var(), color-mix() included) in the context of an element -> [r,g,b,a] in 0..1 */
function cssRGBA(el, expr) {
  const s = D.createElement('span'); s.style.color = expr; s.style.display = 'none'; el.appendChild(s); const c = getComputedStyle(s).color; s.remove();
  _cx.clearRect(0, 0, 1, 1); _cx.fillStyle = '#000'; _cx.fillStyle = c; _cx.fillRect(0, 0, 1, 1); const d = _cx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
}

/* ---------- type setting ---------- */
const cv = (c, x) => { if (x <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (x <= c[i][0]) { const [a, b] = [c[i - 1], c[i]]; return a[1] + (b[1] - a[1]) * (Math.log(x / a[0]) / Math.log(b[0] / a[0])); } return c[c.length - 1][1]; };
const TR = [[10, .03], [13, .016], [16, 0], [20, -.004], [28, -.013], [40, -.024], [64, -.034], [96, -.042], [160, -.05]];
const LD = [[16, 1.3], [28, 1.14], [40, 1.07], [64, 1.01], [96, .96], [160, .92]];
const LB = [[12, 1.5], [16, 1.58], [20, 1.5], [28, 1.35], [40, 1.2]];
function typeSet() {
  for (const e of Q('.n-canvas h1,.n-canvas h2,.n-canvas h3,.n-canvas h4,.n-w,.mv,.aa,.n-canvas p,.n-canvas small,.n-canvas label')) {
    const cs = getComputedStyle(e), fs = parseFloat(cs.fontSize), disp = /^(H1|H2|H3|H4)$/.test(e.tagName) || /\bn-w\b|\bmv\b|\baa\b/.test(e.className) ;
    const t = e.tagName === 'P' ? (fs >= 22 ? cv(TR, fs) * .6 : 0) : (/^(SMALL|LABEL)$/.test(e.tagName) ? cv(TR, fs) : cv(TR, fs));
    if (!e.style.letterSpacing && !e.classList.contains('n-caps')) e.style.letterSpacing = t.toFixed(4) + 'em';
    if (!e.style.lineHeight) e.style.lineHeight = (disp ? cv(LD, fs) : cv(LB, fs)).toFixed(3);
  }
}
function fitText() {
  for (const l of Q('.n-fl')) {
    const box = l.parentElement, cs = getComputedStyle(box), r = box.getBoundingClientRect(), k = r.width / (box.offsetWidth || 1) || 1;
    const cw = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (!cw) continue;
    l.style.fontSize = '100px';
    for (let i = 0; i < 2; i++) { const w = l.getBoundingClientRect().width / k; if (!w) break; l.style.fontSize = (parseFloat(l.style.fontSize) * cw / w).toFixed(2) + 'px'; }
  }
}
function layoutFrames() {
  for (const f of Q('.n-frame')) {
    const cs = getComputedStyle(f), dw = +f.dataset.dw, dh = +f.dataset.dh;
    const w = f.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = f.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    f.style.setProperty('--s', Math.max(.01, Math.min(w / dw, h / dh)).toFixed(5));
  }
}
function grain() {
  if (!D.querySelector('.n-glass')) return;
  const c = D.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d', { willReadFrequently: true }), id = x.createImageData(180, 180);
  let s = 1234567; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < id.data.length; i += 4) { const v = rnd() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  x.putImageData(id, 0, 0); D.documentElement.style.setProperty('--grain', 'url(' + c.toDataURL('image/png') + ')');
}

/* ---------- WebGL ---------- */
let GLc, gl, T1, FB, VAO, floatOK = false; const progs = {}, imgTex = {};
const RES = { drape: .6, petals: .95, dunes: .75, clouds: .8, hills: .9, sea: .8, orb: .85, arch: .9, bust: .95, city: .7, stone: .85, ribbons: .8, aurora: .85, mesh: .5, blur: .4, liquid: .6, radial: .5, bands: .9, banding: .95, volume: .5, image: 1 };
const BUDGET = 1.25e6;
function initGL() {
  try { GLc = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(16, 16) : D.createElement('canvas'); gl = GLc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, depth: false, stencil: false }); } catch (e) { gl = null; }
  if (!gl) { err('WebGL2 unavailable: art elements are drawn as flat palette colours'); return false; }
  floatOK = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  VAO = gl.createVertexArray(); gl.bindVertexArray(VAO);
  T1 = gl.createTexture(); FB = gl.createFramebuffer();
  return true;
}
const VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
function mk(type, src, label) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { err('shader ' + label + ': ' + (gl.getShaderInfoLog(s) || '').split('\n').filter(Boolean).slice(0, 2).join(' | ')); return null; } return s; }
function prog(key, fs) {
  if (key in progs) return progs[key];
  const a = mk(gl.VERTEX_SHADER, VS, key), b = mk(gl.FRAGMENT_SHADER, fs, key); let r = null;
  if (a && b) { const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (gl.getProgramParameter(p, gl.LINK_STATUS)) { r = { p, u: {} }; N.stats.programs++; } else err('link ' + key + ': ' + gl.getProgramInfoLog(p)); }
  return progs[key] = r;
}
const loc = (P, n) => (n in P.u) ? P.u[n] : (P.u[n] = gl.getUniformLocation(P.p, n));
const f1 = (P, n, v) => { const l = loc(P, n); if (l) gl.uniform1f(l, v); };
const f2 = (P, n, a, b) => { const l = loc(P, n); if (l) gl.uniform2f(l, a, b); };
const i1 = (P, n, v) => { const l = loc(P, n); if (l) gl.uniform1i(l, v); };
const insert = (src, defs) => src.replace('#version 300 es\n', '#version 300 es\n' + defs);
function subjProg(name) { const s = G.subj[name]; if (!s) { err('no shader for art "' + name + '"'); return null; } return prog('s:' + name, insert(G.common, '') + s + G.mainS); }
function treatProg(flags) { return prog('t:' + flags, insert(G.common, flags.split(',').filter(Boolean).map(f => '#define ' + f + '\n').join('')) + G.treat); }
function ensureT1(w, h) {
  gl.bindTexture(gl.TEXTURE_2D, T1); if (T1.w === w && T1.h === h) return; T1.w = w; T1.h = h;
  if (floatOK) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T1, 0);
}
function tex2d(unit, src, flipY) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, !!flipY); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
}
async function loadImage(key) {
  if (imgTex[key]) return imgTex[key];
  const uri = (W.NORI_IMG || {})[key]; if (!uri) { err('image "' + key + '" missing'); return null; }
  const im = new Image(); im.src = uri; try { await im.decode(); } catch (e) { err('image "' + key + '" could not be decoded'); return null; }
  const c = D.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
  return imgTex[key] = { c, a: im.naturalWidth / im.naturalHeight };
}
let glyphCache = {};
function glyphAtlas(chars, family) {
  const k = chars + family; if (glyphCache[k]) return glyphCache[k];
  const a = [...chars], cw = 40, ch = 64, c = D.createElement('canvas'); c.width = cw * a.length; c.height = ch; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, ch); x.fillStyle = '#fff'; x.font = '500 46px ' + family; x.textAlign = 'center'; x.textBaseline = 'middle';
  a.forEach((g, i) => x.fillText(g, i * cw + cw / 2, ch / 2 + 2));
  return glyphCache[k] = { c, n: a.length };
}
const sctx = (() => { const c = D.createElement('canvas'); c.width = c.height = 8; return c.getContext('2d', { willReadFrequently: true }); })();

async function renderArt(el, time) {
  const _t = performance.now();
  const spec = JSON.parse(el.dataset.art), r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  let c = el.querySelector(':scope > canvas.n-art'); if (!c) { c = D.createElement('canvas'); c.className = 'n-art'; c.setAttribute('aria-hidden', 'true'); el.insertBefore(c, el.firstChild); }
  const padC = spec.mo !== undefined ? spec.mo * .55 : spec.sp !== undefined ? Math.max(12, .09 * Math.max(r.width, r.height)) : 0;
  const dpr = Math.min(W.devicePixelRatio || 1, 2), q = Math.min(1, Math.sqrt(2.8e6 / ((r.width + 2 * padC) * (r.height + 2 * padC) * dpr * dpr)));
  const Wd = Math.max(2, Math.round((r.width + 2 * padC) * dpr * q)), Hd = Math.max(2, Math.round((r.height + 2 * padC) * dpr * q)), kpx = Wd / (r.width + 2 * padC);
  if (padC) { c.style.inset = -padC + 'px'; c.style.width = 'calc(100% + ' + 2 * padC + 'px)'; c.style.height = 'calc(100% + ' + 2 * padC + 'px)'; c.style.borderRadius = '0'; el.style.overflow = 'visible'; }
  const ctx = c.getContext('2d', { willReadFrequently: true }); if (c.width !== Wd || c.height !== Hd) { c.width = Wd; c.height = Hd; }
  const pal = pal5(spec.t);
  if (!gl) { const g = ctx.createLinearGradient(0, 0, Wd, Hd); g.addColorStop(0, spec.t[0]); g.addColorStop(1, spec.t[spec.t.length - 1]); ctx.fillStyle = g; ctx.fillRect(0, 0, Wd, Hd); return; }
  const name = spec.n, sp = subjProg(name); if (!sp) { ctx.fillStyle = spec.t[1] || '#444'; ctx.fillRect(0, 0, Wd, Hd); return; }
  N.markFn && N.markFn('pre-' + name);
  const res = Math.min(RES[name] || .8, Math.sqrt(BUDGET / (Wd * Hd))), rw = Math.max(16, Math.round(Wd * res)), rh = Math.max(16, Math.round(Hd * res));
  const grainAmt = spec.gr !== undefined ? spec.gr : .05;
  /* pass 1: subject -> float texture */
  ensureT1(rw, rh); gl.bindFramebuffer(gl.FRAMEBUFFER, FB); gl.viewport(0, 0, rw, rh); gl.useProgram(sp.p);
  f2(sp, 'uRes', rw, rh); f1(sp, 'uSeed', spec.s || 1); f1(sp, 'uTime', time); f1(sp, 'uZoom', spec.zm || 1); f1(sp, 'uLight', spec.li === undefined ? 125 : spec.li);
  f2(sp, 'uPan', ...(spec.pn || [0, 0])); f1(sp, 'uPad', padC * kpx * rw / Wd); f1(sp, 'uRad', (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) * kpx * rw / Wd); gl.uniform3fv(loc(sp, 'uPal[0]'), pal); f1(sp, 'uGrain', 0);
  let imgT = null;
  if (name === 'image') { const im = await loadImage(spec.src); if (!im) return; imgT = tex2d(3, im.c, true); i1(sp, 'uImg', 3); f1(sp, 'uImgA', im.a); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T1); }
  gl.drawArrays(gl.TRIANGLES, 0, 3); if (imgT) gl.deleteTexture(imgT); N.markFn && N.markFn('p1-' + name);
  /* pass 2: treatments + grain -> canvas */
  const fl = []; if (spec.mo !== undefined) fl.push('T_MOTION'); else if (spec.sp !== undefined) fl.push('T_SPIN');
  if (spec.cr !== undefined) fl.push('T_CREST'); if (spec.px !== undefined) fl.push('T_PIXEL'); if (spec.po !== undefined) fl.push('T_POSTER');
  if (spec.ht !== undefined) fl.push('T_HALFTONE'); else if (spec.dt !== undefined) fl.push('T_DITHER'); else if (spec.as !== undefined) fl.push('T_ASCII'); else if (spec.st !== undefined) fl.push('T_STRIPS');
  const tp = treatProg(fl.join(',')); if (!tp) return;
  GLc.width = Wd; GLc.height = Hd; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, Wd, Hd); gl.useProgram(tp.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T1); i1(tp, 'uTex', 0);
  f2(tp, 'uRes', Wd, Hd); f1(tp, 'uSeed', spec.s || 1); f1(tp, 'uTime', time); gl.uniform3fv(loc(tp, 'uPal[0]'), pal); f1(tp, 'uGrain', grainAmt);
  const k = kpx;
  f1(tp, 'uHt', (spec.ht || 8) * k); f1(tp, 'uAn', spec.an === undefined ? 45 : spec.an); f1(tp, 'uMo', (spec.mo || 0) * k); f1(tp, 'uMA', (spec.an === undefined ? 0 : spec.an) * Math.PI / 180);
  f1(tp, 'uSp', spec.sp || 0); f1(tp, 'uFr', spec.fr === undefined ? .5 : spec.fr); f1(tp, 'uCr', spec.cr === undefined ? .6 : spec.cr); f1(tp, 'uPx', (spec.px || 10) * k);
  f1(tp, 'uAs', (spec.as || 10) * k); f1(tp, 'uSt', (spec.st || 14) * k); f1(tp, 'uPo', spec.po || 4); f1(tp, 'uInk', spec.ink || 3); f1(tp, 'uNeg', spec.ng ? 1 : 0);
  i1(tp, 'uDt', { bayer2: 0, bayer4: 1, bayer8: 2, noise: 3 }[spec.dt] ?? 1);
  if (spec.as !== undefined || spec.st !== undefined) {
    const mono = getComputedStyle(el).getPropertyValue('--fm') || 'monospace'; const ga = glyphAtlas(spec.gl || (spec.st !== undefined ? '+-=/\\|:.<>' : ' .:-=+*#%@'), mono);
    const t = tex2d(2, ga.c, false); i1(tp, 'uGly', 2); f1(tp, 'uGlyN', ga.n); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T1);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteTexture(t);
  } else gl.drawArrays(gl.TRIANGLES, 0, 3);
  N.markFn && N.markFn('p2-' + name); ctx.clearRect(0, 0, Wd, Hd); ctx.drawImage(GLc, 0, 0); N.markFn && N.markFn('blit-' + name);
  N.stats.arts++; (N.prof = N.prof || []).push(name + ' ' + rw + 'x' + rh + ' ' + Math.round(performance.now() - _t) + 'ms');
  /* auto text colour from the measured luminance of the art */
  if (!el.style.getPropertyValue('--fg') && !el.hasAttribute('data-fgset')) {
    sctx.imageSmoothingQuality = 'high'; sctx.clearRect(0, 0, 8, 8); sctx.drawImage(c, 0, 0, 8, 8); const d = sctx.getImageData(0, 0, 8, 8).data; let s = 0;
    for (let i = 0; i < d.length; i += 4) s += relLum(d[i], d[i + 1], d[i + 2]);
    const L = s / 64; el.dataset.lum = L.toFixed(3);
    if (L > .22) { el.style.setProperty('--fg', 'var(--ink)'); el.style.setProperty('--on', 'var(--paper)'); } else { el.style.setProperty('--fg', 'var(--paper)'); el.style.setProperty('--on', 'var(--ink)'); }
  }
}
async function renderFlute(el) {
  const host = el.parentElement && el.parentElement.closest('.n-ah:not(.n-glass)'), back = host && host.querySelector(':scope > canvas.n-art');
  const rib0 = +(el.dataset.ribs || 36);
  el.style.setProperty('--rib', rib0 + 'px');
  if (!gl || !back || !back.width) { el.classList.add('nogl'); N.errors.push('glass flute at line ' + (el.dataset.l || '?') + ' has no art behind it: CSS fallback used (put art= on the parent)'); return; }
  const r = el.getBoundingClientRect(), br = host.getBoundingClientRect(); if (r.width < 2) return;
  let c = el.querySelector(':scope > canvas.n-art'); if (!c) { c = D.createElement('canvas'); c.className = 'n-art'; el.insertBefore(c, el.firstChild); }
  const k = Math.min(1, back.width / br.width), Wd = Math.max(2, Math.round(r.width * k)), Hd = Math.max(2, Math.round(r.height * k)); c.width = Wd; c.height = Hd;
  const P = prog('glass', insert(G.common, '') + G.glass); if (!P) return;
  GLc.width = Wd; GLc.height = Hd; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, Wd, Hd); gl.useProgram(P.p);
  const t = tex2d(1, back, false); i1(P, 'uBack', 1);
  f2(P, 'uRes', Wd, Hd); f1(P, 'uSeed', 3); gl.uniform4f(loc(P, 'uRect'), (r.left - br.left) / br.width, (r.top - br.top) / br.height, r.width / br.width, r.height / br.height);
  f1(P, 'uRib', rib0 * k); const tn = cssRGBA(el, 'var(--tint, rgb(255 255 255 / .06))');
  gl.uniform4f(loc(P, 'uTint'), tn[0], tn[1], tn[2], Math.min(.85, tn[3])); f1(P, 'uStr', 2.4);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.deleteTexture(t);
  const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.clearRect(0, 0, Wd, Hd); ctx.drawImage(GLc, 0, 0);
}
async function paintArts(root, time) {
  const arts = Q('[data-art]', root).filter(e => e.getClientRects().length);
  N.markFn && N.markFn('paint0');
  let ai = 0; for (const e of arts) { try { await renderArt(e, time); } catch (x) { err('art at line ' + (e.dataset.l || '?') + ': ' + x.message); } N.markFn && N.markFn('art' + (ai++)); }
  for (const e of Q('.n-flute', root).filter(e => e.getClientRects().length)) { try { await renderFlute(e); } catch (x) { err('flute at line ' + (e.dataset.l || '?') + ': ' + x.message); } }
}

/* ---------- variants + viewer ---------- */
const vs = () => Q('.n-v');
let cur = 0, view = { x: 0, y: 0, s: 1 };
function sizeOf(v) { const c = v.querySelector('.n-canvas'); return [c.offsetWidth, c.offsetHeight]; }
function fitView() { const st = D.querySelector('.n-stage'), [w, h] = sizeOf(vs()[cur]); const s = Math.min((st.clientWidth - 96) / w, (st.clientHeight - 150) / h, 1.6); view = { s, x: (st.clientWidth - w * s) / 2, y: (st.clientHeight - h * s) / 2 - 22 }; applyView(); }
function applyView() { D.querySelector('.n-world').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.s})`; const z = D.querySelector('.n-hud .z'); if (z) z.textContent = Math.round(view.s * 100) + '%'; }
async function show(i, first) {
  const all = vs(); if (!all.length) return; cur = Math.max(0, Math.min(all.length - 1, i));
  all.forEach((v, k) => v.classList.toggle('on', MODE === 'sheet' || k === cur));
  Q('.n-hud .vb').forEach((b, k) => b.classList.toggle('on', k === cur));
  if (!all[cur].dataset.done) { all[cur].dataset.done = 1; await prep(all[cur]); }
  if (MODE === 'view') { if (first) fitView(); else { const [w, h] = sizeOf(all[cur]); applyView(); } history.replaceState(null, '', '#v=' + (cur + 1)); }
}
async function prep(root) {
  layoutFrames(); typeSet(); fitText(); typeSet(); fitText(); layoutFrames(); N.markFn && N.markFn('layout');
  await paintArts(root, 0); N.markFn && N.markFn('arts');
  if (Q('[data-art][data-live]', root).length || Q('[data-art]', root).some(e => JSON.parse(e.dataset.art).live)) startLive(root);
}
let liveRoots = new Set();
function startLive(root) {
  if (REDUCED || MODE !== 'view' || liveRoots.has(root)) return; liveRoots.add(root);
  const arts = Q('[data-art]', root).filter(e => JSON.parse(e.dataset.art).live); if (!arts.length) return;
  let last = 0; const tick = async t => { if (t - last > 41 && D.visibilityState === 'visible' && root.classList.contains('on')) { last = t; for (const e of arts) await renderArt(e, t / 1000); } requestAnimationFrame(tick); }; requestAnimationFrame(tick);
}
function buildHud() {
  const all = vs(), h = D.createElement('div'); h.className = 'n-hud';
  all.forEach((v, i) => { if (all.length > 1) { const b = D.createElement('button'); b.className = 'vb'; b.textContent = (i + 1) + ' ' + (v.dataset.name || ''); b.onclick = () => show(i, true); h.appendChild(b); } });
  const mk = (t, f, cls) => { const b = D.createElement('button'); b.textContent = t; b.onclick = f; if (cls) b.className = cls; h.appendChild(b); return b; };
  mk('Fit', fitView); const z = D.createElement('span'); z.className = 'z'; h.appendChild(z); mk('Notes (N)', toggleNotes, 'nb');
  D.body.appendChild(h);
}
function viewer() {
  const st = D.querySelector('.n-stage'); let drag = null;
  st.addEventListener('wheel', e => { e.preventDefault(); const f = Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018)), ns = Math.max(.08, Math.min(6, view.s * f)); view.x = e.clientX - (e.clientX - view.x) * ns / view.s; view.y = e.clientY - (e.clientY - view.y) * ns / view.s; view.s = ns; applyView(); }, { passive: false });
  st.addEventListener('pointerdown', e => { if (noting || e.target.closest('.n-note,.n-hud')) return; drag = { x: e.clientX - view.x, y: e.clientY - view.y }; st.classList.add('drag'); st.setPointerCapture(e.pointerId); });
  st.addEventListener('pointermove', e => { if (drag) { view.x = e.clientX - drag.x; view.y = e.clientY - drag.y; applyView(); } });
  st.addEventListener('pointerup', () => { drag = null; st.classList.remove('drag'); });
  st.addEventListener('dblclick', e => { if (!noting) fitView(); });
  W.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('textarea')) { if (e.key === 'Escape') closeNote(); return; }
    if (/^[1-9]$/.test(e.key)) { show(+e.key - 1, true); } else if (e.key === '0' || e.key === 'f') fitView();
    else if (e.key === '+' || e.key === '=') { view.s *= 1.2; applyView(); } else if (e.key === '-') { view.s /= 1.2; applyView(); } else if (e.key === 'n' || e.key === 'N') toggleNotes();
  });
  W.addEventListener('resize', () => { if (MODE === 'view') fitView(); });
  buildHud();
}
/* notes */
let noting = false, pinEl = null, noteBox = null;
function toggleNotes() { noting = !noting; D.body.classList.toggle('noting', noting); const b = D.querySelector('.n-hud .nb'); if (b) b.classList.toggle('on', noting); if (!noting) closeNote(); }
function pathOf(e) {
  const v = e.closest('.n-v'); const parts = []; let n = e;
  while (n && n !== v) { if (n.id) { parts.unshift('#' + n.id); break; } const sib = n.parentElement ? Array.from(n.parentElement.children).filter(x => x.tagName === n.tagName) : [n]; const tag = (n.className && /n-(\w+)/.exec(n.className) || [0, n.tagName.toLowerCase()])[1]; parts.unshift(tag + (sib.length > 1 ? '[' + (sib.indexOf(n) + 1) + ']' : '')); n = n.parentElement; }
  return (v ? 'v' + ((+v.dataset.n) || 1) + ' ' : '') + parts.join('>');
}
function closeNote() { if (noteBox) noteBox.remove(), noteBox = null; if (pinEl) pinEl.remove(), pinEl = null; }
function noteClick(e) {
  if (!noting || e.target.closest('.n-hud,.n-note')) return; e.preventDefault(); e.stopPropagation(); closeNote();
  const t = e.target.closest('[data-l],.n-canvas'); if (!t) return; const r = t.getBoundingClientRect();
  pinEl = D.createElement('div'); pinEl.className = 'n-pin'; Object.assign(pinEl.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); D.body.appendChild(pinEl);
  const label = (t.id ? '#' + t.id : pathOf(t)), line = t.dataset.l || '', text = (t.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  noteBox = D.createElement('div'); noteBox.className = 'n-note'; noteBox.style.left = Math.min(W.innerWidth - 320, Math.max(8, e.clientX + 12)) + 'px'; noteBox.style.top = Math.min(W.innerHeight - 190, Math.max(8, e.clientY + 12)) + 'px';
  noteBox.innerHTML = '<small></small><textarea placeholder="Note for this element (Enter to save, Esc to cancel)"></textarea><div><button class="x">Cancel</button><button class="go">Save</button></div>';
  noteBox.querySelector('small').textContent = label + (line ? ' (line ' + line + ')' : ''); D.body.appendChild(noteBox);
  const ta = noteBox.querySelector('textarea'); ta.focus();
  const send = async () => {
    const note = ta.value.trim(); if (!note) return closeNote(); const body = { id: t.id || '', path: pathOf(t), line, text, note };
    try { if (W.NORI_SERVE) { const r = await fetch('/__note', { method: 'POST', headers: { 'content-type': 'application/json', 'x-nori-token': W.NORI_SERVE }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(await r.text()); }
      else { const l = (body.id ? '#' + body.id : body.path) + ' :: ' + body.text + ' :: ' + body.note; N.notes.push(l); try { navigator.clipboard.writeText(N.notes.join('\n')); } catch (x) {} } closeNote(); toast(W.NORI_SERVE ? 'Note saved' : 'Note copied (' + N.notes.length + ')'); }
    catch (x) { toast('Note failed: ' + x.message); }
  };
  noteBox.querySelector('.go').onclick = send; noteBox.querySelector('.x').onclick = closeNote;
  ta.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(); } };
}
function toast(m) { const t = D.createElement('div'); t.className = 'n-note'; t.style.cssText += ';left:50%;top:18px;width:auto;translate:-50% 0;padding:8px 16px'; t.textContent = m; D.body.appendChild(t); setTimeout(() => t.remove(), 1800); }

/* ---------- boot ---------- */
async function boot() {
  try {
    if (D.fonts) { await D.fonts.ready; await Promise.all(Array.from(D.fonts).map(f => f.load().catch(() => {}))); await D.fonts.ready; }
    N.tf = Math.round(performance.now() - N.t0); N.mk = {}; const mark = k => { N.mk[k] = Math.round(performance.now() - N.t0); }; N.markFn = mark; grain(); mark('grain'); initGL(); mark('gl');
    const all = vs(); const want = vOpt ? +vOpt[1] - 1 : 0;
    if (MODE === 'sheet') { const n = all.length, cols = n <= 3 ? n : n === 4 ? 2 : 3; D.querySelector('.n-world').style.gridTemplateColumns = `repeat(${cols},max-content)`; all.forEach((v, i) => { v.dataset.label = (i + 1) + '  ' + (v.dataset.name || ''); }); for (let i = 0; i < n; i++) { all[i].classList.add('on'); all[i].dataset.done = 1; await prep(all[i]); } }
    else { if (MODE === 'view') viewer(); await show(want, true); }
    if (MODE === 'view') D.addEventListener('click', noteClick, true);
    N.ms = Math.round(performance.now() - N.t0); D.documentElement.dataset.ready = '1';
  } catch (e) { err('runtime: ' + e.message); N.ms = Math.round(performance.now() - N.t0); D.documentElement.dataset.ready = 'err'; }
  N.glInfo = gl ? 'webgl2' + (floatOK ? '+f16' : '') : 'none';
}
if (W.NORI_SERVE) { try { const es = new EventSource('/__events'); es.onmessage = () => location.reload(); } catch (e) {} }
N.ready = (D.readyState === 'loading' ? new Promise(r => D.addEventListener('DOMContentLoaded', r)) : Promise.resolve()).then(boot);
})();
