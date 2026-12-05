// The weight map: what the first screen gives weight to, heaviest first.
// weight = the share of the screen an element covers x how strongly it separates from what is behind it (contrast / 21).
// Media cannot be scored by contrast, so it is listed apart with its share of the screen: judge it with the blur test.
// It ranks; it does not measure perception.
function weightMap(limit = 10) {
  const vw = innerWidth, vh = innerHeight, screen = vw * vh;
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };   // any CSS colour, oklch included
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (fg, bg) => { const f = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3])); const [x, y] = [lum(f), lum(bg)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const shown = (r) => Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
  const isMedia = (el) => /^(img|video|canvas|svg|picture)$/i.test(el.tagName);
  // what is painted behind a point: the first opaque colour, or an image (then contrast must be measured on pixels)
  const behind = (el, x, y) => {
    const stack = document.elementsFromPoint(Math.min(Math.max(x, 0), vw - 1), Math.min(Math.max(y, 0), vh - 1));
    for (const e of stack.slice(Math.max(0, stack.indexOf(el)))) {
      if (e !== el && isMedia(e)) return null;
      const s = getComputedStyle(e), c = rgba(s.backgroundColor);
      if (s.backgroundImage.includes('url(') || (s.backgroundImage !== 'none' && c[3] < 1)) return null;
      if (c[3] === 1) return c;
    }
    return [255, 255, 255, 1];
  };
  const label = (el) => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/)[0] : '');
  const ranked = [], media = [];
  for (const el of document.body.querySelectorAll('*')) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    if (s.visibility === 'hidden' || +s.opacity === 0 || r.width < 2 || r.bottom <= 0 || r.top >= vh) continue;
    if (isMedia(el)) { media.push({ el: label(el), share: +(shown(r) / screen * 100).toFixed(1) }); continue; }
    const words = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    if (words.length) {
      const range = document.createRange(); range.setStartBefore(words[0]); range.setEndAfter(words.at(-1));
      const box = range.getBoundingClientRect(), bg = behind(el, box.left + box.width / 2, box.top + box.height / 2);
      const c = bg && ratio(rgba(s.color), bg);
      ranked.push({ el: label(el), text: el.textContent.trim().slice(0, 30), size: s.fontSize, contrast: c ? +c.toFixed(2) : 'on an image: measure the pixels', weight: shown(box) / screen * (c || 10) / 21 });
    }
    const own = rgba(s.backgroundColor);
    if (own[3] > 0 && shown(r) / screen > 0.002 && shown(r) / screen < 0.5) {          // over half the screen is the field, not a weight
      el.style.visibility = 'hidden'; const bg = behind(el, r.left + r.width / 2, r.top + r.height / 2); el.style.visibility = '';
      const c = bg && ratio(own, bg);
      if (c && c > 1.05) ranked.push({ el: label(el), kind: 'surface', contrast: +c.toFixed(2), weight: shown(r) / screen * c / 21 });
    }
  }
  ranked.sort((a, b) => b.weight - a.weight).forEach((r) => (r.weight = +(r.weight * 100).toFixed(2)));
  return { ranked: ranked.slice(0, limit), media };
}
