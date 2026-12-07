// Path geometry shared by the renderer and the curve engine.
// A path is a list of subpaths { segs: [{ c1, c2, p, line }], start, closed }, every segment a cubic Bezier
// (lines keep line: true so they print back as L). Points are [x, y]. Affine matrices are SVG order [a, b, c, d, e, f].

export const I = [1, 0, 0, 1, 0, 0];
export const mul = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
export const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
export const invert = (m) => {
  const det = m[0] * m[3] - m[1] * m[2];
  if (Math.abs(det) < 1e-12) return null;
  return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det, (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
};
export const translate = (x, y = 0) => [1, 0, 0, 1, x, y];
export const scale = (x, y = x) => [x, 0, 0, y, 0, 0];
export const rotate = (deg, cx = 0, cy = 0) => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return mul(mul(translate(cx, cy), [c, s, -s, c, 0, 0]), translate(-cx, -cy));
};
export const mirrorX = (x0 = 0) => [-1, 0, 0, 1, 2 * x0, 0];
export const mirrorY = (y0 = 0) => [1, 0, 0, -1, 0, 2 * y0];

/** Parse an SVG transform attribute into one matrix. */
export function parseTransform(s) {
  let m = I;
  if (!s) return m;
  const re = /(matrix|translate|scale|rotate|skewX|skewY)\s*\(([^)]*)\)/g;
  let t;
  while ((t = re.exec(s))) {
    const v = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let n = I;
    if (t[1] === 'matrix' && v.length === 6) n = v;
    else if (t[1] === 'translate') n = translate(v[0] || 0, v[1] || 0);
    else if (t[1] === 'scale') n = scale(v[0] ?? 1, v[1] ?? v[0] ?? 1);
    else if (t[1] === 'rotate') n = rotate(v[0] || 0, v[1] || 0, v[2] || 0);
    else if (t[1] === 'skewX') n = [1, 0, Math.tan(((v[0] || 0) * Math.PI) / 180), 1, 0, 0];
    else if (t[1] === 'skewY') n = [1, Math.tan(((v[0] || 0) * Math.PI) / 180), 0, 1, 0, 0];
    m = mul(m, n);
  }
  return m;
}

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lineSeg = (a, b) => ({ c1: lerp(a, b, 1 / 3), c2: lerp(a, b, 2 / 3), p: b.slice(), line: true });

/** Parse SVG path data (every command, relative and absolute, arcs included). */
export function parsePath(d) {
  const tokens = [];
  const re = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
  let t;
  while ((t = re.exec(d || ''))) tokens.push(t[1] || Number(t[2]));
  const subs = [];
  let cur = [0, 0], start = [0, 0], sub = null, cmd = null, lastC = null, lastQ = null, i = 0;
  const num = () => { const v = tokens[i++]; if (typeof v !== 'number') throw new Error(`path data: expected a number near token ${i}`); return v; };
  const flag = () => {
    // Arc flags may be written without separators ("a1 1 0 00 1 1"); the regex above reads "00" as one number.
    const v = tokens[i];
    if (typeof v === 'number' && (v === 0 || v === 1)) { i++; return v; }
    if (typeof v === 'number') { const s = String(v); tokens[i] = Number(s.slice(1)) ; return Number(s[0]); }
    throw new Error('path data: bad arc flag');
  };
  const ensure = () => { if (!sub) { sub = { start: cur.slice(), segs: [], closed: false }; subs.push(sub); } };
  while (i < tokens.length) {
    if (typeof tokens[i] === 'string') cmd = tokens[i++];
    else if (!cmd) throw new Error('path data must start with a command');
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    const pt = (x, y) => (rel ? [cur[0] + x, cur[1] + y] : [x, y]);
    if (C === 'Z') {
      if (sub) { if (Math.hypot(cur[0] - sub.start[0], cur[1] - sub.start[1]) > 1e-9) sub.segs.push(lineSeg(cur, sub.start)); sub.closed = true; cur = sub.start.slice(); }
      sub = null; lastC = lastQ = null;
      continue;
    }
    if (C === 'M') {
      const p = pt(num(), num());
      sub = { start: p, segs: [], closed: false }; subs.push(sub); cur = p; start = p;
      cmd = rel ? 'l' : 'L'; lastC = lastQ = null;
      continue;
    }
    ensure();
    if (C === 'L') { const p = pt(num(), num()); sub.segs.push(lineSeg(cur, p)); cur = p; lastC = lastQ = null; }
    else if (C === 'H') { const x = num(); const p = [rel ? cur[0] + x : x, cur[1]]; sub.segs.push(lineSeg(cur, p)); cur = p; lastC = lastQ = null; }
    else if (C === 'V') { const y = num(); const p = [cur[0], rel ? cur[1] + y : y]; sub.segs.push(lineSeg(cur, p)); cur = p; lastC = lastQ = null; }
    else if (C === 'C') { const c1 = pt(num(), num()), c2 = pt(num(), num()), p = pt(num(), num()); sub.segs.push({ c1, c2, p }); lastC = c2; lastQ = null; cur = p; }
    else if (C === 'S') {
      const c1 = lastC ? [2 * cur[0] - lastC[0], 2 * cur[1] - lastC[1]] : cur.slice();
      const c2 = pt(num(), num()), p = pt(num(), num()); sub.segs.push({ c1, c2, p }); lastC = c2; lastQ = null; cur = p;
    } else if (C === 'Q' || C === 'T') {
      const q = C === 'Q' ? pt(num(), num()) : lastQ ? [2 * cur[0] - lastQ[0], 2 * cur[1] - lastQ[1]] : cur.slice();
      const p = pt(num(), num());
      sub.segs.push({ c1: lerp(cur, q, 2 / 3), c2: lerp(p, q, 2 / 3), p }); lastQ = q; lastC = null; cur = p;
    } else if (C === 'A') {
      const rx = num(), ry = num(), rot = num(), large = flag(), sweep = flag(), p = pt(num(), num());
      for (const s of arcToCubics(cur, rx, ry, rot, large, sweep, p)) sub.segs.push(s);
      cur = p; lastC = lastQ = null;
    } else throw new Error(`path data: unknown command ${cmd}`);
  }
  return subs;
}

/** SVG endpoint arc to cubic segments of at most 90 degrees (SVG 2, appendix B.2.4). */
export function arcToCubics(p0, rx, ry, phiDeg, large, sweep, p1) {
  if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1e-12) return [];
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry) return [lineSeg(p0, p1)];
  const phi = (phiDeg * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx = (p0[0] - p1[0]) / 2, dy = (p0[1] - p1[1]) / 2;
  const x1 = cos * dx + sin * dy, y1 = -sin * dx + cos * dy;
  const lam = (x1 * x1) / (rx * rx) + (y1 * y1) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const sign = large === sweep ? -1 : 1;
  const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
  const co = sign * Math.sqrt(Math.max(0, num / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
  const cx1 = (co * rx * y1) / ry, cy1 = (-co * ry * x1) / rx;
  const cx = cos * cx1 - sin * cy1 + (p0[0] + p1[0]) / 2, cy = sin * cx1 + cos * cy1 + (p0[1] + p1[1]) / 2;
  const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
  const t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
  let dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9), step = dt / n, k = (4 / 3) * Math.tan(step / 4);
  const at = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const der = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const segs = [];
  for (let j = 0; j < n; j++) {
    const a = t1 + j * step, b = a + step, pa = at(a), pb = at(b), da = der(a), db = der(b);
    segs.push({ c1: [pa[0] + k * da[0], pa[1] + k * da[1]], c2: [pb[0] - k * db[0], pb[1] - k * db[1]], p: j === n - 1 ? p1.slice() : pb });
  }
  return segs;
}

/** Shapes to paths. */
export function rectPath(x, y, w, h, rx = 0, ry = rx) {
  rx = Math.min(Math.abs(rx), w / 2); ry = Math.min(Math.abs(ry), h / 2);
  if (!rx || !ry) return parsePath(`M${x} ${y}H${x + w}V${y + h}H${x}Z`);
  return parsePath(`M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}` +
    `H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`);
}
export const ellipsePath = (cx, cy, rx, ry) =>
  parsePath(`M${cx + rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}A${rx} ${ry} 0 0 1 ${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}Z`);
export function polyPath(points, closed) {
  if (points.length < 2) return [];
  const sub = { start: points[0].slice(), segs: [], closed };
  for (let i = 1; i < points.length; i++) sub.segs.push(lineSeg(points[i - 1], points[i]));
  if (closed && Math.hypot(points.at(-1)[0] - points[0][0], points.at(-1)[1] - points[0][1]) > 1e-9) sub.segs.push(lineSeg(points.at(-1), points[0]));
  return [sub];
}

export function transformPath(path, m) {
  return path.map((s) => ({ start: apply(m, s.start), closed: s.closed, segs: s.segs.map((g) => ({ c1: apply(m, g.c1), c2: apply(m, g.c2), p: apply(m, g.p), line: g.line })) }));
}
export function reversePath(path) {
  return path.map((s) => {
    const pts = [s.start, ...s.segs.map((g) => g.p)];
    const segs = [];
    for (let i = s.segs.length - 1; i >= 0; i--) segs.push({ c1: s.segs[i].c2, c2: s.segs[i].c1, p: pts[i], line: s.segs[i].line });
    return { start: pts.at(-1).slice(), segs, closed: s.closed };
  });
}

export const bez = (p0, c1, c2, p3, t) => {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1]];
};
export const bezD1 = (p0, c1, c2, p3, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => 3 * u * u * (c1[k] - p0[k]) + 6 * u * t * (c2[k] - c1[k]) + 3 * t * t * (p3[k] - c2[k]));
};
export const bezD2 = (p0, c1, c2, p3, t) => [0, 1].map((k) => 6 * (1 - t) * (c2[k] - 2 * c1[k] + p0[k]) + 6 * t * (p3[k] - 2 * c2[k] + c1[k]));
/** Signed curvature of a cubic at t (1 / radius). */
export function curvature(p0, c1, c2, p3, t) {
  const d1 = bezD1(p0, c1, c2, p3, t), d2 = bezD2(p0, c1, c2, p3, t);
  const den = Math.hypot(d1[0], d1[1]) ** 3;
  return den < 1e-12 ? 0 : (d1[0] * d2[1] - d1[1] * d2[0]) / den;
}
export function splitCubic(p0, c1, c2, p3, t) {
  const a = lerp(p0, c1, t), b = lerp(c1, c2, t), c = lerp(c2, p3, t), d = lerp(a, b, t), e = lerp(b, c, t), f = lerp(d, e, t);
  return [[p0, a, d, f], [f, e, c, p3]];
}

/** Flatten to polylines with a maximum deviation of tol (Wang's formula for the step count). */
export function flatten(path, tol = 0.25) {
  const out = [];
  for (const s of path) {
    const pts = [s.start.slice()];
    let cur = s.start;
    for (const g of s.segs) {
      if (g.line) { pts.push(g.p.slice()); cur = g.p; continue; }
      const ddx = Math.max(Math.abs(cur[0] - 2 * g.c1[0] + g.c2[0]), Math.abs(g.c1[0] - 2 * g.c2[0] + g.p[0]));
      const ddy = Math.max(Math.abs(cur[1] - 2 * g.c1[1] + g.c2[1]), Math.abs(g.c1[1] - 2 * g.c2[1] + g.p[1]));
      const n = Math.min(512, Math.max(1, Math.ceil(Math.sqrt((0.75 * Math.hypot(ddx, ddy)) / tol))));
      for (let k = 1; k <= n; k++) pts.push(bez(cur, g.c1, g.c2, g.p, k / n));
      cur = g.p;
    }
    out.push({ pts, closed: s.closed });
  }
  return out;
}

/** Exact bounding box from the curve extrema. */
export function bbox(path) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = ([x, y]) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; };
  for (const s of path) {
    let cur = s.start; add(cur);
    for (const g of s.segs) {
      add(g.p);
      if (!g.line) for (const t of extremaT(cur, g.c1, g.c2, g.p)) add(bez(cur, g.c1, g.c2, g.p, t));
      cur = g.p;
    }
  }
  return x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/** Parameters in (0, 1) where a cubic has a horizontal or vertical tangent. */
export function extremaT(p0, c1, c2, p3) {
  const ts = [];
  for (let k = 0; k < 2; k++) {
    const a = -p0[k] + 3 * c1[k] - 3 * c2[k] + p3[k], b = 2 * (p0[k] - 2 * c1[k] + c2[k]), c = c1[k] - p0[k];
    if (Math.abs(a) < 1e-12) { if (Math.abs(b) > 1e-12) ts.push(-c / b); continue; }
    const disc = b * b - 4 * a * c;
    if (disc < 0) continue;
    const r = Math.sqrt(disc);
    ts.push((-b + r) / (2 * a), (-b - r) / (2 * a));
  }
  return ts.filter((t) => t > 1e-6 && t < 1 - 1e-6);
}

/** Signed area (positive = clockwise in SVG's y-down space) and centroid, from a fine flattening. */
export function areaAndCentroid(path) {
  let A = 0, cx = 0, cy = 0;
  for (const { pts } of flatten(path, 0.01)) {
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], cr = x0 * y1 - x1 * y0;
      A += cr; cx += (x0 + x1) * cr; cy += (y0 + y1) * cr;
    }
  }
  A /= 2;
  return { area: A, centroid: Math.abs(A) > 1e-12 ? [cx / (6 * A), cy / (6 * A)] : null };
}

const fmt = (v, dp) => { const s = (Math.round(v * 10 ** dp) / 10 ** dp).toFixed(dp).replace(/\.?0+$/, ''); return s === '-0' ? '0' : s; };
/** Print a path as absolute SVG path data with dp decimals. */
export function toD(path, dp = 2) {
  const P = ([x, y]) => `${fmt(x, dp)} ${fmt(y, dp)}`;
  let d = '';
  for (const s of path) {
    d += `M${P(s.start)}`;
    let cur = s.start;
    s.segs.forEach((g, i) => {
      const last = i === s.segs.length - 1;
      if (last && s.closed && g.line && Math.hypot(g.p[0] - s.start[0], g.p[1] - s.start[1]) < 1e-9) return;
      if (g.line) {
        if (Math.abs(g.p[1] - cur[1]) < 1e-9) d += `H${fmt(g.p[0], dp)}`;
        else if (Math.abs(g.p[0] - cur[0]) < 1e-9) d += `V${fmt(g.p[1], dp)}`;
        else d += `L${P(g.p)}`;
      } else d += `C${P(g.c1)} ${P(g.c2)} ${P(g.p)}`;
      cur = g.p;
    });
    if (s.closed) d += 'Z';
  }
  return d;
}
