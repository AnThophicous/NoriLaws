// SVG to pixels without any dependency: an XML reader, the cascade (presentation attributes, <style> with simple
// selectors, style=""), shapes, paths, transforms, use/symbol, linear and radial gradients, patterns, clip paths,
// luminance masks, group opacity, strokes with dashes. Text is drawn as grey bars ("greeked"), because there are no
// fonts here; filters and <image> are skipped. Every approximation is reported in warnings, never hidden.
import { parseColor } from './color.mjs';
import { I, mul, apply, invert, parseTransform, parsePath, rectPath, ellipsePath, polyPath, flatten, bbox, transformPath, translate, scale } from './path.mjs';
import { Canvas, coverage, strokePolygons, dashPolylines } from './raster.mjs';

/* ---------------------------------------------------------------- XML */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e] ?? m));

export function parseXml(src) {
  const root = { tag: '#root', attrs: {}, children: [] }, stack = [root];
  const re = /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<![^>]*>|<\?[\s\S]*?\?>|<\/\s*([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    const top = stack.at(-1);
    if (m[1] !== undefined) top.children.push({ tag: '#text', text: m[1] });
    else if (m[2]) { while (stack.length > 1 && stack.pop().tag !== m[2]); }
    else if (m[3]) {
      const attrs = {};
      const are = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
      let a;
      while ((a = are.exec(m[4]))) attrs[a[1]] = decode(a[2] ?? a[3]);
      const el = { tag: m[3].replace(/^svg:/, ''), attrs, children: [] };
      top.children.push(el);
      if (!m[5]) stack.push(el);
    } else if (m[6] !== undefined && m[6].trim()) top.children.push({ tag: '#text', text: decode(m[6]) });
  }
  return root;
}

/* ---------------------------------------------------------------- CSS */
const INHERITED = new Set(['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin',
  'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'color', 'font-size', 'font-family', 'font-weight', 'text-anchor', 'visibility', 'clip-rule', 'letter-spacing']);
const PROPS = new Set([...INHERITED, 'opacity', 'clip-path', 'mask', 'display', 'stop-color', 'stop-opacity', 'filter', 'transform', 'mix-blend-mode', 'paint-order']);

function parseDecls(s) {
  const out = {};
  for (const part of String(s).split(';')) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const k = part.slice(0, i).trim().toLowerCase(), v = part.slice(i + 1).replace(/!important/, '').trim();
    if (k) out[k] = v;
  }
  return out;
}
function parseSheet(text, warn) {
  const rules = [];
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(clean))) {
    const decls = parseDecls(m[2]);
    for (const sel of m[1].split(',').map((s) => s.trim()).filter(Boolean)) {
      const sm = /^([a-zA-Z][\w-]*)?((?:\.[\w-]+)*)(#[\w-]+)?((?:\.[\w-]+)*)$/.exec(sel);
      if (!sm || sel.startsWith('@')) { warn(`<style> selector "${sel}" is not supported by the built-in renderer (only tag, .class, #id)`); continue; }
      const classes = (sm[2] + sm[4]).split('.').filter(Boolean);
      const id = sm[3] ? sm[3].slice(1) : null, tag = sm[1] || null;
      rules.push({ tag, classes, id, spec: (id ? 100 : 0) + classes.length * 10 + (tag ? 1 : 0), decls, order: rules.length });
    }
  }
  return rules;
}
const matches = (r, el) => (!r.tag || r.tag === el.tag) && (!r.id || r.id === el.attrs.id) && r.classes.every((c) => (el.attrs.class || '').split(/\s+/).includes(c));

/* ---------------------------------------------------------------- render */
const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const UNIT = { px: 1, pt: 4 / 3, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 };

export function renderSvg(src, opts = {}) {
  const warnings = new Set(), warn = (m) => warnings.add(m);
  const doc = parseXml(src);
  const svg = findFirst(doc, 'svg');
  if (!svg) throw new Error('no <svg> element found');
  const byId = new Map();
  const sheet = [];
  walk(doc, (el) => {
    if (el.attrs?.id) byId.set(el.attrs.id, el);
    if (el.tag === 'style') sheet.push(...parseSheet(el.children.filter((c) => c.tag === '#text').map((c) => c.text).join(''), warn));
  });
  sheet.sort((a, b) => a.spec - b.spec || a.order - b.order);

  const vb = (svg.attrs.viewBox || '').split(/[\s,]+/).filter(Boolean).map(Number);
  const len = (v, ref) => { if (v == null || v === 'auto') return null; const m = /^([-+\d.e]+)(%|px|pt|pc|mm|cm|in|em)?$/.exec(String(v).trim()); if (!m) return null; const n = Number(m[1]); return m[2] === '%' ? (n / 100) * ref : m[2] === 'em' ? n * 16 : n * (UNIT[m[2]] || 1); };
  let docW = len(svg.attrs.width, vb[2] || 300), docH = len(svg.attrs.height, vb[3] || 150);
  if (vb.length === 4) { if (docW == null && docH == null) { docW = vb[2]; docH = vb[3]; } else if (docW == null) docW = (docH * vb[2]) / vb[3]; else if (docH == null) docH = (docW * vb[3]) / vb[2]; }
  docW ??= 300; docH ??= 150;
  let W = Math.round(opts.width || (opts.height ? (opts.height * docW) / docH : docW)), H = Math.round(opts.height || (W * docH) / docW);
  W = Math.max(1, W); H = Math.max(1, H);
  const viewport = { w: vb.length === 4 ? vb[2] : docW, h: vb.length === 4 ? vb[3] : docH };
  const rootM = viewBoxTransform(vb.length === 4 ? vb : [0, 0, docW, docH], W, H, svg.attrs.preserveAspectRatio);

  const canvas = new Canvas(W, H);
  const tol = 0.2;

  function style(el, parent) {
    const s = {};
    for (const k of INHERITED) if (parent[k] !== undefined) s[k] = parent[k];
    for (const [k, v] of Object.entries(el.attrs)) if (PROPS.has(k)) s[k] = v;
    for (const r of sheet) if (matches(r, el)) Object.assign(s, filterProps(r.decls));
    if (el.attrs.style) Object.assign(s, filterProps(parseDecls(el.attrs.style)));
    for (const [k, v] of Object.entries(s)) if (v === 'inherit') s[k] = parent[k];
    return s;
  }
  function filterProps(d) { const o = {}; for (const [k, v] of Object.entries(d)) if (PROPS.has(k)) o[k] = v; else if (k !== 'font' && !k.startsWith('-')) warn(`CSS property "${k}" ignored by the built-in renderer`); return o; }

  function shapeOf(el, st) {
    const a = el.attrs, L = (k, ref = viewport.w) => len(a[k], ref) ?? 0;
    switch (el.tag) {
      case 'path': try { return parsePath(a.d || ''); } catch (e) { warn(`path ${a.id ? '#' + a.id + ' ' : ''}skipped: ${e.message}`); return []; }
      case 'rect': { const w = L('width'), h = L('height', viewport.h); if (w <= 0 || h <= 0) return []; let rx = len(a.rx, viewport.w), ry = len(a.ry, viewport.h); rx ??= ry ?? 0; ry ??= rx; return rectPath(L('x'), L('y', viewport.h), w, h, rx, ry); }
      case 'circle': { const r = L('r'); return r > 0 ? ellipsePath(L('cx'), L('cy', viewport.h), r, r) : []; }
      case 'ellipse': { let rx = len(a.rx, viewport.w), ry = len(a.ry, viewport.h); rx ??= ry; ry ??= rx; return rx > 0 && ry > 0 ? ellipsePath(L('cx'), L('cy', viewport.h), rx, ry) : []; }
      case 'line': return polyPath([[L('x1'), L('y1', viewport.h)], [L('x2'), L('y2', viewport.h)]], false);
      case 'polyline': case 'polygon': { const v = (a.points || '').split(/[\s,]+/).filter(Boolean).map(Number), pts = []; for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]); return polyPath(pts, el.tag === 'polygon'); }
      default: return null;
    }
  }

  function paintOf(value, st, el, M, shapeBox, opacityKey) {
    if (!value || value === 'none') return null;
    const op = clamp(num(st[opacityKey], 1));
    const u = /^url\(\s*['"]?#([^'")]+)['"]?\s*\)\s*(.*)$/.exec(value);
    if (u) {
      const ref = byId.get(u[1]);
      if (!ref) { const fb = u[2] && parseColor(u[2] === 'currentColor' ? st.color : u[2]); if (!fb) warn(`paint server #${u[1]} not found`); return fb ? { color: [fb[0], fb[1], fb[2], fb[3] * op] } : null; }
      if (ref.tag === 'linearGradient' || ref.tag === 'radialGradient') return { fn: gradient(ref, M, shapeBox, op) };
      if (ref.tag === 'pattern') return { fn: pattern(ref, M, shapeBox, op) };
      warn(`paint server <${ref.tag}> not supported`); return null;
    }
    const c = parseColor(value === 'currentColor' ? st.color || 'black' : value);
    if (!c) { warn(`colour "${value}" not understood`); return null; }
    return { color: [c[0], c[1], c[2], c[3] * op] };
  }

  function gradAttr(el, k) { let e = el; for (let i = 0; e && i < 8; i++) { if (e.attrs[k] != null) return e.attrs[k]; const h = e.attrs.href || e.attrs['xlink:href']; e = h ? byId.get(h.slice(1)) : null; } return undefined; }
  function gradStops(el) {
    let e = el;
    for (let i = 0; e && i < 8; i++) {
      const stops = e.children.filter((c) => c.tag === 'stop');
      if (stops.length) {
        let last = 0;
        return stops.map((s) => {
          const st = { ...(s.attrs.style ? parseDecls(s.attrs.style) : {}) };
          const raw = s.attrs.offset ?? '0', off = String(raw).endsWith('%') ? parseFloat(raw) / 100 : num(raw);
          last = Math.max(last, clamp(off));
          const c = parseColor(st['stop-color'] ?? s.attrs['stop-color'] ?? 'black') || [0, 0, 0, 1];
          return { t: last, c: [c[0], c[1], c[2], c[3] * clamp(num(st['stop-opacity'] ?? s.attrs['stop-opacity'], 1))] };
        });
      }
      const h = e.attrs.href || e.attrs['xlink:href']; e = h ? byId.get(h.slice(1)) : null;
    }
    return [];
  }
  function gradient(el, M, box, op) {
    const stops = gradStops(el);
    if (!stops.length) return () => null;
    const units = gradAttr(el, 'gradientUnits') || 'objectBoundingBox';
    const spread = gradAttr(el, 'spreadMethod') || 'pad';
    let G = M;
    if (units === 'objectBoundingBox') { if (!box || !box.w || !box.h) return () => null; G = mul(G, [box.w, 0, 0, box.h, box.x, box.y]); }
    G = mul(G, parseTransform(gradAttr(el, 'gradientTransform')));
    const inv = invert(G);
    if (!inv) return () => null;
    const P = (k, d) => { const v = gradAttr(el, k); if (v == null) return d; return String(v).endsWith('%') ? parseFloat(v) / 100 * (units === 'objectBoundingBox' ? 1 : k.match(/^(x|cx|fx|r)/) ? viewport.w : viewport.h) : num(v, d); };
    const colorAt = (t) => {
      if (spread === 'repeat') t = t - Math.floor(t); else if (spread === 'reflect') { t = Math.abs(t) % 2; if (t > 1) t = 2 - t; } else t = clamp(t);
      if (t <= stops[0].t) return stops[0].c;
      for (let i = 1; i < stops.length; i++) if (t <= stops[i].t) { const a = stops[i - 1], b = stops[i], k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1; return a.c.map((v, j) => v + (b.c[j] - v) * k); }
      return stops.at(-1).c;
    };
    const withOp = (c) => [c[0], c[1], c[2], c[3] * op];
    if (el.tag === 'linearGradient') {
      const x1 = P('x1', 0), y1 = P('y1', 0), x2 = P('x2', units === 'objectBoundingBox' ? 1 : viewport.w), y2 = P('y2', 0), dx = x2 - x1, dy = y2 - y1, dd = dx * dx + dy * dy || 1;
      return (x, y) => { const [u, v] = apply(inv, [x, y]); return withOp(colorAt(((u - x1) * dx + (v - y1) * dy) / dd)); };
    }
    const half = units === 'objectBoundingBox' ? 0.5 : null;
    const cx = P('cx', half ?? viewport.w / 2), cy = P('cy', half ?? viewport.h / 2), r = P('r', half ?? Math.hypot(viewport.w, viewport.h) / Math.SQRT2 / 2);
    const fx = P('fx', cx), fy = P('fy', cy), dx = cx - fx, dy = cy - fy, a = dx * dx + dy * dy - r * r;
    return (x, y) => {
      const [u, v] = apply(inv, [x, y]), qx = u - fx, qy = v - fy, b = qx * dx + qy * dy, c = qx * qx + qy * qy;
      let t;
      if (Math.abs(a) < 1e-12) t = b ? c / (2 * b) : 0;
      else { const disc = b * b - a * c; if (disc < 0) return null; t = (b - Math.sqrt(disc)) / a; if (t < 0) t = (b + Math.sqrt(disc)) / a; }
      return withOp(colorAt(t));
    };
  }
  function pattern(el, M, box, op) {
    const A = (k) => { let e = el; for (let i = 0; e && i < 8; i++) { if (e.attrs[k] != null) return e.attrs[k]; const h = e.attrs.href || e.attrs['xlink:href']; e = h ? byId.get(h.slice(1)) : null; } return undefined; };
    let src = el;
    for (let i = 0; src && !src.children.some((c) => c.tag !== '#text') && i < 8; i++) { const h = src.attrs.href || src.attrs['xlink:href']; src = h ? byId.get(h.slice(1)) : null; }
    const units = A('patternUnits') || 'objectBoundingBox', cunits = A('patternContentUnits') || 'userSpaceOnUse';
    let x = num(A('x')), y = num(A('y')), w = num(A('width')), h = num(A('height'));
    if (units === 'objectBoundingBox') { if (!box) return () => null; x = box.x + x * box.w; y = box.y + y * box.h; w *= box.w; h *= box.h; }
    if (w <= 0 || h <= 0 || !src) return () => null;
    const P = mul(M, parseTransform(A('patternTransform')));
    const s = Math.max(0.05, Math.sqrt(Math.abs(P[0] * P[3] - P[1] * P[2])));
    const tw = Math.max(1, Math.min(2048, Math.ceil(w * s))), th = Math.max(1, Math.min(2048, Math.ceil(h * s)));
    const tile = new Canvas(tw, th);
    let content = scale(tw / w, th / h);
    const pvb = (A('viewBox') || '').split(/[\s,]+/).filter(Boolean).map(Number);
    if (pvb.length === 4) content = mul(content, viewBoxTransform(pvb, w, h, A('preserveAspectRatio')));
    else if (cunits === 'objectBoundingBox' && box) content = mul(content, [box.w, 0, 0, box.h, 0, 0]);
    for (const c of src.children) draw(c, tile, content, rootStyle(), 0);
    const inv = invert(P);
    if (!inv) return () => null;
    const px = tile.px;
    return (X, Y) => {
      const [u, v] = apply(inv, [X, Y]);
      const fx = (((u - x) % w) + w) % w * (tw / w), fy = (((v - y) % h) + h) % h * (th / h);
      const ix = Math.min(tw - 1, Math.floor(fx)), iy = Math.min(th - 1, Math.floor(fy)), o = (iy * tw + ix) * 4, a = px[o + 3];
      if (a <= 0) return null;
      return [px[o] / a, px[o + 1] / a, px[o + 2] / a, a * op];
    };
  }

  function clipMask(id, M, box) {
    const el = byId.get(id);
    if (!el || el.tag !== 'clipPath') { warn(`clip-path #${id} not found`); return null; }
    let C = M;
    if (el.attrs.clipPathUnits === 'objectBoundingBox' && box) C = mul(C, [box.w, 0, 0, box.h, box.x, box.y]);
    C = mul(C, parseTransform(el.attrs.transform));
    const layer = new Canvas(W, H);
    for (const c of el.children) {
      if (c.tag === '#text') continue;
      const st = style(c, rootStyle());
      const target = c.tag === 'use' ? resolveUse(c) : null;
      const node = target ? target.el : c, NM = mul(C, mul(parseTransform(c.attrs.transform), target ? target.m : I));
      const shape = shapeOf(node, st);
      if (!shape) { if (node.tag === 'text') warn('text inside a clipPath is ignored by the built-in renderer'); continue; }
      const polys = flatten(transformPath(shape, NM), tol);
      layer.fill(coverage(polys.map((p) => ({ pts: p.pts })), st['clip-rule'] || 'nonzero', W, H), [1, 1, 1, 1]);
    }
    const m = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) m[i] = layer.px[i * 4 + 3];
    return m;
  }
  function lumMask(id, M, box) {
    const el = byId.get(id);
    if (!el || el.tag !== 'mask') { warn(`mask #${id} not found`); return null; }
    let C = M;
    if (el.attrs.maskContentUnits === 'objectBoundingBox' && box) C = mul(C, [box.w, 0, 0, box.h, box.x, box.y]);
    const layer = new Canvas(W, H);
    for (const c of el.children) draw(c, layer, C, rootStyle(), 0);
    const m = new Float32Array(W * H), p = layer.px;
    const type = el.attrs['mask-type'] || parseDecls(el.attrs.style || '')['mask-type'];
    for (let i = 0; i < W * H; i++) m[i] = type === 'alpha' ? p[i * 4 + 3] : 0.2125 * p[i * 4] + 0.7154 * p[i * 4 + 1] + 0.0721 * p[i * 4 + 2];
    return m;
  }
  function resolveUse(el) {
    const h = el.attrs.href || el.attrs['xlink:href'];
    const target = h && byId.get(h.slice(1));
    if (!target) { warn(`<use> target ${h} not found`); return null; }
    let m = translate(num(el.attrs.x), num(el.attrs.y));
    if ((target.tag === 'symbol' || target.tag === 'svg') && target.attrs.viewBox) {
      const v = target.attrs.viewBox.split(/[\s,]+/).map(Number);
      m = mul(m, viewBoxTransform(v, num(el.attrs.width, v[2]), num(el.attrs.height, v[3]), target.attrs.preserveAspectRatio));
    }
    return { el: target, m };
  }

  const rootStyle = () => ({ fill: 'black', 'font-size': '16', color: 'black' });

  function draw(el, target, M, parentStyle, depth) {
    if (el.tag === '#text' || depth > 40) return;
    const SKIP = ['defs', 'clipPath', 'mask', 'linearGradient', 'radialGradient', 'pattern', 'symbol', 'style', 'title', 'desc', 'metadata', 'marker', 'filter', 'script'];
    if (SKIP.includes(el.tag)) return;
    const st = style(el, parentStyle);
    if (st.display === 'none') return;
    let NM = mul(M, parseTransform(st.transform || el.attrs.transform));
    if (st.filter && st.filter !== 'none') warn('filters are skipped by the built-in renderer (blur, shadow, turbulence)');
    if (st['mix-blend-mode'] && st['mix-blend-mode'] !== 'normal') warn('mix-blend-mode is drawn as normal by the built-in renderer');
    const opacity = clamp(num(st.opacity, 1));
    if (opacity <= 0) return;

    let children = null, shape = null, box = null;
    if (el.tag === 'g' || el.tag === 'a' || el.tag === 'switch') children = el.children;
    else if (el.tag === 'svg') {
      const v = (el.attrs.viewBox || '').split(/[\s,]+/).filter(Boolean).map(Number);
      if (el !== svg) { NM = mul(NM, translate(num(el.attrs.x), num(el.attrs.y))); if (v.length === 4) NM = mul(NM, viewBoxTransform(v, len(el.attrs.width, viewport.w) ?? v[2], len(el.attrs.height, viewport.h) ?? v[3], el.attrs.preserveAspectRatio)); }
      children = el.children;
    } else if (el.tag === 'use') {
      const r = resolveUse(el);
      if (!r) return;
      NM = mul(NM, r.m);
      children = r.el.tag === 'symbol' || r.el.tag === 'svg' ? r.el.children : [r.el];
    } else if (el.tag === 'text') { return drawText(el, target, NM, st, opacity); }
    else if (el.tag === 'image') { warn('<image> is skipped by the built-in renderer'); return; }
    else if (el.tag === 'foreignObject') { warn('<foreignObject> is skipped by the built-in renderer'); return; }
    else { shape = shapeOf(el, st); if (!shape) { if (!['tspan', 'textPath'].includes(el.tag)) warn(`<${el.tag}> is not drawn by the built-in renderer`); return; } }

    if (shape) box = bbox(shape);
    else if (children) box = groupBox(children, depth);
    const clip = st['clip-path'] && st['clip-path'] !== 'none' ? /url\(\s*['"]?#([^'")]+)/.exec(st['clip-path'])?.[1] : null;
    const maskId = st.mask && st.mask !== 'none' ? /url\(\s*['"]?#([^'")]+)/.exec(st.mask)?.[1] : null;
    const clipM = clip ? clipMask(clip, NM, box) : null, maskM = maskId ? lumMask(maskId, NM, box) : null;
    let mask = clipM;
    if (maskM) mask = mask ? mask.map((v, i) => v * maskM[i]) : maskM;
    const needLayer = mask || (opacity < 1 && (children || (shape && st.fill !== 'none' && st.stroke && st.stroke !== 'none')));
    const dst = needLayer ? new Canvas(W, H) : target;
    const localOp = needLayer ? 1 : opacity;

    if (children) for (const c of children) draw(c, dst, NM, st, depth + 1);
    else {
      const dev = transformPath(shape, NM);
      const lines = flatten(dev, tol);
      const fill = paintOf(st.fill ?? 'black', st, el, NM, box, 'fill-opacity');
      const strokeP = paintOf(st.stroke, st, el, NM, box, 'stroke-opacity');
      const doFill = () => { if (fill) dst.fill(coverage(lines.filter((l) => l.pts.length > 2).map((l) => ({ pts: l.pts })), st['fill-rule'] || 'nonzero', W, H), fill.fn || fill.color, localOp); };
      const doStroke = () => {
        if (!strokeP) return;
        const sx = Math.sqrt(Math.abs(NM[0] * NM[3] - NM[1] * NM[2])) || 1;
        const sw = (len(st['stroke-width'] ?? '1', viewport.w) ?? 1) * sx;
        const dash = st['stroke-dasharray'] && st['stroke-dasharray'] !== 'none' ? st['stroke-dasharray'].split(/[\s,]+/).filter(Boolean).map((v) => num(v) * sx) : null;
        const ls = dash ? dashPolylines(lines, dash, num(st['stroke-dashoffset']) * sx) : lines;
        dst.fill(coverage(strokePolygons(ls, sw, { join: st['stroke-linejoin'] || 'miter', cap: st['stroke-linecap'] || 'butt', miterlimit: num(st['stroke-miterlimit'], 4) }), 'nonzero', W, H), strokeP.fn || strokeP.color, localOp);
      };
      if ((st['paint-order'] || '').trim().startsWith('stroke')) { doStroke(); doFill(); } else { doFill(); doStroke(); }
    }
    if (needLayer) target.composite(dst, opacity, mask);
  }

  function groupBox(children, depth) {
    let b = null;
    for (const c of children) {
      if (c.tag === '#text' || depth > 20) continue;
      const st = style(c, rootStyle());
      const m = parseTransform(c.attrs.transform);
      const s = shapeOf(c, st);
      const cb = s ? bbox(transformPath(s, m)) : c.children?.length ? groupBox(c.children, depth + 1) : null;
      if (!cb) continue;
      b = b ? { x: Math.min(b.x, cb.x), y: Math.min(b.y, cb.y), w: Math.max(b.x + b.w, cb.x + cb.w) - Math.min(b.x, cb.x), h: Math.max(b.y + b.h, cb.y + cb.h) - Math.min(b.y, cb.y) } : cb;
    }
    return b;
  }

  function drawText(el, target, M, st, opacity) {
    warn('text is drawn as bars (greeked): the built-in renderer has no fonts; install rsvg-convert or a Chromium browser to see letters');
    const text = collectText(el).replace(/\s+/g, ' ').trim();
    if (!text) return;
    const fs = len(st['font-size'] || '16', viewport.h) || 16;
    const weight = /bold|[6-9]00/.test(st['font-weight'] || '') ? 1.12 : 1;
    const x = num(el.attrs.x?.split(/[\s,]+/)[0]), y = num(el.attrs.y?.split(/[\s,]+/)[0]);
    const words = text.split(' ');
    const widthOf = (w) => [...w].reduce((s, ch) => s + (/[A-Z0-9MW]/.test(ch) ? 0.66 : /[il.,:;'!|]/.test(ch) ? 0.26 : 0.52), 0) * fs * weight;
    const gap = 0.3 * fs, total = words.reduce((s, w) => s + widthOf(w), 0) + gap * (words.length - 1);
    const anchor = st['text-anchor'] || 'start';
    let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
    const fill = paintOf(st.fill ?? 'black', st, el, M, null, 'fill-opacity');
    if (!fill) return;
    const polys = [];
    for (const w of words) {
      const ww = widthOf(w), tall = /^[^a-z]*$/.test(w) ? 0.7 : 0.5;
      const rect = transformPath(rectPath(cx, y - tall * fs, ww, tall * fs, 0.08 * fs), M);
      polys.push(...flatten(rect, tol).map((l) => ({ pts: l.pts })));
      cx += ww + gap;
    }
    target.fill(coverage(polys, 'nonzero', W, H), fill.fn || fill.color, opacity);
  }

  draw(svg, canvas, rootM, rootStyle(), 0);
  const bg = opts.background ? parseColor(opts.background) : null;
  return { image: canvas.toImage(bg ? bg.slice(0, 3) : null), warnings: [...warnings], size: { w: W, h: H }, docSize: { w: docW, h: docH } };
}

function collectText(el) { return el.children.map((c) => (c.tag === '#text' ? c.text : collectText(c))).join(''); }
function walk(el, fn) { fn(el); for (const c of el.children || []) walk(c, fn); }
function findFirst(el, tag) { if (el.tag === tag) return el; for (const c of el.children || []) { const f = findFirst(c, tag); if (f) return f; } return null; }
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function viewBoxTransform([vx, vy, vw, vh], W, H, par = 'xMidYMid meet') {
  if (!vw || !vh) return I;
  const [align = 'xMidYMid', mode = 'meet'] = String(par || 'xMidYMid meet').trim().split(/\s+/);
  let sx = W / vw, sy = H / vh;
  if (align === 'none') return [sx, 0, 0, sy, -vx * sx, -vy * sy];
  const s = mode === 'slice' ? Math.max(sx, sy) : Math.min(sx, sy);
  sx = sy = s;
  const ax = /xMid/.test(align) ? 0.5 : /xMax/.test(align) ? 1 : 0, ay = /YMid/.test(align) ? 0.5 : /YMax/.test(align) ? 1 : 0;
  return [s, 0, 0, s, -vx * s + (W - vw * s) * ax, -vy * s + (H - vh * s) * ay];
}

export { parseDecls, findFirst, walk };
