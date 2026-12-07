// Seeded randomness: the same seed always draws the same thing, so a mark or a palette can be named by its seed.

/** Hash any string or number to a 32-bit seed (FNV-1a). */
export function seedOf(value) {
  let h = 0x811c9dc5;
  for (const ch of String(value)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

/** mulberry32: small, fast, good enough for drawing. Returns a function giving floats in [0, 1). */
export function rng(seed) {
  let a = seedOf(seed);
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (lo, hi) => lo + (hi - lo) * next();
  next.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * next());
  next.pick = (list) => list[Math.floor(next() * list.length)];
  next.normal = (mean = 0, sd = 1) => {
    const u = Math.max(next(), 1e-12), v = next();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  next.shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return next;
}
