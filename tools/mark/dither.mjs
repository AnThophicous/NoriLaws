// Dithering and halftone. Error diffusion runs in linear light (sRGB-space diffusion darkens mid-tones), the nearest
// palette colour is chosen in OKLab. Ordered dithering uses Bayer matrices or a void-and-cluster blue-noise map.
import { toLinear, toGamma, linearToOklab, hexToRgb } from '../lib/color.mjs';

/** Error-diffusion kernels: [dx, dy, weight] and the divisor. */
export const KERNELS = {
  floyd: { div: 16, k: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]] },
  atkinson: { div: 8, k: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]] }, // spreads 6/8: highlights blow out, the look of 1984
  jjn: { div: 48, k: [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]] },
  stucki: { div: 42, k: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]] },
  burkes: { div: 32, k: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2]] },
  sierra: { div: 32, k: [[1, 0, 5], [2, 0, 3], [-2, 1, 2], [-1, 1, 4], [0, 1, 5], [1, 1, 4], [2, 1, 2], [-1, 2, 2], [0, 2, 3], [1, 2, 2]] },
  'sierra-lite': { div: 4, k: [[1, 0, 2], [-1, 1, 1], [0, 1, 1]] },
};
export const METHODS = [...Object.keys(KERNELS), 'bayer2', 'bayer4', 'bayer8', 'bluenoise', 'threshold'];

/** Bayer matrix of size n (power of two), recursion D(2n) = [[4D, 4D+2], [4D+3, 4D+1]]. Returns thresholds in (0, 1). */
export function bayer(n) {
  let M = [[0]];
  while (M.length < n) {
    const s = M.length, N = Array.from({ length: s * 2 }, () => new Array(s * 2));
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const v = 4 * M[y][x];
      N[y][x] = v; N[y][x + s] = v + 2; N[y + s][x] = v + 3; N[y + s][x + s] = v + 1;
    }
    M = N;
  }
  const area = n * n;
  return M.map((row) => row.map((v) => (v + 0.5) / area));
}

/** Blue-noise threshold map by void-and-cluster (Ulichney 1993), size x size, toroidal Gaussian energy sigma 1.5. */
const blueCache = new Map();
export function blueNoise(size = 32, seed = 7) {
  const key = `${size}:${seed}`;
  if (blueCache.has(key)) return blueCache.get(key);
  const N = size * size, sigma = 1.5, R = Math.min(size >> 1, 6);
  const kern = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) kern.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))]);
  const energy = new Float64Array(N), bits = new Uint8Array(N);
  const splat = (i, s) => { const x = i % size, y = (i - x) / size; for (const [dx, dy, w] of kern) energy[((y + dy + size) % size) * size + ((x + dx + size) % size)] += s * w; };
  let st = seed >>> 0 || 1;
  const rand = () => { st ^= st << 13; st >>>= 0; st ^= st >>> 17; st ^= st << 5; st >>>= 0; return st / 4294967296; };
  const ones = Math.max(1, Math.round(N * 0.1));
  while ([...bits].filter(Boolean).length < ones) { const i = Math.floor(rand() * N); if (!bits[i]) { bits[i] = 1; splat(i, 1); } }
  const tightest = () => { let b = -1, v = -Infinity; for (let i = 0; i < N; i++) if (bits[i] && energy[i] > v) { v = energy[i]; b = i; } return b; };
  const largestVoid = () => { let b = -1, v = Infinity; for (let i = 0; i < N; i++) if (!bits[i] && energy[i] < v) { v = energy[i]; b = i; } return b; };
  for (let guard = 0; guard < N; guard++) {
    const c = tightest(); bits[c] = 0; splat(c, -1);
    const v = largestVoid();
    if (v === c) { bits[c] = 1; splat(c, 1); break; }
    bits[v] = 1; splat(v, 1);
  }
  const rank = new Int32Array(N).fill(-1), proto = bits.slice(), protoE = energy.slice();
  let count = ones;
  // Phase 1: remove ones from the prototype, ranking downward.
  for (let r = ones - 1; r >= 0; r--) { const c = tightest(); bits[c] = 0; splat(c, -1); rank[c] = r; }
  bits.set(proto); energy.set(protoE);
  // Phase 2 and 3: add zeros into the largest voids, ranking upward.
  for (let r = count; r < N; r++) { const v = largestVoid(); bits[v] = 1; splat(v, 1); rank[v] = r; }
  const map = Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => (rank[y * size + x] + 0.5) / N));
  blueCache.set(key, map);
  return map;
}

function prepPalette(hexes) {
  return hexes.map((h) => {
    const rgb = hexToRgb(h);
    if (!rgb) throw new Error(`palette colour "${h}" is not a hex colour`);
    const lin = rgb.slice(0, 3).map(toLinear);
    return { hex: h, rgb8: rgb.slice(0, 3).map((v) => Math.round(v * 255)), lin, lab: linearToOklab(lin) };
  });
}
function nearest(pal, lin) {
  const lab = linearToOklab(lin.map((v) => Math.max(0, v)));
  let best = 0, bd = Infinity;
  for (let i = 0; i < pal.length; i++) { const p = pal[i].lab, d = (p[0] - lab[0]) ** 2 + (p[1] - lab[1]) ** 2 + (p[2] - lab[2]) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
}

/**
 * Dither an RGBA image to a palette. method: floyd | atkinson | jjn | stucki | burkes | sierra | sierra-lite |
 * bayer2 | bayer4 | bayer8 | bluenoise | threshold. serpentine scanning for error diffusion.
 */
export function dither(img, palette, { method = 'floyd', serpentine = true, strength = 1 } = {}) {
  const pal = prepPalette(palette), { w, h } = img, out = new Uint8Array(w * h * 4);
  const buf = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) buf[i * 3 + k] = toLinear(img.data[i * 4 + k] / 255);
  const put = (i, idx) => { out.set(pal[idx].rgb8, i * 4); out[i * 4 + 3] = img.data[i * 4 + 3]; };
  if (KERNELS[method]) {
    const { div, k } = KERNELS[method];
    for (let y = 0; y < h; y++) {
      const rev = serpentine && y % 2 === 1;
      for (let xi = 0; xi < w; xi++) {
        const x = rev ? w - 1 - xi : xi, i = y * w + x;
        const lin = [buf[i * 3], buf[i * 3 + 1], buf[i * 3 + 2]];
        const idx = nearest(pal, lin);
        put(i, idx);
        const err = lin.map((v, c) => (v - pal[idx].lin[c]) * strength);
        for (const [dx0, dy, wgt] of k) {
          const dx = rev ? -dx0 : dx0, X = x + dx, Y = y + dy;
          if (X < 0 || X >= w || Y >= h) continue;
          const j = (Y * w + X) * 3;
          for (let c = 0; c < 3; c++) buf[j + c] += (err[c] * wgt) / div;
        }
      }
    }
    return { w, h, data: out };
  }
  if (method === 'threshold' || method.startsWith('bayer') || method === 'bluenoise') {
    const map = method === 'bluenoise' ? blueNoise(32) : method === 'threshold' ? [[0.5]] : bayer(Number(method.slice(5)) || 4);
    const n = map.length;
    // Ordered dithering to an arbitrary palette: offset the colour by the threshold times the palette's typical spacing.
    let spread = 0;
    for (let a = 0; a < pal.length; a++) for (let b = a + 1; b < pal.length; b++) spread = Math.max(spread, Math.hypot(...pal[a].lin.map((v, c) => v - pal[b].lin[c])));
    const step = (spread / Math.max(1, pal.length - 1)) * strength;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, t = map[y % n][x % n] - 0.5;
      const lin = [buf[i * 3] + t * step, buf[i * 3 + 1] + t * step, buf[i * 3 + 2] + t * step];
      put(i, nearest(pal, lin));
    }
    return { w, h, data: out };
  }
  throw new Error(`unknown method "${method}"; one of ${METHODS.join(', ')}`);
}

/** Box resample to a new width (keeps aspect). */
export function resize(img, width) {
  const s = img.w / width, W = Math.max(1, Math.round(width)), H = Math.max(1, Math.round(img.h / s)), out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const x0 = Math.floor(x * s), x1 = Math.max(x0 + 1, Math.floor((x + 1) * s)), y0 = Math.floor(y * s), y1 = Math.max(y0 + 1, Math.floor((y + 1) * s));
    const acc = [0, 0, 0, 0]; let n = 0;
    for (let yy = y0; yy < Math.min(y1, img.h); yy++) for (let xx = x0; xx < Math.min(x1, img.w); xx++) {
      const o = (yy * img.w + xx) * 4; for (let k = 0; k < 4; k++) acc[k] += img.data[o + k]; n++;
    }
    for (let k = 0; k < 4; k++) out[(y * W + x) * 4 + k] = Math.round(acc[k] / (n || 1));
  }
  return { w: W, h: H, data: out };
}

/** Nearest-neighbour upscale by an integer factor: shows each dithered pixel as a crisp square. */
export function pixelate(img, k) {
  const W = img.w * k, H = img.h * k, out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out.set(img.data.subarray(((Math.floor(y / k) * img.w) + Math.floor(x / k)) * 4, ((Math.floor(y / k) * img.w) + Math.floor(x / k)) * 4 + 4), (y * W + x) * 4);
  return { w: W, h: H, data: out };
}

/**
 * AM halftone as SVG: dots on a grid rotated by `angle`, dot area proportional to darkness (radius = cell * sqrt(a / pi),
 * not linear in coverage). Measured on luminance in linear light.
 */
export function halftone(img, { cell = 8, angle = 45, ink = '#111315', paper = '#eeeeea', width = null, shape = 'circle', dp = 2 } = {}) {
  const W = width || img.w, sc = W / img.w, H = Math.round(img.h * sc);
  const rad = (angle * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad), diag = Math.hypot(W, H);
  const lum = (x, y) => {
    const X = Math.min(img.w - 1, Math.max(0, Math.floor(x / sc))), Y = Math.min(img.h - 1, Math.max(0, Math.floor(y / sc))), o = (Y * img.w + X) * 4;
    const a = img.data[o + 3] / 255;
    const l = 0.2126 * toLinear(img.data[o] / 255) + 0.7152 * toLinear(img.data[o + 1] / 255) + 0.0722 * toLinear(img.data[o + 2] / 255);
    return a * l + (1 - a);
  };
  let d = '';
  const f = (v) => +v.toFixed(dp);
  for (let v = -diag; v <= diag; v += cell) for (let u = -diag; u <= diag; u += cell) {
    const x = W / 2 + u * c - v * s, y = H / 2 + u * s + v * c;
    if (x < -cell || y < -cell || x > W + cell || y > H + cell) continue;
    // Perceived darkness: back to gamma space so a 50% grey makes a 50% dot.
    const dark = 1 - toGamma(lum(x, y));
    if (dark < 0.02) continue;
    const r = Math.min(cell * 0.7071, cell * Math.sqrt(dark / Math.PI));
    if (shape === 'square') { const half = r * 0.886; d += `M${f(x - half)} ${f(y - half)}h${f(half * 2)}v${f(half * 2)}h${f(-half * 2)}z`; }
    else d += `M${f(x + r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0z`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${paper}"/><path d="${d}" fill="${ink}"/></svg>`;
}
