// A small anti-aliased rasteriser: polygons filled with the nonzero or even-odd rule, strokes turned into polygons
// (joins, caps, dashes), source-over compositing in premultiplied sRGB, like browsers do. Pure JavaScript.

const SUB = 5; // vertical sub-scanlines per pixel; horizontal coverage is exact

export class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Float32Array(w * h * 4); }
  /** paint: [r, g, b, a] in 0..1 (straight alpha) or a function (x, y) returning one. cov: from coverage(). */
  fill(cov, paint, opacity = 1) {
    if (!cov) return;
    const { x0, y0, bw, bh, data } = cov, fn = typeof paint === 'function';
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const c = data[y * bw + x];
      if (c <= 0) continue;
      const X = x0 + x, Y = y0 + y;
      const col = fn ? paint(X + 0.5, Y + 0.5) : paint;
      if (!col) continue;
      const a = Math.min(1, c) * col[3] * opacity;
      if (a <= 0) continue;
      const o = (Y * this.w + X) * 4, k = 1 - a, p = this.px;
      p[o] = col[0] * a + p[o] * k; p[o + 1] = col[1] * a + p[o + 1] * k; p[o + 2] = col[2] * a + p[o + 2] * k; p[o + 3] = a + p[o + 3] * k;
    }
  }
  /** Composite another canvas of the same size on top, with opacity and an optional per-pixel mask (0..1). */
  composite(layer, opacity = 1, mask = null) {
    const p = this.px, q = layer.px;
    for (let i = 0, n = this.w * this.h; i < n; i++) {
      const m = (mask ? mask[i] : 1) * opacity;
      if (m <= 0) continue;
      const o = i * 4, a = q[o + 3] * m;
      if (a <= 0) continue;
      const k = 1 - a;
      p[o] = q[o] * m + p[o] * k; p[o + 1] = q[o + 1] * m + p[o + 1] * k; p[o + 2] = q[o + 2] * m + p[o + 2] * k; p[o + 3] = a + p[o + 3] * k;
    }
  }
  /** 8-bit straight-alpha RGBA image, optionally flattened onto an opaque background [r, g, b] in 0..1. */
  toImage(background = null) {
    const data = new Uint8Array(this.w * this.h * 4), p = this.px;
    for (let i = 0, n = this.w * this.h; i < n; i++) {
      const o = i * 4;
      let r = p[o], g = p[o + 1], b = p[o + 2], a = p[o + 3];
      if (background) { r += background[0] * (1 - a); g += background[1] * (1 - a); b += background[2] * (1 - a); a = 1; }
      const inv = a > 0 ? 1 / a : 0;
      data[o] = Math.round(Math.min(1, r * inv) * 255); data[o + 1] = Math.round(Math.min(1, g * inv) * 255);
      data[o + 2] = Math.round(Math.min(1, b * inv) * 255); data[o + 3] = Math.round(Math.min(1, a) * 255);
    }
    return { w: this.w, h: this.h, data };
  }
}

/** Coverage of polygons ({ pts: [[x, y]...] }, always treated as closed) on a w x h grid. */
export function coverage(polys, rule, w, h) {
  const edges = [];
  let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
  for (const { pts } of polys) {
    const n = pts.length;
    if (n < 2) continue;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n];
      if (!Number.isFinite(ax + ay + bx + by)) continue;
      if (ax < minX) minX = ax; if (ax > maxX) maxX = ax; if (ay < minY) minY = ay; if (ay > maxY) maxY = ay;
      if (ay === by) continue;
      const dir = by > ay ? 1 : -1, ya = Math.min(ay, by), yb = Math.max(ay, by), xa = ay < by ? ax : bx;
      edges.push({ ya, yb, xa, slope: (bx - ax) / (by - ay), dir });
    }
  }
  if (!edges.length) return null;
  const x0 = Math.max(0, Math.floor(minX)), x1 = Math.min(w, Math.ceil(maxX) + 1);
  const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(h, Math.ceil(maxY) + 1);
  if (x1 <= x0 || y1 <= y0) return null;
  const bw = x1 - x0, bh = y1 - y0, data = new Float32Array(bw * bh);
  edges.sort((a, b) => a.ya - b.ya);
  const acc = new Float32Array(bw + 2), diff = new Float32Array(bw + 2), xs = [];
  let next = 0, active = [];
  const wgt = 1 / SUB, evenodd = rule === 'evenodd';
  for (let y = y0; y < y1; y++) {
    acc.fill(0); diff.fill(0);
    for (let s = 0; s < SUB; s++) {
      const sy = y + (s + 0.5) / SUB;
      while (next < edges.length && edges[next].ya <= sy) active.push(edges[next++]);
      active = active.filter((e) => e.yb > sy);
      xs.length = 0;
      for (const e of active) if (e.ya <= sy) xs.push([e.xa + (sy - e.ya) * e.slope, e.dir]);
      if (xs.length < 2) continue;
      xs.sort((a, b) => a[0] - b[0]);
      let wind = 0;
      for (let i = 0; i < xs.length - 1; i++) {
        wind += evenodd ? 1 : xs[i][1];
        const inside = evenodd ? wind % 2 === 1 : wind !== 0;
        if (!inside) continue;
        let a = xs[i][0] - x0, b = xs[i + 1][0] - x0;
        if (b <= 0 || a >= bw) continue;
        a = Math.max(0, a); b = Math.min(bw, b);
        if (b <= a) continue;
        const ia = Math.floor(a), ib = Math.floor(b);
        if (ia === ib) acc[ia] += (b - a) * wgt;
        else {
          acc[ia] += (ia + 1 - a) * wgt;
          diff[ia + 1] += wgt; diff[ib] -= wgt;
          if (ib < bw) acc[ib] += (b - ib) * wgt;
        }
      }
    }
    let run = 0;
    const row = (y - y0) * bw;
    for (let x = 0; x < bw; x++) { run += diff[x]; data[row + x] = Math.min(1, acc[x] + run); }
  }
  return { x0, y0, bw, bh, data };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
function signedArea(pts) { let A = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; A += a[0] * b[1] - b[0] * a[1]; } return A / 2; }
const orient = (pts) => (signedArea(pts) < 0 ? pts.slice().reverse() : pts);
function circle(c, r) {
  const n = Math.max(12, Math.min(96, Math.ceil(r * 2.2)));
  const pts = [];
  for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); }
  return orient(pts);
}

/** Split polylines into dashes. dash: array of lengths in the same units as the points. */
export function dashPolylines(lines, dash, offset = 0) {
  if (!dash || !dash.length || dash.every((d) => d <= 0)) return lines;
  const pattern = dash.length % 2 ? [...dash, ...dash] : dash, total = pattern.reduce((a, b) => a + b, 0);
  const out = [];
  for (const { pts, closed } of lines) {
    const P = closed ? [...pts, pts[0]] : pts;
    let idx = 0, left = pattern[0], on = true, cur = null;
    let skip = ((offset % total) + total) % total;
    while (skip > 0) { if (skip >= left) { skip -= left; idx = (idx + 1) % pattern.length; left = pattern[idx]; on = !on; } else { left -= skip; skip = 0; } }
    for (let i = 0; i < P.length - 1; i++) {
      let a = P[i]; const b = P[i + 1];
      let segLen = len(sub(b, a));
      while (segLen > 1e-9) {
        const step = Math.min(left, segLen), t = step / segLen, m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        if (on) { if (!cur) cur = [a]; cur.push(m); }
        left -= step; segLen -= step; a = m;
        if (left <= 1e-9) { if (on && cur) { out.push({ pts: cur, closed: false }); cur = null; } idx = (idx + 1) % pattern.length; left = pattern[idx]; on = !on; }
      }
    }
    if (on && cur && cur.length > 1) out.push({ pts: cur, closed: false });
  }
  return out;
}

/** Turn polylines into polygons whose nonzero union is the stroke. */
export function strokePolygons(lines, width, { join = 'miter', cap = 'butt', miterlimit = 4 } = {}) {
  const hw = width / 2, polys = [];
  if (hw <= 0) return polys;
  for (const line of lines) {
    const P = [];
    for (const p of line.pts) if (!P.length || len(sub(p, P.at(-1))) > 1e-6) P.push(p);
    const closed = line.closed && P.length > 2;
    if (closed && len(sub(P[0], P.at(-1))) < 1e-6) P.pop();
    if (P.length === 1) {
      if (cap === 'round') polys.push(circle(P[0], hw));
      else if (cap === 'square') polys.push(orient([[P[0][0] - hw, P[0][1] - hw], [P[0][0] + hw, P[0][1] - hw], [P[0][0] + hw, P[0][1] + hw], [P[0][0] - hw, P[0][1] + hw]]));
      continue;
    }
    const n = P.length, segCount = closed ? n : n - 1, dirs = [];
    for (let i = 0; i < segCount; i++) { const d = sub(P[(i + 1) % n], P[i]), l = len(d); dirs.push([d[0] / l, d[1] / l]); }
    for (let i = 0; i < segCount; i++) {
      let a = P[i], b = P[(i + 1) % n];
      const u = dirs[i], nn = [-u[1] * hw, u[0] * hw];
      if (!closed && cap === 'square') {
        if (i === 0) a = [a[0] - u[0] * hw, a[1] - u[1] * hw];
        if (i === segCount - 1) b = [b[0] + u[0] * hw, b[1] + u[1] * hw];
      }
      polys.push(orient([[a[0] + nn[0], a[1] + nn[1]], [b[0] + nn[0], b[1] + nn[1]], [b[0] - nn[0], b[1] - nn[1]], [a[0] - nn[0], a[1] - nn[1]]]));
    }
    const joins = closed ? n : n - 2;
    for (let j = 0; j < joins; j++) {
      const vi = closed ? j : j + 1, u0 = dirs[(vi - 1 + segCount) % segCount], u1 = dirs[vi % segCount], v = P[vi];
      const cross = u0[0] * u1[1] - u0[1] * u1[0], dot = u0[0] * u1[0] + u0[1] * u1[1];
      if (Math.abs(cross) < 1e-9 && dot > 0) continue;
      if (join === 'round') { polys.push(circle(v, hw)); continue; }
      const s = cross > 0 ? -1 : 1, n0 = [-u0[1], u0[0]], n1 = [-u1[1], u1[0]];
      const o0 = [v[0] + s * n0[0] * hw, v[1] + s * n0[1] * hw], o1 = [v[0] + s * n1[0] * hw, v[1] + s * n1[1] * hw];
      const bis = [n0[0] + n1[0], n0[1] + n1[1]], bl = len(bis);
      if ((join === 'miter' || join === 'miter-clip' || join === 'arcs') && bl > 1e-9 && 2 / bl <= miterlimit) {
        const k = (2 * hw) / (bl * bl), tip = [v[0] + s * bis[0] * k, v[1] + s * bis[1] * k];
        polys.push(orient([v, o0, tip, o1]));
      } else polys.push(orient([v, o0, o1]));
    }
    if (!closed && cap === 'round') { polys.push(circle(P[0], hw)); polys.push(circle(P.at(-1), hw)); }
  }
  return polys.map((pts) => ({ pts }));
}
