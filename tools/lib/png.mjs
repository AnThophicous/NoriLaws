// PNG encode and decode with node:zlib only. Decodes every standard PNG: colour types 0, 2, 3, 4, 6, bit depths 1 to 16,
// Adam7 interlacing, tRNS transparency. Encodes 8-bit RGBA. Images are { w, h, data } with data an RGBA Uint8Array.
import { inflateSync, deflateSync } from 'node:zlib';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** Encode RGBA 8-bit. Each row uses the filter that gives the smallest sum of absolute values (the usual heuristic). */
export function encodePng({ w, h, data }) {
  const stride = w * 4, raw = Buffer.alloc((stride + 1) * h), line = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const row = data.subarray(y * stride, (y + 1) * stride), prev = y ? data.subarray((y - 1) * stride, y * stride) : null;
    let best = 0, bestSum = Infinity;
    for (let f = 0; f < 5; f++) {
      let sum = 0;
      for (let i = 0; i < stride; i++) {
        const a = i >= 4 ? row[i - 4] : 0, b = prev ? prev[i] : 0, c = prev && i >= 4 ? prev[i - 4] : 0;
        const v = (row[i] - predict(f, a, b, c)) & 255;
        sum += v < 128 ? v : 256 - v;
      }
      if (sum < bestSum) { bestSum = sum; best = f; }
    }
    raw[y * (stride + 1)] = best;
    for (let i = 0; i < stride; i++) {
      const a = i >= 4 ? row[i - 4] : 0, b = prev ? prev[i] : 0, c = prev && i >= 4 ? prev[i - 4] : 0;
      line[i] = (row[i] - predict(best, a, b, c)) & 255;
    }
    line.copy(raw, y * (stride + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

function predict(f, a, b, c) {
  if (f === 0) return 0;
  if (f === 1) return a;
  if (f === 2) return b;
  if (f === 3) return (a + b) >> 1;
  const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };
const ADAM7 = [[0, 0, 8, 8], [4, 0, 8, 8], [0, 4, 4, 8], [2, 0, 4, 4], [0, 2, 2, 4], [1, 0, 2, 2], [0, 1, 1, 2]];

export function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG file');
  let p = 8, w = 0, h = 0, depth = 0, ct = 0, il = 0, palette = null, trns = null;
  const idat = [];
  while (p + 8 <= buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    p += 12 + len;
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ct = d[9]; il = d[12]; }
    else if (type === 'PLTE') palette = d;
    else if (type === 'tRNS') trns = d;
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
  }
  if (!CHANNELS[ct]) throw new Error(`PNG colour type ${ct} is not valid`);
  const ch = CHANNELS[ct], bitsPP = ch * depth, bpp = Math.max(1, bitsPP >> 3);
  const raw = inflateSync(Buffer.concat(idat));
  const out = new Uint8Array(w * h * 4);
  let off = 0;
  const passes = il ? ADAM7 : [[0, 0, 1, 1]];
  for (const [x0, y0, dx, dy] of passes) {
    const pw = Math.ceil((w - x0) / dx), ph = Math.ceil((h - y0) / dy);
    if (pw <= 0 || ph <= 0) continue;
    const stride = Math.ceil((pw * bitsPP) / 8);
    let prev = new Uint8Array(stride), cur = new Uint8Array(stride);
    for (let y = 0; y < ph; y++) {
      const f = raw[off];
      for (let i = 0; i < stride; i++) {
        const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
        cur[i] = (raw[off + 1 + i] + predict(f, a, b, c)) & 255;
      }
      off += stride + 1;
      for (let x = 0; x < pw; x++) {
        const px = readPixel(cur, x, ct, depth, ch, palette, trns);
        const o = ((y0 + y * dy) * w + (x0 + x * dx)) * 4;
        out[o] = px[0]; out[o + 1] = px[1]; out[o + 2] = px[2]; out[o + 3] = px[3];
      }
      [prev, cur] = [cur, prev];
    }
  }
  return { w, h, data: out };
}

function sample(row, index, depth) {
  if (depth === 8) return row[index];
  if (depth === 16) return row[index * 2];
  const perByte = 8 / depth, byte = row[Math.floor(index / perByte)], shift = 8 - depth * ((index % perByte) + 1);
  return (byte >> shift) & ((1 << depth) - 1);
}
function readPixel(row, x, ct, depth, ch, palette, trns) {
  const scale = depth < 8 ? 255 / ((1 << depth) - 1) : 1;
  if (ct === 3) {
    const i = sample(row, x, depth);
    return [palette[i * 3], palette[i * 3 + 1], palette[i * 3 + 2], trns && i < trns.length ? trns[i] : 255];
  }
  const v = (k) => sample(row, x * ch + k, depth);
  if (ct === 0) {
    const raw = v(0), g = Math.round(raw * scale);
    const transparent = trns && trns.readUInt16BE(0) === (depth === 16 ? (row[x * 2] << 8) | row[x * 2 + 1] : raw);
    return [g, g, g, transparent ? 0 : 255];
  }
  if (ct === 4) return [v(0), v(0), v(0), v(1)];
  if (ct === 2) {
    const rgb = [v(0), v(1), v(2)];
    const transparent = trns && depth === 8 && trns[1] === rgb[0] && trns[3] === rgb[1] && trns[5] === rgb[2];
    return [...rgb, transparent ? 0 : 255];
  }
  return [v(0), v(1), v(2), v(3)];
}

/** Blank image filled with an RGBA colour (0..255). */
export function blank(w, h, rgba = [0, 0, 0, 0]) {
  const data = new Uint8Array(w * h * 4);
  for (let i = 0; i < w * h; i++) data.set(rgba, i * 4);
  return { w, h, data };
}

/** Draw src onto dst at (x, y), source-over, optional integer nearest-neighbour zoom. */
export function blit(dst, src, x, y, zoom = 1) {
  for (let sy = 0; sy < src.h * zoom; sy++) {
    const dy = y + sy;
    if (dy < 0 || dy >= dst.h) continue;
    for (let sx = 0; sx < src.w * zoom; sx++) {
      const dx = x + sx;
      if (dx < 0 || dx >= dst.w) continue;
      const s = ((Math.floor(sy / zoom) * src.w) + Math.floor(sx / zoom)) * 4, d = (dy * dst.w + dx) * 4;
      const a = src.data[s + 3] / 255;
      if (a === 0) continue;
      const da = dst.data[d + 3] / 255, oa = a + da * (1 - a);
      for (let k = 0; k < 3; k++) dst.data[d + k] = Math.round((src.data[s + k] * a + dst.data[d + k] * da * (1 - a)) / (oa || 1));
      dst.data[d + 3] = Math.round(oa * 255);
    }
  }
  return dst;
}

/** Area-average downscale by an integer factor. */
export function downscale(img, factor) {
  const w = Math.floor(img.w / factor), h = Math.floor(img.h / factor), out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let j = 0; j < factor; j++) for (let i = 0; i < factor; i++) {
      const s = ((y * factor + j) * img.w + x * factor + i) * 4, al = img.data[s + 3];
      r += img.data[s] * al; g += img.data[s + 1] * al; b += img.data[s + 2] * al; a += al;
    }
    const o = (y * w + x) * 4;
    out[o] = a ? Math.round(r / a) : 0; out[o + 1] = a ? Math.round(g / a) : 0; out[o + 2] = a ? Math.round(b / a) : 0;
    out[o + 3] = Math.round(a / (factor * factor));
  }
  return { w, h, data: out };
}
