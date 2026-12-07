// Measurements an agent can take on its own render, so "it looks balanced" becomes a number it can check.

/** Ink = pixels that differ from the ground: alpha above 10% on a transparent render. */
export function inkMask(img, threshold = 26) {
  const m = new Uint8Array(img.w * img.h);
  for (let i = 0; i < m.length; i++) m[i] = img.data[i * 4 + 3] > threshold ? 1 : 0;
  return m;
}

export function measureInk(img) {
  const { w, h } = img, m = inkMask(img);
  let x0 = w, y0 = h, x1 = -1, y1 = -1, n = 0, sx = 0, sy = 0, sw = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!m[i]) continue;
    n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    const a = img.data[i * 4 + 3] / 255; sx += x * a; sy += y * a; sw += a;
  }
  if (!n) return { empty: true };
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const centroid = [sx / sw, sy / sw], boxCentre = [x0 + bw / 2, y0 + bh / 2];
  // Mirror symmetry: share of ink pixels whose mirror across the box's vertical (or horizontal) axis is also ink.
  let mirV = 0, mirH = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!m[y * w + x]) continue;
    if (m[y * w + (x0 + x1 - x)]) mirV++;
    if (m[(y0 + y1 - y) * w + x]) mirH++;
  }
  return {
    empty: false,
    box: { x: x0, y: y0, w: bw, h: bh },
    margins: { left: x0 / w, right: (w - 1 - x1) / w, top: y0 / h, bottom: (h - 1 - y1) / h },
    coverage: n / (w * h),
    fillOfBox: n / (bw * bh),
    centroidOffset: [(centroid[0] - boxCentre[0]) / bw, (centroid[1] - boxCentre[1]) / bh],
    symmetry: { vertical: mirV / n, horizontal: mirH / n },
    components: components(m, w, h),
  };
}

/** Count connected ink regions (8-connected) and holes (4-connected background regions not touching the edge). */
export function components(m, w, h) {
  const seen = new Uint8Array(w * h);
  let parts = 0, holes = 0, minPart = 0;
  const minArea = Math.max(2, Math.round(w * h * 0.00005));
  const stack = [];
  const fill = (start, val, eight) => {
    let area = 0, edge = false;
    stack.push(start); seen[start] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % w, y = (i - x) / w;
      area++;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        if (!eight && dx && dy) continue;
        const X = x + dx, Y = y + dy;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const j = Y * w + X;
        if (!seen[j] && m[j] === val) { seen[j] = 1; stack.push(j); }
      }
    }
    return { area, edge };
  };
  for (let i = 0; i < w * h; i++) {
    if (seen[i]) continue;
    if (m[i]) { const r = fill(i, 1, true); if (r.area >= minArea) parts++; else minPart++; }
    else { const r = fill(i, 0, false); if (!r.edge && r.area >= minArea) holes++; }
  }
  return { parts, holes, specks: minPart };
}

/** Distinct colours that cover at least `min` of the ink, as hex with their share. */
export function dominantColors(img, min = 0.01) {
  const counts = new Map();
  let total = 0;
  for (let i = 0; i < img.data.length; i += 4) {
    if (img.data[i + 3] < 200) continue;
    const key = ((img.data[i] >> 3) << 10) | ((img.data[i + 1] >> 3) << 5) | (img.data[i + 2] >> 3);
    counts.set(key, (counts.get(key) || 0) + 1); total++;
  }
  return [...counts.entries()].map(([k, n]) => ({
    hex: '#' + [(k >> 10) & 31, (k >> 5) & 31, k & 31].map((v) => ((v << 3) | (v >> 2)).toString(16).padStart(2, '0')).join(''),
    share: n / total,
  })).filter((c) => c.share >= min).sort((a, b) => b.share - a.share).slice(0, 12);
}
