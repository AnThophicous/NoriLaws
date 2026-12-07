#!/usr/bin/env node
/**
 * NoriLaws eval: aggregate a run and apply the release gate.
 *
 *   node eval/report.mjs <run folder> [--baseline C1] [--candidate C2] [--weak <model>] [--strong <model>] [--out report.md]
 *
 * A run folder holds one folder per case, and inside it one folder per output named "<condition>__<model>"
 * (for example "C2__weak-model"), with any of: checks.json (eval/checks.mjs --json), transcript.json
 * (eval/transcript.mjs --json), scores.json ({"scorer": "author", "criteria": {"1": 4, ... "7": 3}}).
 * The layout is described in eval/README.md.
 */
import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const runDir = args.find((a, i) => !a.startsWith('--') && !String(args[i - 1]).startsWith('--'));
if (!runDir || !existsSync(runDir)) { console.error('Usage: node eval/report.mjs <run folder> [--baseline C1] [--candidate C2] [--weak <model>] [--strong <model>] [--out report.md]'); process.exit(2); }
const BASE = opt('--baseline', 'C1'), CAND = opt('--candidate', 'C2'), WEAK = opt('--weak'), STRONG = opt('--strong');
const cases = Object.fromEntries(JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8')).cases.map((c) => [c.id, c]));
const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);

// ---------------------------------------------------------------- collect
const rows = [];
for (const caseId of readdirSync(runDir)) {
  const cdir = join(runDir, caseId); if (!statSync(cdir).isDirectory() || !cases[caseId]) continue;
  for (const name of readdirSync(cdir)) {
    const [condition, model = 'model'] = name.split('__'); const odir = join(cdir, name); if (!statSync(odir).isDirectory()) continue;
    const checks = read(join(odir, 'checks.json')), transcript = read(join(odir, 'transcript.json')), scores = read(join(odir, 'scores.json'));
    rows.push({ caseId, set: cases[caseId].set, condition, model,
      pageFails: checks ? checks.results.filter((r) => r.level === 'fail').map((r) => r.id) : null,
      processFails: transcript ? transcript.results.filter((r) => r.level === 'fail').map((r) => r.id) : null,
      scores: scores?.criteria ?? null });
  }
}
if (!rows.length) { console.error(`No outputs found in ${runDir}. See eval/README.md for the layout.`); process.exit(2); }

// ---------------------------------------------------------------- summarise
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const fmt = (x) => (Number.isNaN(x) ? '-' : x.toFixed(2));
const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : '-');
function summary(filter) {
  const rs = rows.filter(filter);
  const withChecks = rs.filter((r) => r.pageFails), withProc = rs.filter((r) => r.processFails), withScores = rs.filter((r) => r.scores);
  const crit = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [n, mean(withScores.map((r) => +r.scores[n]).filter((x) => !Number.isNaN(x)))]));
  const failIds = {}; for (const r of withChecks) for (const id of r.pageFails) failIds[id] = (failIds[id] || 0) + 1;
  for (const r of withProc) for (const id of r.processFails) failIds['process:' + id] = (failIds['process:' + id] || 0) + 1;
  return { n: rs.length, hard: withChecks.filter((r) => r.pageFails.length).length, checked: withChecks.length, proc: withProc.filter((r) => r.processFails.length).length, procChecked: withProc.length, crit, failIds };
}
const groups = [...new Set(rows.map((r) => `${r.condition}__${r.model}`))].sort();
const lines = [`# Eval report: ${runDir}`, '', `${rows.length} outputs, ${new Set(rows.map((r) => r.caseId)).size} cases.`, '',
  '| Condition | Model | Outputs | Page hard fails | Process fails | ' + [1, 2, 3, 4, 5, 6, 7].map((n) => `C${n}`).join(' | ') + ' |',
  '|---|---|---|---|---|' + '---|'.repeat(7)];
for (const g of groups) {
  const [c, m] = g.split('__'), s = summary((r) => r.condition === c && r.model === m);
  lines.push(`| ${c} | ${m} | ${s.n} | ${s.hard} of ${s.checked} (${pct(s.hard, s.checked)}) | ${s.proc} of ${s.procChecked} (${pct(s.proc, s.procChecked)}) | ${[1, 2, 3, 4, 5, 6, 7].map((n) => fmt(s.crit[n])).join(' | ')} |`);
}
lines.push('', '## Most frequent failures', '');
for (const g of groups) {
  const [c, m] = g.split('__'), s = summary((r) => r.condition === c && r.model === m);
  const top = Object.entries(s.failIds).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, n]) => `${id} (${n})`).join(', ');
  lines.push(`- ${c}, ${m}: ${top || 'none'}`);
}

// ---------------------------------------------------------------- the release gate, on the holdout set
lines.push('', `## Release gate: ${CAND} against ${BASE}, holdout cases only`, '');
const hb = summary((r) => r.set === 'holdout' && r.condition === BASE), hc = summary((r) => r.set === 'holdout' && r.condition === CAND);
const verdicts = [];
if (!hb.n || !hc.n) verdicts.push(['the holdout set was run in both conditions', false, `${hb.n} baseline and ${hc.n} candidate outputs`]);
else {
  verdicts.push(['no more page hard fails than the baseline', hc.hard / Math.max(1, hc.checked) <= hb.hard / Math.max(1, hb.checked), `${pct(hc.hard, hc.checked)} against ${pct(hb.hard, hb.checked)}`]);
  verdicts.push(['no more process fails than the baseline', hc.proc / Math.max(1, hc.procChecked) <= hb.proc / Math.max(1, hb.procChecked), `${pct(hc.proc, hc.procChecked)} against ${pct(hb.proc, hb.procChecked)}`]);
  const ups = [1, 2, 3, 4, 5, 6, 7].filter((n) => hc.crit[n] > hb.crit[n]), downs = [1, 2, 3, 4, 5, 6, 7].filter((n) => hb.crit[n] - hc.crit[n] > 0.3);
  const scored = [1, 2, 3, 4, 5, 6, 7].filter((n) => !Number.isNaN(hc.crit[n]) && !Number.isNaN(hb.crit[n])).length;
  verdicts.push(['scores up on at least four of seven criteria', scored >= 7 && ups.length >= 4, scored < 7 ? `only ${scored} criteria scored in both` : `up on ${ups.map((n) => 'C' + n).join(', ') || 'none'}`]);
  verdicts.push(['no criterion down by more than 0.3', !downs.length, downs.length ? `down: ${downs.map((n) => 'C' + n).join(', ')}` : 'none down']);
}
if (WEAK && STRONG) {
  const gap = (cond) => { const w = summary((r) => r.condition === cond && r.model === WEAK).crit, s = summary((r) => r.condition === cond && r.model === STRONG).crit; return mean([1, 2, 3, 4, 5, 6, 7].map((n) => s[n] - w[n]).filter((x) => !Number.isNaN(x))); };
  const gb = gap(BASE), gc = gap(CAND);
  verdicts.push([`the gap between ${WEAK} and ${STRONG} shrinks`, !Number.isNaN(gb) && !Number.isNaN(gc) && gc < gb, `mean gap ${fmt(gc)} against ${fmt(gb)}`]);
}
for (const [what, ok, why] of verdicts) lines.push(`- ${ok ? 'met' : 'NOT MET'}: ${what} (${why})`);
const pass = verdicts.every(([, ok]) => ok);
lines.push('', pass ? `The candidate meets the gate. The author still reads a sample of outputs before release.` : `The gate is not met. The decision goes back to the author, with this report.`);

const text = lines.join('\n') + '\n';
if (opt('--out')) writeFileSync(opt('--out'), text);
console.log(text);
process.exit(pass ? 0 : 1);
