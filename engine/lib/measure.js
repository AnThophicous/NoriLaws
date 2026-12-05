// Evaluated inside the page after the runtime is ready. Returns plain JSON.
(() => {
  const canvas = document.querySelector('.n-v.on .n-canvas') || document.querySelector('.n-canvas');
  const cr = canvas.getBoundingClientRect();
  const label = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + '@L' + (e.dataset.l || '?');
  const out = { canvas: [Math.round(cr.width), Math.round(cr.height)], texts: [], clipped: [], overflow: [], collisions: [], truncated: [] };
  const els = Array.from(canvas.querySelectorAll('*')).filter(e => !e.closest('svg') && !/^(STYLE|SCRIPT|CANVAS)$/.test(e.tagName));
  const cx = document.createElement('canvas'); cx.width = cx.height = 1; const c2 = cx.getContext('2d', { willReadFrequently: true });
  const rgba = str => { c2.clearRect(0, 0, 1, 1); c2.fillStyle = '#000'; c2.fillStyle = str; c2.fillRect(0, 0, 1, 1); const d = c2.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const textEls = [];
  for (const e of els) {
    const nodes = Array.from(e.childNodes).filter(n => n.nodeType === 3 && n.textContent.trim());
    if (!nodes.length) continue;
    const rects = [];
    for (const n of nodes) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && q.height > 1) rects.push([q.left, q.top, q.width, q.height]); }
    if (!rects.length) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    let rotated = false, q = e; while (q && q !== canvas) { const tr = getComputedStyle(q).transform; if (tr && tr !== 'none') { const mm = /matrix\(([^)]+)\)/.exec(tr); if (mm) { const v = mm[1].split(',').map(Number); if (Math.abs(v[1]) > .01 || Math.abs(v[2]) > .01) rotated = true; } } const rt = getComputedStyle(q).rotate; if (rt && rt !== 'none' && parseFloat(rt) !== 0) rotated = true; q = q.parentElement; }
    const m = [0].concat(rgba(cs.color));
    let op = 1, p = e; while (p && p !== document.body) { op *= parseFloat(getComputedStyle(p).opacity); p = p.parentElement; }
    textEls.push({ e, sel: label(e), rects, color: [m[1], m[2], m[3], m[4] * op], fs: parseFloat(cs.fontSize), fw: +cs.fontWeight || 400, inv: cs.mixBlendMode === 'difference', text: nodes.map(n => n.textContent.trim()).join(' ').slice(0, 28), scatter: !!e.closest('.n-sc'), rotated });
  }
  for (const t of textEls) {
    out.texts.push({ rotated: t.rotated, sel: t.sel, rects: t.rects.map(r => r.map(Math.round)), color: t.color, fs: t.fs, fw: t.fw, inv: t.inv, text: t.text });
    // clipped by an overflow ancestor or the canvas
    let a = t.e, hit = null;
    const union = t.rects.reduce((u, r) => [Math.min(u[0], r[0]), Math.min(u[1], r[1]), Math.max(u[2], r[0] + r[2]), Math.max(u[3], r[1] + r[3])], [1e9, 1e9, -1e9, -1e9]);
    while (a && a !== canvas.parentElement) {
      const cs = getComputedStyle(a);
      if (a === canvas || (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') ) {
        const r = a.getBoundingClientRect(); const tol = 1.5;
        const cut = Math.max(r.left - union[0], union[2] - r.right, r.top - union[1], union[3] - r.bottom);
        if (cut > tol && !(a === canvas && t.scatter)) { hit = { by: a === canvas ? 'canvas edge' : label(a), px: Math.round(cut) }; break; }
      }
      a = a.parentElement;
    }
    if (hit) out.clipped.push({ sel: t.sel, text: t.text, ...hit });
    const cs = getComputedStyle(t.e);
    if (cs.textOverflow === 'ellipsis' && t.e.scrollWidth > t.e.clientWidth + 1) out.truncated.push({ sel: t.sel, text: t.text });
    if (cs.overflowX === 'visible' && !t.e.closest('.n-fl') && t.e.scrollWidth > t.e.clientWidth + 3 && t.e.clientWidth > 0 && !t.scatter && cs.display !== 'inline') out.overflow.push({ sel: t.sel, px: t.e.scrollWidth - t.e.clientWidth });
  }
  // text/text collisions
  for (let i = 0; i < textEls.length; i++) for (let j = i + 1; j < textEls.length; j++) {
    const A = textEls[i], B = textEls[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    let worst = 0;
    for (const a of A.rects) for (const b of B.rects) {
      const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
      if (w > 2 && h > 2) worst = Math.max(worst, (w * h) / Math.min(a[2] * a[3], b[2] * b[3]));
    }
    if (worst > .12) out.collisions.push({ a: A.sel, b: B.sel, pct: Math.round(worst * 100), at: A.text + ' | ' + B.text });
  }
  out.arts = Array.from(canvas.querySelectorAll('[data-art]')).filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); let t = []; try { t = JSON.parse(e.dataset.art).t; } catch (x) {} return { sel: label(e), l: +e.dataset.l || 0, area: Math.round(r.width * r.height), t, lum: e.dataset.lum ? +e.dataset.lum : null }; });
  out.fonts = Array.from(document.fonts).map(f => f.family.replace(/"/g, '') + ':' + f.status).filter((v, i, a) => a.indexOf(v) === i);
  out.errors = (window.__NORI && window.__NORI.errors) || [];
  out.stats = (window.__NORI && window.__NORI.stats) || {};
  out.ms = window.__NORI && window.__NORI.ms; out.gl = window.__NORI && window.__NORI.glInfo;
  return out;
})()
