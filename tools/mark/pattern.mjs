// Pattern engine: the 17 wallpaper groups, rosettes (cyclic and dihedral), Truchet and Smith tiles, half-drop and brick
// repeats. A motif is a path drawn inside one cell; the engine places its symmetric copies and tiles them.
import { mul, apply, transformPath, toD, bbox, rotate, translate } from '../lib/path.mjs';
import { arcBand, bar, polygon } from './curve.mjs';
import { rng } from '../lib/random.mjs';

const S3 = Math.sqrt(3);

/**
 * Wallpaper groups as affine maps in fractional (lattice) coordinates, from the International Tables for
 * Crystallography, plane groups 1 to 17. Each entry: [m11, m12, m21, m22, t1, t2] meaning
 * (x, y) -> (m11 x + m12 y + t1, m21 x + m22 y + t2).
 */
const OPS = {
  p1: [[1, 0, 0, 1, 0, 0]],
  p2: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0]],
  pm: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 0, 0]],
  pg: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 0, 0.5]],
  cm: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0.5, 0.5], [-1, 0, 0, 1, 0.5, 0.5]],
  pmm: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0]],
  pmg: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [-1, 0, 0, 1, 0.5, 0], [1, 0, 0, -1, 0.5, 0]],
  pgg: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [-1, 0, 0, 1, 0.5, 0.5], [1, 0, 0, -1, 0.5, 0.5]],
  cmm: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0],
    [1, 0, 0, 1, 0.5, 0.5], [-1, 0, 0, -1, 0.5, 0.5], [-1, 0, 0, 1, 0.5, 0.5], [1, 0, 0, -1, 0.5, 0.5]],
  p4: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [0, -1, 1, 0, 0, 0], [0, 1, -1, 0, 0, 0]],
  p4m: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [0, -1, 1, 0, 0, 0], [0, 1, -1, 0, 0, 0],
    [-1, 0, 0, 1, 0, 0], [1, 0, 0, -1, 0, 0], [0, 1, 1, 0, 0, 0], [0, -1, -1, 0, 0, 0]],
  p4g: [[1, 0, 0, 1, 0, 0], [-1, 0, 0, -1, 0, 0], [0, -1, 1, 0, 0, 0], [0, 1, -1, 0, 0, 0],
    [-1, 0, 0, 1, 0.5, 0.5], [1, 0, 0, -1, 0.5, 0.5], [0, 1, 1, 0, 0.5, 0.5], [0, -1, -1, 0, 0.5, 0.5]],
  p3: [[1, 0, 0, 1, 0, 0], [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0]],
  p3m1: [[1, 0, 0, 1, 0, 0], [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0], [0, -1, -1, 0, 0, 0], [-1, 1, 0, 1, 0, 0], [1, 0, 1, -1, 0, 0]],
  p31m: [[1, 0, 0, 1, 0, 0], [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0], [0, 1, 1, 0, 0, 0], [1, -1, 0, -1, 0, 0], [-1, 0, -1, 1, 0, 0]],
  p6: [[1, 0, 0, 1, 0, 0], [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0], [-1, 0, 0, -1, 0, 0], [0, 1, -1, 1, 0, 0], [1, -1, 1, 0, 0, 0]],
  p6m: [[1, 0, 0, 1, 0, 0], [0, -1, 1, -1, 0, 0], [-1, 1, -1, 0, 0, 0], [-1, 0, 0, -1, 0, 0], [0, 1, -1, 1, 0, 0], [1, -1, 1, 0, 0, 0],
    [0, -1, -1, 0, 0, 0], [-1, 1, 0, 1, 0, 0], [1, 0, 1, -1, 0, 0], [0, 1, 1, 0, 0, 0], [1, -1, 0, -1, 0, 0], [-1, 0, -1, 1, 0, 0]],
};
export const GROUPS = Object.keys(OPS);
const HEX = new Set(['p3', 'p3m1', 'p31m', 'p6', 'p6m']);
const SQUARE = new Set(['p4', 'p4m', 'p4g']);

export const GROUP_NOTES = {
  p1: 'translation only: the motif repeats as drawn',
  p2: 'half-turns: every copy has an upside-down twin',
  pm: 'mirrors in one direction',
  pg: 'glide reflections: mirrored copies stepped half a cell, like footprints',
  cm: 'mirrors plus a centred copy: a diagonal, woven rhythm',
  pmm: 'mirrors in both directions: formal, tiled-floor calm',
  pmg: 'mirrors one way, glides the other, half-turns between',
  pgg: 'glides both ways: a basket weave with no mirror line',
  cmm: 'mirrors both ways plus a centred copy',
  p4: 'quarter-turns: pinwheels, motion without mirrors',
  p4m: 'quarter-turns and mirrors: the most formal square pattern',
  p4g: 'quarter-turns with glides: woven, interlaced squares',
  p3: 'third-turns on a triangular lattice',
  p3m1: 'third-turns with mirrors through the turn centres',
  p31m: 'third-turns with mirrors between the turn centres',
  p6: 'sixth-turns: hexagonal pinwheels',
  p6m: 'sixth-turns and mirrors: snowflake symmetry, the richest group',
};

/** Lattice basis for a group and a cell size (in user units). */
function basis(group, cell, ratio = 1) {
  if (HEX.has(group)) return [[cell, 0], [-cell / 2, (cell * S3) / 2]];
  if (SQUARE.has(group)) return [[cell, 0], [0, cell]];
  return [[cell, 0], [0, cell * ratio]];
}
/** Cartesian matrix of a fractional op: B * F * B^-1, translation B * t. */
function cartesian(op, B) {
  const [a, b, c, d, t1, t2] = op;
  const Bm = [B[0][0], B[0][1], B[1][0], B[1][1], 0, 0]; // columns are basis vectors
  const det = Bm[0] * Bm[3] - Bm[1] * Bm[2];
  const Bi = [Bm[3] / det, -Bm[1] / det, -Bm[2] / det, Bm[0] / det, 0, 0];
  const F = [a, c, b, d, 0, 0]; // SVG order: [m11, m21, m12, m22]
  const M = mul(mul(Bm, F), Bi);
  return [M[0], M[1], M[2], M[3], Bm[0] * t1 + Bm[2] * t2, Bm[1] * t1 + Bm[3] * t2];
}

/**
 * Tile a motif with a wallpaper group over a w x h area. The motif is a path in cell coordinates (origin at a lattice
 * point; for hexagonal groups the cell is the rhombus spanned by (cell, 0) and (-cell/2, cell*sqrt(3)/2)).
 * Returns { paths: [path...], cellBox } with every copy already placed.
 */
export function wallpaper(motif, { group = 'p4m', cell = 40, w = 400, h = 400, ratio = 1, origin = [0, 0] } = {}) {
  const ops = OPS[group];
  if (!ops) throw new Error(`unknown group "${group}"; one of ${GROUPS.join(', ')}`);
  const B = basis(group, cell, ratio);
  const placed = ops.map((op) => transformPath(motif, cartesian(op, B)));
  const reach = Math.ceil(Math.max(w, h) / Math.min(Math.hypot(...B[0]), Math.hypot(...B[1]))) + 3;
  const paths = [];
  const mb = bbox(motif) || { x: 0, y: 0, w: cell, h: cell };
  const margin = Math.max(mb.w, mb.h, cell);
  for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) {
    const off = [origin[0] + i * B[0][0] + j * B[1][0], origin[1] + i * B[0][1] + j * B[1][1]];
    if (off[0] < -2 * margin || off[0] > w + 2 * margin || off[1] < -2 * margin || off[1] > h + 2 * margin) continue;
    for (const p of placed) {
      const q = transformPath(p, translate(off[0], off[1]));
      const b = bbox(q);
      if (b && b.x < w && b.y < h && b.x + b.w > 0 && b.y + b.h > 0) paths.push(q);
    }
  }
  return { paths, basis: B };
}

/** Rosette: n copies rotated about a centre; with mirror, the dihedral group (each copy and its reflection). */
export function rosette(motif, { n = 8, center = [0, 0], mirror = false } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const R = rotate((360 * i) / n, center[0], center[1]);
    out.push(transformPath(motif, R));
    if (mirror) {
      const M = mul(R, mul(translate(center[0], center[1]), mul([1, 0, 0, -1, 0, 0], translate(-center[0], -center[1]))));
      out.push(transformPath(motif, M));
    }
  }
  return out;
}

/**
 * Truchet tiling with seeded orientation. kind:
 *  'arcs'    Smith's quarter-circle tiles: two bands joining edge midpoints (endless meandering lines)
 *  'diagonal' half-filled squares (Truchet's original 1704 tile)
 *  'lines'   a diagonal bar per tile (the "10 PRINT" maze)
 *  'dots'    arcs plus a dot where four corners meet, for a textile feel
 */
export function truchet({ cols = 10, rows = 10, cell = 40, kind = 'arcs', weight = 0.22, seed = 1, x = 0, y = 0 } = {}) {
  const r = rng(seed), out = [], wgt = cell * weight;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const X = x + i * cell, Y = y + j * cell, flip = r() < 0.5;
    if (kind === 'arcs' || kind === 'dots') {
      const h = cell / 2;
      if (flip) { out.push(arcBand(X, Y, h, wgt, 0, 90)); out.push(arcBand(X + cell, Y + cell, h, wgt, 180, 270)); }
      else { out.push(arcBand(X + cell, Y, h, wgt, 90, 180)); out.push(arcBand(X, Y + cell, h, wgt, 270, 360)); }
    } else if (kind === 'diagonal') {
      const q = r.int(0, 3), pts = [[X, Y], [X + cell, Y], [X + cell, Y + cell], [X, Y + cell]];
      const tri = [pts[q], pts[(q + 1) % 4], pts[(q + 2) % 4]];
      out.push([{ start: tri[0], segs: [tri[1], tri[2], tri[0]].map((p, k) => ({ c1: p, c2: p, p, line: true })), closed: true }]);
    } else if (kind === 'lines') {
      out.push(flip ? bar([X, Y], [X + cell, Y + cell], wgt, { cap: 'square' }) : bar([X + cell, Y], [X, Y + cell], wgt, { cap: 'square' }));
    } else throw new Error(`unknown truchet kind "${kind}" (arcs, diagonal, lines, dots)`);
  }
  if (kind === 'dots') for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) out.push(polygon(x + i * cell, y + j * cell, wgt * 0.9, 24));
  return out;
}

/** Offset repeats used in textiles: 'block', 'half-drop' (columns shift half a cell down), 'brick' (rows shift half across). */
export function repeat(motif, { cell = 40, w = 400, h = 400, kind = 'half-drop', ratio = 1 } = {}) {
  const ch = cell * ratio, out = [];
  for (let j = -2; j * ch < h + ch; j++) for (let i = -2; i * cell < w + cell; i++) {
    const dx = kind === 'brick' && j % 2 ? cell / 2 : 0, dy = kind === 'half-drop' && i % 2 ? ch / 2 : 0;
    const q = transformPath(motif, translate(i * cell + dx, j * ch + dy));
    const b = bbox(q);
    if (b && b.x < w && b.y < h && b.x + b.w > 0 && b.y + b.h > 0) out.push(q);
  }
  return out;
}

/** Wrap placed paths into an SVG document. fill: colour; ground: background colour or null. */
export function toSvg(paths, { w, h, fill = '#eeeeea', ground = '#111315', dp = 2, title = 'Pattern', evenodd = false } = {}) {
  const d = paths.map((p) => toD(p, dp)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t"><title id="t">${title}</title>` +
    (ground ? `<rect width="${w}" height="${h}" fill="${ground}"/>` : '') +
    `<path d="${d}" fill="${fill}"${evenodd ? ' fill-rule="evenodd"' : ''}/></svg>`;
}

/**
 * A seamless tile for CSS backgrounds (background-image: url(tile.svg)) for square and rectangular groups:
 * the copies that cross the cell edge are included, and the tile's viewBox is exactly one cell.
 */
export function tileSvg(motif, { group = 'p4m', cell = 40, ratio = 1, fill = '#eeeeea', ground = null, dp = 2 } = {}) {
  if (HEX.has(group)) {
    // Rectangular super-cell of a hexagonal lattice: width cell, height cell * sqrt(3).
    const W = cell, H = cell * S3;
    const { paths } = wallpaper(motif, { group, cell, w: W, h: H });
    return toSvg(paths, { w: +W.toFixed(dp), h: +H.toFixed(dp), fill, ground, dp, title: `${group} tile` });
  }
  const W = cell, H = cell * (SQUARE.has(group) ? 1 : ratio);
  const { paths } = wallpaper(motif, { group, cell, w: W, h: H, ratio });
  return toSvg(paths, { w: W, h: +H.toFixed(dp), fill, ground, dp, title: `${group} tile` });
}
