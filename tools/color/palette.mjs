#!/usr/bin/env node
// palette: the colour engine's command line. Read tools/README.md first; `node tools/color/palette.mjs help`.
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from './engine.mjs';
import { cssOklch, hueName, contrast } from '../lib/color.mjs';
import { renderToImage, closeRenderers } from '../lib/render.mjs';
import { encodePng } from '../lib/png.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const HOME = resolve(process.env.NORI_COLOR_HOME || join(here, 'learned'));
const MODEL = join(HOME, 'model.json'), VERDICTS = join(HOME, 'verdicts.jsonl'), RECENT = join(HOME, 'recent.json');
const PRIOR = join(here, 'prior.json');

const HELP = `palette: a colour engine that starts from colour theory and learns from verdicts.

  generate [--hue 300] [--brand "#e8b23a,#111315"] [--ground dark|light|any] [--scheme auto|${E.SCHEMES.join('|')}]
           [--count 5] [--bold 0..1] [--calm] [--seed s] [--sheet out.png]
           Five palettes as roles (ground surface line text muted accent onAccent accent2), each with its contrast,
           boldness and the reasons it scored well. Dark ground unless the brief or brand says light. --hue comes from
           your reasoning about the subject; --brand locks the brand's colours. One slot is always bolder than what
           was accepted so far, unless --calm.
  sheet [id...] [--out palettes.png]        specimen of the last batch (or the ids): look at it before choosing
  verdict <id> ship|reject|neither [--why "..."]   teach the engine; --why "too bold" pulls the frontier back
  prefer <winner-id> --over <loser-id>      a pairwise verdict (the most reliable kind)
  css <id>                                  CSS custom properties and a Tailwind v4 @theme block
  explain <id>                              features, contrasts, boldness and what the model thinks of it
  check "#ground,#surface,#line,#text,#muted,#accent,#onAccent[,#accent2]"   judge a palette you were given
  state                                     verdicts, acceptance, the boldness frontier, what has been learned
  promote                                   write the learned weights to prior.json, the prior new installs start from

State lives in ${HOME} (NORI_COLOR_HOME moves it, for example into a project).`;

function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2), v = argv[i + 1]; if (v === undefined || v.startsWith('--')) o[k] = true; else { o[k] = v; i++; } }
    else o._.push(a);
  }
  return o;
}
const die = (m) => { console.error(m); process.exit(2); };

function loadModel() {
  if (existsSync(MODEL)) return JSON.parse(readFileSync(MODEL, 'utf8'));
  const shipped = existsSync(PRIOR) ? JSON.parse(readFileSync(PRIOR, 'utf8')) : null;
  const model = E.freshModel(shipped?.prior || E.THEORY_PRIOR);
  if (Number.isInteger(shipped?.band)) model.bold.band = shipped.band;
  return model;
}
function saveModel(m) { mkdirSync(HOME, { recursive: true }); writeFileSync(MODEL, JSON.stringify(m)); }
function loadRecent() { return existsSync(RECENT) ? JSON.parse(readFileSync(RECENT, 'utf8')) : { batches: [] }; }
function findPalette(id) {
  const rec = loadRecent();
  for (const b of rec.batches.slice().reverse()) { const p = b.palettes.find((q) => q.id === id); if (p) return { p: E.unpack(p), context: b.context }; }
  die(`no palette "${id}" in the recent batches (${RECENT}); generate first`);
}

const pad = (s, n) => String(s).padEnd(n);
function printPalette(model, p, i, baseline = null) {
  const R = p.roles;
  const ct = E.contrastTable(p);
  console.log(`\n${i != null ? `${i + 1}. ` : ''}${p.id}  ${p.scheme}, ${p.ground} ground, boldness ${p.boldness.toFixed(2)}${p.kind === 'daring' ? '  (daring slot: beyond what you accepted so far)' : ''}`);
  for (const k of E.ROLES) if (R[k]) console.log(`   ${pad(k, 9)} ${R[k].hex}  ${pad(cssOklch(R[k]), 26)} ${hueName(R[k].h, R[k].C, R[k].L)}`);
  console.log('   contrast: ' + ct.map((c) => `${c.pair} ${c.ratio.toFixed(2)}`).join(', '));
  for (const l of E.explain(model, p, baseline)) console.log('   ' + l);
}

function specimen(p, w = 560, h = 340) {
  const R = Object.fromEntries(Object.entries(p.roles).map(([k, v]) => [k, v.hex]));
  const sw = E.ROLES.filter((k) => R[k]);
  const swW = (w - 48) / sw.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<rect width="${w}" height="${h}" fill="${R.ground}"/>
<text x="24" y="58" font-family="Inter, Helvetica, Arial, sans-serif" font-size="34" font-weight="700" fill="${R.text}">Quiet hours, loud ideas</text>
<text x="24" y="88" font-family="Inter, Helvetica, Arial, sans-serif" font-size="15" fill="${R.muted}">Muted text carries the second voice of the page.</text>
<rect x="24" y="108" width="250" height="122" rx="14" fill="${R.surface}" stroke="${R.line}"/>
<text x="42" y="140" font-family="Inter, Helvetica, Arial, sans-serif" font-size="15" font-weight="600" fill="${R.text}">Surface card</text>
<text x="42" y="164" font-family="Inter, Helvetica, Arial, sans-serif" font-size="13" fill="${R.muted}">Body on surface, line around it.</text>
<rect x="42" y="182" width="118" height="34" rx="10" fill="${R.accent}"/>
<text x="101" y="204" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="13" font-weight="600" fill="${R.onAccent}">Start now</text>
<text x="300" y="140" font-family="Inter, Helvetica, Arial, sans-serif" font-size="56" font-weight="800" fill="${R.accent}">Aa</text>
${R.accent2 ? `<circle cx="470" cy="122" r="26" fill="${R.accent2}"/>` : ''}
<text x="300" y="178" font-family="Inter, Helvetica, Arial, sans-serif" font-size="13" fill="${R.text}">${p.id}  ${p.scheme}  b ${p.boldness.toFixed(2)}</text>
${sw.map((k, i) => `<rect x="${24 + i * swW}" y="252" width="${swW - 4}" height="44" rx="6" fill="${R[k]}" stroke="${R.line}"/><text x="${24 + i * swW}" y="316" font-family="Inter, Helvetica, Arial, sans-serif" font-size="10" fill="${R.muted}">${k}</text><text x="${24 + i * swW}" y="330" font-family="Inter, Helvetica, Arial, sans-serif" font-size="10" fill="${R.muted}">${R[k]}</text>`).join('')}
</svg>`;
}

async function sheet(palettes, outFile) {
  const cols = palettes.length > 3 ? 2 : 1, w = 560, h = 340, rows = Math.ceil(palettes.length / cols);
  const parts = palettes.map((p, i) => `<g transform="translate(${(i % cols) * (w + 16)} ${Math.floor(i / cols) * (h + 16)})">${specimen(p, w, h).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`);
  const W = cols * w + (cols - 1) * 16, H = rows * h + (rows - 1) * 16;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/>${parts.join('')}</svg>`;
  const r = await renderToImage(svg, { width: W });
  mkdirSync(dirname(resolve(outFile)), { recursive: true });
  writeFileSync(outFile, encodePng(r.image));
  console.log(`\nwrote ${resolve(outFile)} (renderer ${r.renderer})${r.warnings.length ? '; ' + r.warnings[0] : ''}. Look at it before choosing.`);
}

const cmd = process.argv[2], o = args(process.argv.slice(3));
try {
  if (!cmd || cmd === 'help' || cmd === '--help') console.log(HELP);

  else if (cmd === 'generate') {
    const model = loadModel();
    const brand = o.brand ? String(o.brand).split(',').map((s) => s.trim()).filter(Boolean) : [];
    const opts = {
      brand, hue: o.hue !== undefined && o.hue !== true ? Number(o.hue) : null, ground: o.ground || 'dark', scheme: o.scheme || 'auto',
      count: Number(o.count) || 5, seed: o.seed ?? Date.now(), calm: !!o.calm, bold: o.bold !== undefined && o.bold !== true ? Number(o.bold) : null,
    };
    if (!['dark', 'light', 'any'].includes(opts.ground)) die('--ground is dark, light or any');
    if (opts.scheme !== 'auto' && !E.SCHEMES.includes(opts.scheme)) die(`--scheme is auto or one of ${E.SCHEMES.join(', ')}`);
    const list = E.generate(model, opts);
    if (!list.length) die('no palette passed the contrast rules with these constraints; loosen --scheme or --ground, or check the brand colours');
    const F = opts.bold ?? E.frontier(model);
    const band = E.BANDS[opts.bold ?? null ? E.bandOf(F) : model.bold.band];
    console.log(`${list.length} palettes. Boldness frontier ${band[0].toFixed(2)} to ${Math.min(1, band[1]).toFixed(2)}${opts.calm ? ' (calm: no daring slot)' : ', plus one daring slot from the band above'}; model trained on ${model.verdicts} verdict(s)${model.verdicts < 10 ? ' (mostly colour theory so far)' : ''}.`);
    const xs = list.map((p) => E.vec(p.features)), base = xs[0].map((_, j) => xs.reduce((s, x) => s + x[j], 0) / xs.length);
    list.forEach((p, i) => printPalette(model, p, i, base));
    const rec = loadRecent();
    rec.batches.push({ at: new Date().toISOString(), context: { hue: opts.hue, brand, ground: opts.ground, scheme: opts.scheme }, palettes: list.map(E.pack) });
    rec.batches = rec.batches.slice(-20);
    mkdirSync(HOME, { recursive: true });
    writeFileSync(RECENT, JSON.stringify(rec));
    console.log(`\nNext: look (palette sheet), choose with a reason tied to the brief, then teach it: palette verdict <id> ship|reject --why "..." (and prefer <id> --over <id>).`);
    if (o.sheet) await sheet(list, o.sheet === true ? 'palettes.png' : o.sheet);
  }

  else if (cmd === 'sheet') {
    const rec = loadRecent();
    if (!rec.batches.length) die('nothing generated yet');
    const list = o._.length ? o._.map((id) => findPalette(id).p) : rec.batches.at(-1).palettes.map(E.unpack);
    await sheet(list, o.out || 'palettes.png');
  }

  else if (cmd === 'verdict') {
    const [id, v] = o._;
    if (!id || !['ship', 'reject', 'neither'].includes(v)) die('verdict <id> ship|reject|neither [--why "..."]');
    const model = loadModel(), { p, context } = findPalette(id);
    const before = E.meanScore(model, E.vec(E.features(p)));
    const prob = E.recordVerdict(model, p, v, { why: o.why || '' });
    saveModel(model);
    mkdirSync(HOME, { recursive: true });
    appendFileSync(VERDICTS, JSON.stringify({ at: new Date().toISOString(), id, verdict: v, why: o.why || '', boldness: +p.boldness.toFixed(3), palette: E.pack(p), context }) + '\n');
    if (prob === null) console.log('noted as neither: no update');
    else console.log(`learned: ${v} ${id} (the model gave it ${(prob * 100).toFixed(0)}% before; mean score ${before.toFixed(2)} -> ${E.meanScore(model, E.vec(E.features(p))).toFixed(2)}). Boldness frontier now band ${model.bold.band + 1} of 6 (${E.BANDS[model.bold.band].map((v) => Math.min(1, v).toFixed(2)).join(' to ')}).`);
  }

  else if (cmd === 'prefer') {
    const win = o._[0], lose = o.over;
    if (!win || !lose || lose === true) die('prefer <winner-id> --over <loser-id>');
    const model = loadModel(), a = findPalette(win), b = findPalette(lose);
    const prob = E.recordPreference(model, a.p, b.p);
    saveModel(model);
    appendFileSync(VERDICTS, JSON.stringify({ at: new Date().toISOString(), id: win, verdict: 'prefer', over: lose, why: o.why || '', palette: E.pack(a.p), loser: E.pack(b.p) }) + '\n');
    console.log(`learned: ${win} over ${lose} (the model gave ${(prob * 100).toFixed(0)}% to that order before).`);
  }

  else if (cmd === 'css') { const { p } = findPalette(o._[0] || die('css <id>')); console.log(E.toCss(p)); }

  else if (cmd === 'explain' || cmd === 'check') {
    const model = loadModel();
    const p = cmd === 'check' ? E.fromHexes(String(o._[0] || die('check "#ground,#surface,#line,#text,#muted,#accent,#onAccent[,#accent2]"')).split(',').map((s) => s.trim())) : findPalette(o._[0] || die('explain <id>')).p;
    printPalette(model, p);
    const ok = E.passes(p);
    console.log(ok.ok ? '   rules: all contrast rules pass' : '   rules failed: ' + ok.fails.join('; '));
    console.log('   features: ' + Object.entries(p.features).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '));
    console.log(`   model: mean score ${E.meanScore(model, E.vec(p.features)).toFixed(2)}, taste memory ${E.tasteTerm(model, p).toFixed(2)}`);
  }

  else if (cmd === 'state') {
    const model = loadModel();
    const B = model.bold;
    console.log(`verdicts ${model.verdicts}, accepted ${model.accepted}${model.verdicts ? ` (${((100 * model.accepted) / model.verdicts).toFixed(0)}%)` : ''}`);
    console.log(`boldness frontier: band ${B.band + 1} of 6 (${E.BANDS[B.band].map((v) => Math.min(1, v).toFixed(2)).join(' to ')})`);
    E.BANDS.forEach(([lo, hi], i) => console.log(`   band ${i + 1} ${lo.toFixed(2)}-${Math.min(1, hi).toFixed(2)}: ${B.bands[i].n} verdict(s), acceptance ${(E.acceptance(B.bands[i]) * 100).toFixed(0)}%${i === B.band ? '  <- frontier' : i === B.band + 1 ? '  <- daring slot' : ''}`));
    const shifts = model.keys.map((k, i) => ({ k, d: model.m[i] - model.m0[i], m: model.m[i], sd: 1 / Math.sqrt(model.P[i]) })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    console.log('weights that moved most from colour theory:');
    for (const s of shifts.slice(0, 8)) console.log(`   ${pad(s.k, 14)} ${s.m >= 0 ? '+' : ''}${s.m.toFixed(2)} (moved ${s.d >= 0 ? '+' : ''}${s.d.toFixed(2)}, uncertainty ${s.sd.toFixed(2)})`);
    if (B.history.length) console.log('events: ' + B.history.slice(-5).map((h) => `${h.event} at verdict ${h.at} (frontier ${h.F})`).join('; '));
  }

  else if (cmd === 'promote') {
    const model = loadModel();
    const prior = Object.fromEntries(model.keys.map((k, i) => [k, [+model.m[i].toFixed(4), +Math.max(0.5, Math.min(model.v0[i], 1 / model.P[i] * 4)).toFixed(4)]]));
    writeFileSync(PRIOR, JSON.stringify({ note: 'Prior for new installs: colour theory refined by the author\'s verdicts. Written by palette promote.', from: model.verdicts + ' verdicts', at: new Date().toISOString(), prior, band: model.bold.band }, null, 1) + '\n');
    console.log(`wrote ${PRIOR} from ${model.verdicts} verdicts. Review the diff before committing it.`);
  }

  else die(`unknown command "${cmd}". node tools/color/palette.mjs help`);
} catch (e) {
  console.error('error: ' + e.message);
  process.exitCode = 2;
} finally { await closeRenderers(); }
