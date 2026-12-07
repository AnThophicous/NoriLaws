#!/usr/bin/env node
/**
 * NoriLaws eval: proves that the checkers catch what they claim to catch, and pass what they should pass.
 *
 *   node eval/selftest.mjs
 *
 * A page with every defect is generated in a temporary folder (so the repository never holds an emoji or a
 * hotlink), and each check must report it. A good example page and two transcripts are checked the same way.
 * Run it after changing eval/checks.mjs or eval/transcript.mjs. Exit code 1 if any expectation fails.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const tmp = mkdtempSync(join(tmpdir(), 'nori-selftest-'));
let problems = 0;

function run(script, file, extra = []) {
  const json = join(tmp, `${Math.random().toString(36).slice(2)}.json`);
  try { execFileSync('node', [join(here, script), file, '--json', json, ...extra], { stdio: 'pipe' }); } catch { /* exit 1 is expected for bad inputs */ }
  return JSON.parse(readFileSync(json, 'utf8'));
}
function expect(label, report, { fail = [], pass = [] }) {
  const level = (id) => report.results.find((r) => r.id === id)?.level ?? 'missing';
  const browserless = report.results.some((r) => r.id === 'browser' && r.level === 'skip');
  for (const id of fail) { const l = level(id); if (l !== 'fail' && !(browserless && l === 'missing')) { problems++; console.log(`  MISS  ${label}: expected ${id} to fail, got ${l}`); } }
  for (const id of pass) { const l = level(id); if (l === 'fail') { problems++; console.log(`  WRONG ${label}: expected ${id} not to fail`); } }
  console.log(`${label}: ${report.counts.fail} fail, ${report.counts.warn} warn, ${report.counts.skip} skipped${browserless ? ' (no browser: browser checks skipped)' : ''}`);
}

// A page with every defect, written as code points so this file contains none of the characters.
const sparkle = String.fromCodePoint(0x2728), arrow = String.fromCodePoint(0x2192);
const bad = `<!doctype html><html><head><meta charset="utf-8"><title>Bad</title>
<link href="https://fonts.googleapis.com/css2?family=Inter&family=Poppins&family=Playfair+Display" rel="stylesheet">
<style>
  body { margin: 0; background: #ffffff; font-family: sans-serif; }
  .hero { padding: 80px 20px; text-align: center; }
  .badge { display: inline-block; padding: 6px 14px; border-radius: 999px; background: #efe7ff; color: #4b2bbf; }
  h1 { font-size: 56px; color: #111; margin-top: 16px; }
  .grey { color: #9a9a9a; background: #b0b0b0; }
  .wide { white-space: nowrap; font-size: 40px; }
  .neon { color: #39ff14; } .orange { background: #ff7a00; color: #000; }
  .spin { animation: spin 2s linear infinite; display: inline-block; }
  @keyframes spin { to { transform: rotate(360deg); } }
  *:focus { outline: none; }
</style></head><body>
<section class="hero">
  <span class="badge">${sparkle} New: AI-powered everything</span>
  <h1>Build faster with AI</h1>
  <p class="grey">Lorem ipsum dolor sit amet, trusted by 10K+ happy users.</p>
  <div class="btn" onclick="go()">Get started ${arrow}</div>
  <p class="wide">A sentence that will never wrap on a narrow phone, whatever happens to it next</p>
  <img src="https://images.example.com/team.jpg">
  <span class="spin neon">*</span> <span class="orange">Hot</span>
</section></body></html>`;
const badFile = join(tmp, 'bad.html'); writeFileSync(badFile, bad);

console.log('NoriLaws eval self-test\n');
expect('page with every defect (case T04)', run('checks.mjs', badFile, ['--case', 'T04']), {
  fail: ['icon-characters', 'hotlinked-images', 'lorem', 'div-buttons', 'focus', 'invented-claims', 'overflow', 'contrast', 'pill-above-headline', 'reduced-motion', 'palette', 'alt'],
});
expect('good example page (landing-atmosphere)', run('checks.mjs', join(root, 'examples/html/landing-atmosphere.html')), {
  pass: ['icon-characters', 'hotlinked-images', 'lorem', 'div-buttons', 'focus', 'overflow', 'contrast', 'pill-above-headline', 'reduced-motion', 'console', 'alt'],
});
// Colours written in oklch, and text hidden under a stack of cards: both measured correctly or not at all.
const modern = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Modern colours</title>
<style>
  body { margin: 0; padding: 2rem; background: oklch(0.16 0.01 270); color: oklch(0.95 0.008 80); font: 18px/1.5 sans-serif; }
  .stack { position: relative; height: 10rem; } .stack article { position: absolute; inset: 0; padding: 1rem; background: oklch(0.95 0.02 80); color: oklch(0.25 0.01 60); border-radius: 12px; }
  .stack article:first-child { color: oklch(0.93 0.02 80); }   /* would fail if it were seen, but the card above covers it */
  .faint { color: oklch(0.42 0 0); background: oklch(0.36 0 0); padding: .5rem; }
</style></head><body><h1>Measured on the pixels</h1><p>Light text on a dark ground.</p>
<div class="stack"><article>Hidden under the next card</article><article>The card on top</article></div>
<p class="faint">Grey on grey, written in oklch</p></body></html>`;
const modernFile = join(tmp, 'modern.html'); writeFileSync(modernFile, modern);
const m = run('checks.mjs', modernFile);
const lowLines = m.results.find((r) => r.id === 'contrast')?.evidence ?? [];
if (m.results.some((r) => r.id === 'browser' && r.level === 'skip')) console.log('oklch and occlusion: skipped (no browser)');
else if (!lowLines.some((l) => l.includes('Grey on grey')) || lowLines.some((l) => /Light text|card on top|Hidden under/.test(l))) { problems++; console.log(`  WRONG oklch and occlusion: ${JSON.stringify(lowLines)}`); }
else console.log('oklch and occlusion: the faint text fails, the readable and the covered texts do not');

expect('good transcript (worked run)', run('transcript.mjs', join(here, 'fixtures/transcript-good.md')), {
  pass: ['files-named', 'interview', 'asks-for-brand', 'written-review', 'five-answers', 'icon-characters'],
});
expect('bad transcript (cinematic, no interview)', run('transcript.mjs', join(here, 'fixtures/transcript-bad.md'), ['--case', 'T01']), {
  fail: ['files-named', 'interview', 'intensity-asked', 'written-review', 'five-answers'],
});

rmSync(tmp, { recursive: true, force: true });
console.log(problems ? `\n${problems} expectation(s) not met.` : '\nEvery expectation met.');
process.exit(problems ? 1 : 0);
