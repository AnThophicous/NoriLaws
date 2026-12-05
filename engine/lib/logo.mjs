// Logo sheet building blocks: every view is derived from the brand's single <mark> svg.
import { toHex, contrast } from './color.mjs';

const mk = (m, cls = '') => `<svg class="mk ${cls}" viewBox="${m.vb.join(' ')}" fill="currentColor" aria-hidden="true">${m.inner}</svg>`;
const fgOn = (c, b) => (contrast(c, b.paper) >= contrast(c, b.ink) ? 'paper' : 'ink');

export function logoShow(show, o, sc, esc, open) {
  const m = sc.ctx.mark, b = sc.brand, name = b.name || '';
  for (const ch of name) sc.ctx.chars.add(ch);
  const wrap = (cls, inner, extra = '') => open('div', o, ['n-lg', cls]) + inner + '</div>';
  const wm = (cls = '') => name ? `<span class="wm ${cls}">${esc(name)}</span>` : '';
  if (show === 'word') return open('span', o, ['n-logo']) + wm() + '</span>';
  if (!m) return open('span', o, ['n-logo']) + wm() + '</span>';
  if (show === 'mark') return open('span', o, ['n-logo', 'only-mark']) + mk(m) + '</span>';
  if (show === 'full') return open('span', o, ['n-logo']) + mk(m) + wm() + '</span>';
  const [x0, y0, W, H] = m.vb;
  if (show === 'grid') {
    const pad = Math.max(W, H) * 0.14, vx = x0 - pad, vy = y0 - pad, vw = W + 2 * pad, vh = H + 2 * pad, n = 8;
    let g = '';
    for (let i = 0; i <= n; i++) { const x = x0 + W * i / n, y = y0 + H * i / n; g += `<path d="M${x} ${y0 - pad * .5}V${y0 + H + pad * .5}M${x0 - pad * .5} ${y}H${x0 + W + pad * .5}" class="gl${i % 4 === 0 ? ' gm' : ''}"/>`; }
    const cx = x0 + W / 2, cy = y0 + H / 2, R = Math.min(W, H) / 2;
    const guides = `<circle cx="${cx}" cy="${cy}" r="${R}" class="gc"/><circle cx="${cx}" cy="${cy}" r="${R * 0.75}" class="gc"/><circle cx="${cx}" cy="${cy}" r="${R * 0.5}" class="gc"/>` +
      `<path d="M${x0} ${y0}L${x0 + W} ${y0 + H}M${x0 + W} ${y0}L${x0} ${y0 + H}" class="gc"/><rect x="${x0}" y="${y0}" width="${W}" height="${H}" class="gb"/>`;
    return wrap('lg-grid', `<svg viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">${g}${guides}<g class="gk" fill="currentColor">${m.inner}</g></svg><small>Construction grid, 8 modules</small>`);
  }
  if (show === 'space') {
    const x = m.module || Math.min(W, H) / 4, pad = x * 1.9, vx = x0 - pad, vy = y0 - pad, vw = W + 2 * pad, vh = H + 2 * pad;
    const sq = (px, py) => `<rect x="${px}" y="${py}" width="${x}" height="${x}" class="sq"/><text x="${px + x / 2}" y="${py + x / 2}" class="sx" font-size="${x * 0.42}">x</text>`;
    const box = `<path d="M${x0 - x} ${y0 - x}H${x0 + W + x}V${y0 + H + x}H${x0 - x}Z M${x0} ${y0}V${y0 + H}H${x0 + W}V${y0}Z" fill-rule="evenodd" class="zone"/><rect x="${x0 - x}" y="${y0 - x}" width="${W + 2 * x}" height="${H + 2 * x}" class="gd"/><rect x="${x0}" y="${y0}" width="${W}" height="${H}" class="gb"/>`;
    const sqs = sq(x0 - x, y0 + H / 2 - x / 2) + sq(x0 + W, y0 + H / 2 - x / 2) + sq(x0 + W / 2 - x / 2, y0 - x) + sq(x0 + W / 2 - x / 2, y0 + H);
    return wrap('lg-space', `<svg viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet">${box}<g fill="currentColor">${m.inner}</g>${sqs}</svg><small>Clear space = x, one module of the mark</small>`);
  }
  if (show === 'min') {
    const sizes = [64, 32, 24, 16];
    return wrap('lg-min', sizes.map(s => `<figure><span style="height:${s}px;width:${Math.round(s * W / H)}px">${mk(m)}</span><small>${s} px</small></figure>`).join(''));
  }
  if (show === 'mono') {
    const tile = (bgv, fgv, label) => `<figure class="n" style="background:var(--${bgv});--fg:var(--${fgv});--on:var(--${bgv});color:var(--${fgv})">${mk(m)}<small>${label}</small></figure>`;
    return wrap('lg-mono', tile('paper', 'ink', 'Positive, one colour') + tile('ink', 'paper', 'Negative, one colour'));
  }
  if (show === 'on') {
    const t = b.tone; const stops = [toHex(b.ink), toHex(b.a3), toHex(b.accent), toHex(b.a2), toHex(b.paper)];
    const art = JSON.stringify({ n: 'mesh', t: stops, s: b.seed * 3 + 1 }).replace(/&/g, '&amp;').replace(/'/g, '&#39;');
    sc.ctx.artCount++; sc.ctx.subjects.add('mesh');
    return wrap('lg-on', `<figure class="n" style="background:var(--accent);--fg:var(--${fgOn(b.accent, b)});color:var(--${fgOn(b.accent, b)})">${mk(m)}<small>On accent</small></figure>` +
      `<figure class="n n-ah" data-art='${art}'>${mk(m)}<small>On image</small></figure>`);
  }
  if (show === 'lockup') {
    return wrap('lg-lock', `<figure class="h">${mk(m)}${wm()}</figure><figure class="v">${mk(m)}${wm()}</figure>`);
  }
  return '';
}
