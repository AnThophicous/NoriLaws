// Compact report: at most ~20 short lines.
import { relative } from 'node:path';
const kb = n => (n / 1024).toFixed(0) + ' KB';
const q = s => s.length > 22 ? s.slice(0, 21) + '~' : s;
export function report(R) {
  const L = []; const { file, ctx, build, cap, lint, outHtml, outPng, force, sheet, crop } = R;
  const errs = ctx.problems.filter(p => p.level === 'error'), warns = ctx.problems.filter(p => p.level === 'warn');
  const ok = !errs.length && !R.fatal;
  const v = ctx.variants;
  const size = v[0] ? `${v[0].size[0]}x${v[0].size[1]}` : '?';
  L.push(`${ok ? 'OK' : 'FAIL'} ${file}  canvas ${size}${v.length > 1 ? `  ${v.length} variants` : ''}${cap ? `  png ${cap.size[0]}x${cap.size[1]} ${kb(cap.png.length)}` : ''}  ${cap ? `${cap.timing.total} ms (browser ${cap.timing.launch}, load ${cap.timing.page}, of which runtime ${cap.measure?.ms ?? '?'})` : `compile ${build?.ms ?? 0} ms`}${force && errs.length ? '  (rendered anyway: --force)' : ''}`);
  if (R.fatal) L.push(`fatal: ${R.fatal}`);
  const shownErr = errs.slice(0, 8); for (const p of shownErr) L.push(`error L${p.line}: ${p.msg}`);
  if (errs.length > shownErr.length) L.push(`error: +${errs.length - shownErr.length} more (fix these first)`);
  if (errs.length && !cap) L.push('no PNG written: fix the errors above (or --force to render anyway)');
  for (const p of warns.slice(0, 4)) L.push(`warn L${p.line}: ${p.msg}`);
  if (build && build.assets) {
    const f = build.assets.fonts; if (f.length) L.push('fonts: ' + f.map(x => `${x.fam} ${x.failed ? x.status + ' -> system fallback' : 'ok'}`).join(' | '));
    const ic = build.assets.icons; if (ic.length) { const bad = ic.filter(x => !x.svg); L.push(`icons: ${ic.length - bad.length}/${ic.length} ok` + (bad.length ? `  MISSING ${bad.map(x => x.name + ' (' + x.status + ')').join(', ')} -> placeholder box` : '')); }
    const im = build.assets.images.filter(x => !x.uri); for (const x of im) L.push(`image MISSING ${x.src}: ${x.status}`);
  }
  if (cap) {
    const M = cap.measure;
    if (M) {
      const arts = M.stats?.arts ?? 0;
      L.push(`art: ${arts} drawn (${M.gl}); runtime errors: ${M.errors.length ? M.errors.slice(0, 3).join(' | ') : 'none'}`);
      const worst = cap.contrast.slice().sort((a, b) => a.ratio / a.need - b.ratio / b.need)[0];
      const bad = cap.contrast.filter(c => c.ratio < c.need);
      if (worst) L.push(`contrast: worst ${worst.ratio.toFixed(1)}:1 "${q(worst.text)}" ${worst.sel} (needs ${worst.need})${bad.length > 1 ? `; ${bad.length} texts below their threshold` : ''}${bad.length ? '  cure: darker/lighter fg, a tint panel, or move it off the bright area' : ''}`);
      const parts = [];
      parts.push(M.overflow.length ? 'overflow ' + M.overflow.slice(0, 3).map(o => `${o.sel} +${o.px}px`).join(', ') : 'overflow none');
      parts.push(M.clipped.length ? 'CLIPPED ' + M.clipped.slice(0, 3).map(o => `${o.sel} "${q(o.text)}" by ${o.by} ${o.px}px`).join(', ') : 'clipped none');
      if (M.truncated.length) parts.push('ellipsis ' + M.truncated.slice(0, 2).map(o => o.sel).join(', '));
      L.push(parts.join('  '));
      L.push(M.collisions.length ? 'collisions: ' + M.collisions.slice(0, 3).map(c => `${c.a} x ${c.b} ${c.pct}% ("${q(c.at)}")`).join(', ') : 'collisions: none');
    } else if (R.sheet) L.push('contact sheet: judge the variants side by side, then render the chosen one alone');
  }
  if (cap && cap.cropError) L.push(`crop: ${cap.cropError}`);
  const sl = lint || []; if (sl.length) { L.push(`slop (${sl.length}):`); for (const s of sl.slice(0, 5)) L.push(`  ${s.id}: ${s.msg}`); if (sl.length > 5) L.push(`  +${sl.length - 5} more`); } else if (ok) L.push('slop: clean');
  if (outHtml) L.push(`html ${outHtml}${outPng ? `\npng  ${outPng}` : ''}`);
  if (!R.hasBrowser) L.push('NO BROWSER FOUND: HTML written, no PNG. Install Chrome/Chromium or set NORI_BROWSER=/path/to/chrome');
  return L.slice(0, 26).join('\n');
}
