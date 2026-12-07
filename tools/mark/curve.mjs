// The curve engine: draw marks as exact filled outlines, and judge the curves the way a type designer does.
// Every function returns a path (see tools/lib/path.mjs); print it with toD(path, 2).
import { parsePath, toD, transformPath, reversePath, mul, rotate, translate, scale, mirrorX, mirrorY, bez, bezD1, curvature, extremaT, bbox, flatten, areaAndCentroid, arcToCubics } from '../lib/path.mjs';

export { parsePath, toD, transformPath, reversePath, mul, rotate, translate, scale, mirrorX, mirrorY, bbox, areaAndCentroid };

const TAU = Math.PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mulv = (a, k) => [a[0] * k, a[1] * k];
const len = (v) => Math.hypot(v[0], v[1]);
const ang = (v) => Math.atan2(v[1], v[0]);
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const wrap = (a) => { while (a > Math.PI) a -= TAU; while (a <= -Math.PI) a += TAU; return a; };
const line = (a, b) => ({ c1: add(a, mulv(sub(b, a), 1 / 3)), c2: add(a, mulv(sub(b, a), 2 / 3)), p: b.slice(), line: true });

/* ------------------------------------------------------------------ smooth curves through points */

/** Solve a dense linear system (small n). */
function solve(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    const d = A[i][i] || 1e-12;
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / d; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / (A[i][i] || 1e-12); }
  return x;
}

/** Hobby's velocity function (METAFONT): relative handle length for departure angle t and arrival angle p. */
function velocity(t, p) {
  const a = Math.SQRT2, b = 1 / 16, c = (3 - Math.sqrt(5)) / 2;
  const num = 2 + a * (Math.sin(t) - b * Math.sin(p)) * (Math.sin(p) - b * Math.sin(t)) * (Math.cos(t) - Math.cos(p));
  const den = 1 + (1 - c) * Math.cos(t) + c * Math.cos(p);
  return Math.min(4, Math.max(0, num / den));
}

/**
 * Hobby's algorithm (John Hobby 1986, as in METAFONT and MetaPost): the smoothest-looking curve through the points,
 * with nearly continuous curvature, and no tangents to choose. Tension above 1 tightens, below 1 loosens (0.75 minimum).
 * Curl (open paths) sets how much the ends bend: 1 is circle-like, 0 straightens the ends.
 */
export function hobby(points, { closed = false, tension = 1, curl = 1 } = {}) {
  const P = points.map((p) => p.slice());
  if (closed && P.length > 2 && len(sub(P[0], P.at(-1))) < 1e-9) P.pop();
  const n = closed ? P.length : P.length - 1; // number of segments
  if (P.length < 2) return [];
  if (!closed && P.length === 2) return [{ start: P[0], segs: [line(P[0], P[1])], closed: false }];
  const m = P.length;
  const D = [], W = []; // chord lengths and angles, for segment k from P[k] to P[k+1]
  for (let k = 0; k < n; k++) { const v = sub(P[(k + 1) % m], P[k]); D.push(len(v) || 1e-9); W.push(ang(v)); }
  const psi = (k) => wrap(W[k % n] - W[(k - 1 + n) % n]); // turning angle at knot k
  let theta;
  if (closed) {
    const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
    for (let k = 0; k < n; k++) {
      const dp = D[(k - 1 + n) % n], dk = D[k];
      A[k][(k - 1 + n) % n] += 1 / dp; A[k][k] += 2 / dp + 2 / dk; A[k][(k + 1) % n] += 1 / dk;
      b[k] = (-2 * psi(k)) / dp - psi((k + 1) % n) / dk;
    }
    theta = solve(A, b);
  } else {
    const r = (1 + 2 * curl) / (2 + curl);
    const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
    A[0][0] = 1; A[0][1] = r; b[0] = -r * psi(1);
    for (let k = 1; k < n - 1; k++) {
      A[k][k - 1] = 1 / D[k - 1]; A[k][k] = 2 / D[k - 1] + 2 / D[k]; A[k][k + 1] = 1 / D[k];
      b[k] = (-2 * psi(k)) / D[k - 1] - psi(k + 1) / D[k];
    }
    if (n >= 2) { const k = n - 1; A[k][k - 1] = 1 / D[k - 1]; A[k][k] += 2 / D[k - 1] + (2 - r) / D[k]; b[k] = (-2 * psi(k)) / D[k - 1]; }
    theta = solve(A, b);
  }
  const phi = (k) => (closed || k < n ? -psi(k % m) - theta[k % n] : ((1 + 2 * curl) / (2 + curl)) * theta[n - 1]);
  const t = Math.max(0.75, tension), segs = [];
  for (let k = 0; k < n; k++) {
    const a = P[k], z = P[(k + 1) % m], th = theta[k], ph = phi(k + 1);
    const c1 = add(a, polar((D[k] * velocity(th, ph)) / (3 * t), W[k] + th));
    const c2 = sub(z, polar((D[k] * velocity(ph, th)) / (3 * t), W[k] - ph));
    segs.push({ c1, c2, p: z.slice() });
  }
  return [{ start: P[0].slice(), segs, closed }];
}

/** Centripetal Catmull-Rom (alpha 0.5) as cubic Beziers: passes through every point, never cusps or self-loops in a segment. */
export function spline(points, { closed = false, alpha = 0.5 } = {}) {
  const P = points.map((p) => p.slice());
  if (closed && P.length > 2 && len(sub(P[0], P.at(-1))) < 1e-9) P.pop();
  if (P.length < 2) return [];
  const m = P.length, n = closed ? m : m - 1, segs = [];
  const get = (i) => (closed ? P[(i + m) % m] : i < 0 ? add(P[0], sub(P[0], P[1])) : i >= m ? add(P[m - 1], sub(P[m - 1], P[m - 2])) : P[i]);
  for (let k = 0; k < n; k++) {
    const p0 = get(k - 1), p1 = get(k), p2 = get(k + 1), p3 = get(k + 2);
    const t01 = Math.max(1e-9, len(sub(p1, p0)) ** alpha), t12 = Math.max(1e-9, len(sub(p2, p1)) ** alpha), t23 = Math.max(1e-9, len(sub(p3, p2)) ** alpha);
    const m1 = add(sub(mulv(sub(p1, p0), 1 / t01), mulv(sub(p2, p0), 1 / (t01 + t12))), mulv(sub(p2, p1), 1 / t12));
    const m2 = add(sub(mulv(sub(p2, p1), 1 / t12), mulv(sub(p3, p1), 1 / (t12 + t23))), mulv(sub(p3, p2), 1 / t23));
    segs.push({ c1: add(p1, mulv(m1, t12 / 3)), c2: sub(p2, mulv(m2, t12 / 3)), p: p2.slice() });
  }
  return [{ start: P[0].slice(), segs, closed }];
}

/* ------------------------------------------------------------------ shapes, exact */

/** Cubic handle factor for an arc of `sweep` radians: (4/3) tan(sweep/4). Quarter circle: 0.5522847. */
export const kappa = (sweep = Math.PI / 2) => (4 / 3) * Math.tan(sweep / 4);

export function circle(cx, cy, r) {
  return parsePath(`M${cx + r} ${cy}A${r} ${r} 0 0 1 ${cx} ${cy + r}A${r} ${r} 0 0 1 ${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx + r} ${cy}Z`);
}
/** A ring: outer circle clockwise, inner counter-clockwise, so it fills correctly with either fill rule. */
export function ring(cx, cy, r, width) {
  return [...circle(cx, cy, r), ...reversePath(circle(cx, cy, r - width))];
}

/** Arc from angle a0 to a1 (degrees, clockwise on screen from 3 o'clock) as cubic segments, starting at its first point. */
function arcSegs(cx, cy, r, a0, a1) {
  const p0 = add([cx, cy], polar(r, (a0 * Math.PI) / 180)), p1 = add([cx, cy], polar(r, (a1 * Math.PI) / 180));
  const sweepDeg = a1 - a0;
  if (Math.abs(sweepDeg) >= 359.999) {
    const mid = add([cx, cy], polar(r, ((a0 + sweepDeg / 2) * Math.PI) / 180));
    return [...arcToCubics(p0, r, r, 0, 0, sweepDeg > 0 ? 1 : 0, mid), ...arcToCubics(mid, r, r, 0, 0, sweepDeg > 0 ? 1 : 0, p0)];
  }
  return arcToCubics(p0, r, r, 0, Math.abs(sweepDeg) > 180 ? 1 : 0, sweepDeg > 0 ? 1 : 0, p1);
}

/**
 * A band along a circular arc, as one filled outline: the exact offset of a circle is a circle, so this is a perfect
 * "stroke" with no approximation. caps: 'butt' | 'round'. Angles in degrees, clockwise on screen from 3 o'clock.
 */
export function arcBand(cx, cy, r, width, a0, a1, { cap = 'butt' } = {}) {
  const ro = r + width / 2, ri = r - width / 2, start = add([cx, cy], polar(ro, (a0 * Math.PI) / 180));
  const outer = arcSegs(cx, cy, ro, a0, a1);
  const segs = [...outer];
  const endIn = add([cx, cy], polar(ri, (a1 * Math.PI) / 180));
  if (cap === 'round') { const e = segs.at(-1).p; segs.push(...arcToCubics(e, width / 2, width / 2, 0, 0, a1 > a0 ? 1 : 0, endIn)); }
  else segs.push(line(segs.at(-1).p, endIn));
  segs.push(...arcSegs(cx, cy, ri, a1, a0));
  if (cap === 'round') segs.push(...arcToCubics(segs.at(-1).p, width / 2, width / 2, 0, 0, a1 > a0 ? 1 : 0, start));
  else segs.push(line(segs.at(-1).p, start));
  return [{ start, segs, closed: true }];
}

/** A straight band between two points with butt, square or round caps: a stroke drawn as a fill. */
export function bar(a, b, width, { cap = 'butt' } = {}) {
  const d = sub(b, a), l = len(d) || 1e-9, u = mulv(d, 1 / l), n = [-u[1] * width / 2, u[0] * width / 2];
  let A = a, B = b;
  if (cap === 'square') { A = sub(a, mulv(u, width / 2)); B = add(b, mulv(u, width / 2)); }
  const p1 = add(A, n), p2 = add(B, n), p3 = sub(B, n), p4 = sub(A, n);
  if (cap !== 'round') return [{ start: p1, segs: [line(p1, p2), line(p2, p3), line(p3, p4), line(p4, p1)], closed: true }];
  const r = width / 2;
  // p1 -> p2 -> p3 -> p4 runs counter-clockwise on screen, so outward caps are counter-clockwise arcs (sweep 0).
  return [{ start: p1, segs: [line(p1, p2), ...arcToCubics(p2, r, r, 0, 0, 0, p3), line(p3, p4), ...arcToCubics(p4, r, r, 0, 0, 0, p1)], closed: true }];
}

export function polygon(cx, cy, r, sides, rotationDeg = -90) {
  const pts = Array.from({ length: sides }, (_, i) => add([cx, cy], polar(r, ((rotationDeg + (360 * i) / sides) * Math.PI) / 180)));
  return [{ start: pts[0], segs: pts.slice(1).concat([pts[0]]).map((p, i) => line(pts[i], p)), closed: true }];
}
export function star(cx, cy, rOuter, rInner, points, rotationDeg = -90) {
  const pts = Array.from({ length: points * 2 }, (_, i) => add([cx, cy], polar(i % 2 ? rInner : rOuter, ((rotationDeg + (180 * i) / points) * Math.PI) / 180)));
  return [{ start: pts[0], segs: pts.slice(1).concat([pts[0]]).map((p, i) => line(pts[i], p)), closed: true }];
}

/**
 * A polygon whose corners are rounded with tangent arcs of radius r (one radius or one per corner, capped so arcs
 * never overlap). The rounding of any outline you can describe with straight sides.
 */
export function roundedPolygon(points, r) {
  const n = points.length, radii = Array.isArray(r) ? r : new Array(n).fill(r), segs = [];
  const corners = points.map((v, i) => {
    const a = points[(i - 1 + n) % n], b = points[(i + 1) % n];
    const u0 = mulv(sub(v, a), 1 / len(sub(v, a))), u1 = mulv(sub(b, v), 1 / len(sub(b, v)));
    const turn = Math.acos(Math.max(-1, Math.min(1, u0[0] * u1[0] + u0[1] * u1[1])));
    const maxT = Math.min(len(sub(v, a)), len(sub(b, v))) / 2;
    let t = radii[i] * Math.tan(turn / 2);
    const rr = t > maxT ? maxT / Math.tan(turn / 2) : radii[i];
    t = Math.min(t, maxT);
    const cross = u0[0] * u1[1] - u0[1] * u1[0];
    return { inP: sub(v, mulv(u0, t)), outP: add(v, mulv(u1, t)), r: rr, sweep: cross > 0 ? 1 : 0, flat: turn < 1e-6 || rr < 1e-9 };
  });
  const start = corners[0].outP;
  for (let i = 1; i <= n; i++) {
    const c = corners[i % n], prev = corners[(i - 1) % n];
    segs.push(line(prev.outP, c.inP));
    if (!c.flat) segs.push(...arcToCubics(c.inP, c.r, c.r, 0, 0, c.sweep, c.outP));
  }
  return [{ start, segs, closed: true }];
}

/**
 * A rectangle with continuous-curvature ("squircle") corners. smoothing 0 = plain circular corners; 0.6 is the common
 * app-icon value; 1 = longest transition. Construction: each corner is a cubic easing in from the straight edge, a
 * circular arc of radius r, and a cubic easing out (the geometry popularised by Figma's corner smoothing; formulas as
 * in the MIT-licensed figma-squircle package by Tien Pham).
 */
export function squircle(x, y, w, h, r, smoothing = 0.6) {
  const budget = Math.min(w, h) / 2;
  r = Math.min(r, budget);
  if (r <= 0) return parsePath(`M${x} ${y}H${x + w}V${y + h}H${x}Z`);
  let s = Math.max(0, Math.min(1, smoothing));
  let p = (1 + s) * r;
  if (p > budget) { s = Math.max(0, budget / r - 1); p = Math.min(p, budget); }
  const rad = (d) => (d * Math.PI) / 180;
  const arcMeasure = 90 * (1 - s);
  const arcLen = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3p4 = r * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p3p4 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  // Figma-style split is a = 2b. Better: choose b so the curvature at the arc joint equals 1/r exactly (G2), when the
  // corner has room for it: curvature at the end of the easing cubic is (2/3) b d / |(c, d)|^3.
  const room = p - arcLen - c - d;
  let b = room / 3, a = 2 * b;
  if (d > 1e-9) { const bG2 = (3 * p3p4 ** 3) / (2 * d * r); if (bG2 <= room) { b = bG2; a = room - bG2; } }
  // One corner in local coordinates: start on the top edge at distance p from the corner, end on the right edge.
  const local = [
    { type: 'C', pts: [[a, 0], [a + b, 0], [a + b + c, d]] },
    { type: 'A', to: [a + b + c + arcLen, d + arcLen] },
    { type: 'C', pts: [[d, c], [d, b + c], [d, a + b + c]], rel: true },
  ];
  const cornerSegs = (origin, rotDeg) => {
    // origin: where the corner begins; local x runs along the edge toward the corner, local y turns inward.
    const R = rotate(rotDeg);
    const T = (pt) => { const q = [R[0] * pt[0] + R[2] * pt[1], R[1] * pt[0] + R[3] * pt[1]]; return add(origin, q); };
    const segs = [];
    const c1 = local[0].pts.map(T);
    segs.push({ c1: c1[0], c2: c1[1], p: c1[2] });
    const arcEnd = T(local[1].to);
    if (arcLen > 1e-9) segs.push(...arcToCubics(c1[2], r, r, 0, 0, 1, arcEnd));
    const base = local[1].to;
    const c3 = local[2].pts.map((q) => T(add(base, q)));
    segs.push({ c1: c3[0], c2: c3[1], p: c3[2] });
    return segs;
  };
  const segs = [];
  const start = [x + w - p, y];
  segs.push(...cornerSegs([x + w - p, y], 0));
  segs.push(line(segs.at(-1).p, [x + w, y + h - p]));
  segs.push(...cornerSegs([x + w, y + h - p], 90));
  segs.push(line(segs.at(-1).p, [x + p, y + h]));
  segs.push(...cornerSegs([x + p, y + h], 180));
  segs.push(line(segs.at(-1).p, [x, y + p]));
  segs.push(...cornerSegs([x, y + p], 270));
  segs.push(line(segs.at(-1).p, start));
  const kept = [];
  let prev = start;
  for (const g of segs) {
    const degenerate = len(sub(g.p, prev)) < 1e-9 && (g.line || (len(sub(g.c1, prev)) < 1e-9 && len(sub(g.c2, prev)) < 1e-9));
    if (!degenerate) kept.push(g);
    prev = g.p;
  }
  return [{ start, segs: kept, closed: true }];
}

/** Superellipse |x/rx|^n + |y/ry|^n = 1, one cubic per quadrant through the exact 45-degree point (good for 1.5 <= n <= 5). */
export function superellipse(cx, cy, rx, ry, n = 4) {
  const k = (8 * 2 ** (-1 / n) - 4) / 3;
  const q = (sx, sy) => [[cx + sx * rx, cy], [cx + sx * rx, cy + sy * ry * k], [cx + sx * rx * k, cy + sy * ry], [cx, cy + sy * ry]];
  const quads = [q(1, 1), q(-1, 1).reverse(), q(-1, -1), q(1, -1).reverse()];
  const segs = quads.map(([, c1, c2, p]) => ({ c1, c2, p }));
  return [{ start: [cx + rx, cy], segs, closed: true }];
}

/* ------------------------------------------------------------------ inspection */

const deg = (r) => (r * 180) / Math.PI;
function endTangent(prev, g) { for (const c of [g.c2, g.c1, prev]) { const v = sub(g.p, c); if (len(v) > 1e-9) return v; } return [1, 0]; }
function startTangent(from, g) { for (const c of [g.c1, g.c2, g.p]) { const v = sub(c, from); if (len(v) > 1e-9) return v; } return [1, 0]; }
const segCurv = (from, g, t) => (g.line ? 0 : curvature(from, g.c1, g.c2, g.p, t));
function segIntersect(a, b, c, d) {
  const r = sub(b, a), s = sub(d, c), den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6 ? [t, u] : null;
}

/**
 * Judge a path's curves. Returns { stats, joins, issues } where each issue is { level: 'fail'|'warn'|'note', where, what, fix }.
 * Thresholds: a join whose tangents differ by 0.5 to 12 degrees is an accidental kink; above 12 it is a corner.
 * A smooth join whose curvature changes by more than 50% is G1 (visible as a bump on soft shapes), under 10% is G2.
 */
export function inspectPath(path, { label = 'path' } = {}) {
  const box = bbox(path) || { w: 1, h: 1 }, diag = Math.hypot(box.w, box.h) || 1;
  const issues = [], joins = [];
  let nodes = 0, curves = 0, lines = 0, g1 = 0, g2 = 0, corners = 0, notAtExtrema = 0;
  path.forEach((s, si) => {
    const pts = [s.start, ...s.segs.map((g) => g.p)];
    s.segs.forEach((g, i) => {
      nodes++;
      const from = pts[i];
      if (g.line) lines++; else curves++;
      const segLen = len(sub(g.p, from)) + (g.line ? 0 : len(sub(g.c1, from)) + len(sub(g.c2, g.p)));
      const where = `${label} sub ${si + 1}, segment ${i + 1}`;
      if (segLen < diag * 0.002) issues.push({ level: 'warn', where, what: `tiny segment (${segLen.toFixed(3)} units, under 0.2% of the size)`, fix: 'merge it into its neighbour; tiny segments make kinks and bloat the file' });
      if (!g.line) {
        const chord = len(sub(g.p, from)) || 1e-9, h1 = len(sub(g.c1, from)) / chord, h2 = len(sub(g.p, g.c2)) / chord;
        if (segIntersect(from, g.c1, g.c2, g.p)) issues.push({ level: 'warn', where, what: 'handles cross each other', fix: 'shorten both handles until they no longer cross; crossed handles make a bulge or a loop' });
        if ((h1 < 1e-6) !== (h2 < 1e-6)) issues.push({ level: 'note', where, what: 'one handle retracted, the other not', fix: 'give both ends a handle (about a third of the chord) unless this end is a deliberate corner' });
        if (h1 > 1.2 || h2 > 1.2) issues.push({ level: 'warn', where, what: `handle longer than 1.2x its chord (${Math.max(h1, h2).toFixed(2)})`, fix: 'add a node at the extreme point instead of stretching one handle' });
        const ex = extremaT(from, g.c1, g.c2, g.p).filter((t) => t > 0.08 && t < 0.92);
        if (ex.length && chord > diag * 0.05) notAtExtrema++;
      }
    });
    const joinCount = s.closed ? s.segs.length : s.segs.length - 1;
    for (let j = 0; j < joinCount; j++) {
      const a = s.segs[j], b = s.segs[(j + 1) % s.segs.length];
      const aFrom = pts[j], node = a.p;
      const tin = endTangent(aFrom, a), tout = startTangent(node, b);
      const turn = Math.abs(deg(wrap(ang(tout) - ang(tin))));
      const kin = segCurv(aFrom, a, 1), kout = segCurv(node, b, 0);
      const jump = Math.abs(kin - kout) / Math.max(Math.abs(kin), Math.abs(kout), 1e-9);
      const kind = turn >= 12 ? 'corner' : turn >= 0.5 ? 'kink' : Math.max(Math.abs(kin), Math.abs(kout)) * diag < 0.05 || jump < 0.1 ? 'G2' : 'G1';
      joins.push({ at: node.map((v) => +v.toFixed(2)), kind, turn: +turn.toFixed(2), jump: +jump.toFixed(2) });
      const where = `${label} sub ${si + 1}, node at (${node.map((v) => v.toFixed(1)).join(', ')})`;
      if (kind === 'kink') issues.push({ level: 'fail', where, what: `near-smooth kink: tangents differ by ${turn.toFixed(1)} degrees`, fix: 'make the handles collinear (smooth node) or make it a clear corner; a 1 to 12 degree break reads as a mistake' });
      else if (kind === 'G1') { g1++; if (jump > 0.5 && !a.line && !b.line) issues.push({ level: 'note', where, what: `tangent-continuous but curvature jumps ${(jump * 100).toFixed(0)}% (G1)`, fix: 'on a soft shape, rebalance handle lengths (or draw it with hobby()) so the curvature comb has no step' }); }
      else if (kind === 'G2') g2++;
      else corners++;
    }
    if (!s.closed && s.segs.length) issues.push({ level: 'note', where: `${label} sub ${si + 1}`, what: 'open subpath', fix: 'close it (Z) if it is meant to be filled' });
  });
  // Self-intersections, on a coarse flattening, per subpath.
  flatten(path, diag * 0.002).forEach(({ pts, closed }, si) => {
    const P = closed ? [...pts, pts[0]] : pts;
    let hits = 0;
    for (let i = 0; i < P.length - 1 && hits < 3; i++) for (let j = i + 2; j < P.length - 1; j++) {
      if (closed && i === 0 && j === P.length - 2) continue;
      if (segIntersect(P[i], P[i + 1], P[j], P[j + 1])) { hits++; break; }
    }
    if (hits) issues.push({ level: 'warn', where: `${label} sub ${si + 1}`, what: 'the outline crosses itself', fix: 'redraw so it does not cross; crossings fill unpredictably and break when the mark is cut or embroidered' });
  });
  if (notAtExtrema > Math.max(2, curves * 0.25)) issues.push({ level: 'note', where: label, what: `${notAtExtrema} curves have their extreme point between nodes`, fix: 'put nodes at the horizontal and vertical extremes with flat handles: easier to edit, cleaner at small sizes' });
  const { area } = areaAndCentroid(path);
  return { stats: { subpaths: path.length, nodes, curves, lines, corners, G1: g1, G2: g2, area: Math.abs(area), box }, joins, issues };
}

/** SVG overlay for looking at curves: outline, nodes, handles, and the curvature comb (spines normal to the curve). */
export function combOverlay(path, { size = 800, combScale = null, dp = 2 } = {}) {
  const box = bbox(path), pad = Math.max(box.w, box.h) * 0.12;
  const vb = [box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2], unit = vb[2] / size;
  let kmax = 0;
  const samples = [];
  for (const s of path) {
    let cur = s.start;
    for (const g of s.segs) {
      if (!g.line) for (let i = 0; i <= 24; i++) {
        const t = i / 24, p = bez(cur, g.c1, g.c2, g.p, t), d = bezD1(cur, g.c1, g.c2, g.p, t), k = curvature(cur, g.c1, g.c2, g.p, t), l = len(d) || 1;
        samples.push({ p, n: [-d[1] / l, d[0] / l], k }); kmax = Math.max(kmax, Math.abs(k));
      }
      cur = g.p;
    }
  }
  const sc = combScale ?? (kmax ? (Math.max(box.w, box.h) * 0.18) / kmax : 0);
  const f = (v) => +v.toFixed(dp);
  let spines = '', envelope = '';
  for (const { p, n, k } of samples) {
    const q = [p[0] - n[0] * k * sc, p[1] - n[1] * k * sc];
    spines += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`;
    envelope += (envelope ? 'L' : 'M') + `${f(q[0])} ${f(q[1])}`;
  }
  let nodes = '', handles = '';
  for (const s of path) {
    let cur = s.start;
    for (const g of s.segs) {
      if (!g.line) handles += `M${f(cur[0])} ${f(cur[1])}L${f(g.c1[0])} ${f(g.c1[1])}M${f(g.p[0])} ${f(g.p[1])}L${f(g.c2[0])} ${f(g.c2[1])}`;
      const r = unit * 3.2;
      nodes += `<rect x="${f(g.p[0] - r)}" y="${f(g.p[1] - r)}" width="${f(r * 2)}" height="${f(r * 2)}"/>`;
      cur = g.p;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(' ')}" width="${size}" height="${Math.round((size * vb[3]) / vb[2])}">
<rect x="${f(vb[0])}" y="${f(vb[1])}" width="${f(vb[2])}" height="${f(vb[3])}" fill="#101214"/>
<path d="${toD(path, dp)}" fill="#2a2e33" fill-rule="evenodd"/>
<path d="${spines}" stroke="#5aa9e6" stroke-width="${f(unit * 0.8)}" fill="none" opacity=".55"/>
<path d="${toD(path, dp)}" stroke="#eeeeea" stroke-width="${f(unit * 1.4)}" fill="none"/>
<path d="${handles}" stroke="#e8b23a" stroke-width="${f(unit * 0.9)}" fill="none"/>
<g fill="#e8b23a">${nodes}</g>
</svg>`;
}

/** Read every path-like element of an SVG document into one path list per element, with transforms applied. */
export async function pathsFromSvg(src) {
  const { parseXml, walk } = await import('../lib/svg.mjs');
  const { parseTransform, rectPath, ellipsePath, polyPath } = await import('../lib/path.mjs');
  const doc = parseXml(src), out = [];
  const visit = (el, m) => {
    if (!el.tag || el.tag === '#text' || ['defs', 'clipPath', 'mask', 'pattern', 'symbol', 'style', 'title', 'desc', 'metadata'].includes(el.tag)) return;
    const M = mul(m, parseTransform(el.attrs.transform));
    const a = el.attrs, n = (k) => parseFloat(a[k]) || 0;
    let p = null;
    if (el.tag === 'path') p = parsePath(a.d || '');
    else if (el.tag === 'rect') p = rectPath(n('x'), n('y'), n('width'), n('height'), n('rx') || n('ry'), n('ry') || n('rx'));
    else if (el.tag === 'circle') p = ellipsePath(n('cx'), n('cy'), n('r'), n('r'));
    else if (el.tag === 'ellipse') p = ellipsePath(n('cx'), n('cy'), n('rx'), n('ry'));
    else if (el.tag === 'polygon' || el.tag === 'polyline') { const v = (a.points || '').split(/[\s,]+/).filter(Boolean).map(Number), pts = []; for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]); p = polyPath(pts, el.tag === 'polygon'); }
    if (p) out.push({ id: a.id || null, tag: el.tag, path: transformPath(p, M), stroked: !!(a.stroke && a.stroke !== 'none'), d: a.d || null });
    for (const c of el.children || []) visit(c, M);
  };
  visit(doc, [1, 0, 0, 1, 0, 0]);
  return out;
}
