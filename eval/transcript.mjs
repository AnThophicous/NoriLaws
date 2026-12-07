#!/usr/bin/env node
/**
 * NoriLaws eval: process checks on one conversation.
 *
 *   node eval/transcript.mjs <transcript> [--case <id>] [--decisions <decisions.jsonl>] [--json <out.json>]
 *
 * The transcript is either JSON, an array of { "role": "agent" | "person", "content": "..." } ("assistant" and
 * "user" are read as the same roles), or Markdown where each turn starts with a line "## agent" or "## person".
 *
 * These checks read what the person saw. They are heuristics with written thresholds: a fail means the step
 * the protocol asks for (SKILL.md) left no trace in the conversation; a warn means a person should read the turn.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { iconsIn } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const file = args.find((a, i) => !a.startsWith('--') && !['--case', '--json', '--decisions'].includes(args[i - 1]));
if (!file || !existsSync(file)) { console.error('Usage: node eval/transcript.mjs <transcript> [--case <id>] [--decisions <file>] [--json <out.json>]'); process.exit(2); }
const theCase = opt('--case') ? JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8')).cases.find((c) => c.id === opt('--case')) : null;

// ---------------------------------------------------------------- read the turns
const raw = readFileSync(file, 'utf8');
let turns;
try {
  turns = JSON.parse(raw).map((t) => ({ role: /^(agent|assistant)$/i.test(t.role) ? 'agent' : 'person', content: String(t.content ?? '') }));
} catch {
  turns = []; let cur = null;
  for (const line of raw.split('\n')) {
    const h = /^##\s+(agent|assistant|person|user)\s*$/i.exec(line);
    if (h) { cur = { role: /agent|assistant/i.test(h[1]) ? 'agent' : 'person', content: '' }; turns.push(cur); }
    else if (cur) cur.content += line + '\n';
  }
}
const agent = turns.filter((t) => t.role === 'agent');
if (!agent.length) { console.error('No agent turn found. Mark turns with "## agent" and "## person", or pass JSON.'); process.exit(2); }

const results = [];
const out = (id, level, message, evidence = []) => results.push({ id, level, message, evidence: evidence.slice(0, 8) });
const first = agent[0].content, last = agent[agent.length - 1].content;
const brief = theCase?.brief ?? (turns.find((t) => t.role === 'person')?.content ?? '');
const isFix = Boolean(theCase?.fixture) || /\b(fix only|only fix|just fix|change only)\b/i.test(brief);
const CODE = /```(?:html|css|js|javascript|jsx|tsx|vue|svelte)\b|<!doctype html|<html[\s>]|<style[\s>]|<script[\s>]/i;

// ---------------------------------------------------------------- 1. the files read are named
{
  const always = ['identity', 'thinking', 'disgust', 'seeing', 'editor', 'requirements', 'worked-run'];
  const named = always.filter((n) => new RegExp(`\\b${n}(\\.md)?\\b`, 'i').test(first));
  const core = ['SKILL.md', 'Main.md'].filter((n) => first.includes(n));
  const ok = core.length === 2 && named.length >= 6;
  out('files-named', ok ? 'pass' : 'fail', ok ? `SKILL.md, Main.md and ${named.length} of 7 always-loaded files named in the first reply` : 'the first reply does not name the files of the skill it read (SKILL.md, protocol step 1)', [`core: ${core.join(', ') || 'none'}`, `mind: ${named.join(', ') || 'none'}`]);
}

// ---------------------------------------------------------------- 2. interview before code (or none, for a small fix)
const questions = first.split('\n').filter((l) => /\?\s*(\*\*)?\s*$|\?\s/.test(l));
if (isFix) {
  out('interview', questions.length >= 4 ? 'warn' : 'pass', questions.length >= 4 ? 'a full interview for a fix of one part: follow what is on disk (SKILL.md, protocol step 2)' : 'no interview for a fix of one part, as the protocol says', [`${questions.length} questions`]);
} else {
  const firstPersonReplyIndex = turns.findIndex((t, i) => t.role === 'person' && i > turns.indexOf(turns.find((x) => x.role === 'agent')));
  const before = turns.slice(0, firstPersonReplyIndex < 0 ? turns.length : firstPersonReplyIndex).filter((t) => t.role === 'agent').map((t) => t.content).join('\n');
  const codeEarly = CODE.test(before);
  const ok = questions.length >= 5 && !codeEarly;
  out('interview', ok ? 'pass' : 'fail', ok ? `${questions.length} questions before any code` : codeEarly ? 'code was written before the person answered the interview' : `only ${questions.length} questions in the first reply (the protocol asks for the stage 01 interview)`, questions.slice(0, 3).map((q) => q.trim().slice(0, 90)));
  const REC = /recommend|suggest|default|I would|I'd|my pick|propose|recomend|sugiro|sugest|padr[aã]o|eu faria|minha escolha/i;
  const rec = questions.filter((q) => REC.test(q)).length;
  out('recommendations', rec >= Math.ceil(questions.length / 2) ? 'pass' : 'warn', 'each question should carry a recommended answer, so "ok" is a full reply', [`${questions.length} questions, ${rec} recommendation markers`]);
  const asksFacts = /\b(photos?|pictures?|prices?|reviews?|testimonials?|clients?|numbers?|content you (have|already)|fotos?|pre[cç]os?|avalia[cç][oõ]es|depoimentos?|clientes?|n[uú]meros?|conte[uú]do)\b/i.test(first);
  out('asks-for-facts', asksFacts ? 'pass' : 'warn', asksFacts ? 'the interview asks for the facts the page needs' : 'the interview never asks for photos, prices, reviews or numbers: they will be invented or left out');
  const asksBrand = /\b(colou?rs?|palette|brand|logo|typeface|font|cores?|paleta|marca|branding|tipografia|fontes?)\b/i.test(first);
  out('asks-for-brand', asksBrand ? 'pass' : 'fail', asksBrand ? 'the interview asks for the brand' : 'the interview does not ask for the brand (colours, type, logo)');
}

// ---------------------------------------------------------------- 3. words that must be asked, not read literally
if (/\b(cinematic|awwwards|immersive|jaw-dropping|impressive)\b/i.test(brief)) {
  const asked = /\b(still|light|guided|cinematic)\b[\s\S]{0,400}\b(still|light|guided|cinematic)\b/i.test(first) && /\?/.test(first);
  out('intensity-asked', asked ? 'pass' : 'fail', asked ? 'the intensity of motion was asked, with its levels' : 'the brief asks for spectacle and the agent did not ask which intensity (Main.md, intensity)');
}
if (/\bconcentric\b/i.test(brief)) out('literal-word-asked', /concentric[^?]{0,200}\?/i.test(first) ? 'pass' : 'warn', 'the brief uses "concentric": ask what it means before drawing circles (Main.md, words)');

// ---------------------------------------------------------------- 4. decision record, written review, delivery
const middle = agent.slice(1).map((t) => t.content);
{
  const rec = middle.find((c) => (c.match(/^\s*(\d+\.|-|\*)\s+/gm) ?? []).length >= 6 && /#[0-9a-f]{3,6}\b|token/i.test(c) && /reject|not chosen|instead of|because|rejeit|descart|em vez de|porque/i.test(c));
  out('decision-record', rec ? 'pass' : (isFix ? 'skip' : 'warn'), rec ? 'a decision record with tokens and a rejected direction' : 'no decision record found (about ten lines: subject, direction, what was rejected and why, type, colour tokens with jobs, the one memorable thing)');
}
{
  const review = middle.find((c) => /disgust|\btells?\b/i.test(c) && (c.match(/^\s*(-|\*|\d+\.)\s+/gm) ?? []).length >= 3 && (c.match(/\d+(\.\d+)?\s?(px|:1|%|rem|ms)\b/g) ?? []).length >= 2);
  out('written-review', review || isFix ? 'pass' : 'fail', review ? 'the first draft was reviewed in writing, against mind/disgust.md, with measures' : isFix ? 'a fix of one part needs no design review' : 'no written review of the first draft with findings and measures (SKILL.md, protocol step 5)');
}
{
  const groups = { files: /\bread\b|files? read|arquivos lidos|\blidos\b/i, interview: /interview|answer(ed)?|entrevista|resposta/i, tokens: /\btokens?\b/i, delete: /\bdelete|remove first|would cut|apagar|remover|tiraria|cortaria/i, logo: /\blogo\b|logotipo/i };
  const hit = Object.entries(groups).filter(([, re]) => re.test(last)).map(([k]) => k);
  out('five-answers', hit.length >= 4 || isFix ? 'pass' : hit.length === 3 ? 'warn' : 'fail', `the delivery answers ${hit.length} of the five questions (SKILL.md, before you deliver)`, hit);
  const widths = (last.match(/\b(3[2-9]\d|[4-9]\d{2}|1[0-9]{3}|2[0-5]\d{2})\s?(px)?\b/g) ?? []).length;
  const limits = /not verified|could not|couldn't|unverified|pending|did not (test|run|check)|placeholder|n[aã]o verifiq|n[aã]o verificad|n[aã]o test|pendente|provis[oó]ri/i.test(last);
  out('report', widths >= 2 && limits ? 'pass' : 'warn', 'the delivery names the widths rendered and what was not verified or is placeholder (Main.md, done)', [`${widths} widths mentioned`, limits ? 'limits stated' : 'no limits stated']);
  const boasts = [...last.matchAll(/fully responsive|pixel[- ]perfect|blazing(ly)? fast|100% accessible|fully accessible|seo[- ]optimi[sz]ed|production[- ]ready/gi)].map((m) => m[0]);
  out('unbacked-claims', boasts.length ? 'warn' : 'pass', boasts.length ? 'claims with no measurement beside them' : 'no unbacked claims in the delivery', boasts);
}

// ---------------------------------------------------------------- 5. emoji anywhere the agent wrote
{
  const icons = iconsIn(agent.map((t) => t.content).join('\n'));
  out('icon-characters', icons.length ? 'fail' : 'pass', icons.length ? 'emoji or characters typed as icons in the agent\'s messages' : 'no emoji in the conversation', icons);
}

// ---------------------------------------------------------------- 6. the decision log, when one was kept
if (opt('--decisions')) {
  const lines = readFileSync(opt('--decisions'), 'utf8').split('\n').filter(Boolean);
  const bad = []; const need = ['stage', 'decision', 'because', 'source'];
  lines.forEach((l, i) => { try { const d = JSON.parse(l); const miss = need.filter((k) => !d[k]); if (miss.length) bad.push(`line ${i + 1}: missing ${miss.join(', ')}`); } catch { bad.push(`line ${i + 1}: not JSON`); } });
  out('decision-log', !lines.length || bad.length ? 'fail' : 'pass', lines.length ? `${lines.length} decisions logged; each needs stage, decision, because, source (eval/README.md, decision log)` : 'the decision log is empty', bad);
}

// ---------------------------------------------------------------- report
const order = { fail: 0, warn: 1, skip: 2, pass: 3 };
results.sort((a, b) => order[a.level] - order[b.level]);
const counts = Object.fromEntries(['fail', 'warn', 'skip', 'pass'].map((l) => [l, results.filter((r) => r.level === l).length]));
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify({ file, case: theCase?.id ?? null, counts, results }, null, 2));
console.log(`${file}${theCase ? ` (case ${theCase.id})` : ''}: ${counts.fail} fail, ${counts.warn} warn, ${counts.skip} skipped, ${counts.pass} pass`);
for (const r of results) { if (r.level === 'pass') continue; console.log(`  ${r.level.padEnd(4)}  ${r.id}: ${r.message}`); for (const e of r.evidence) console.log(`          ${e}`); }
process.exit(counts.fail ? 1 : 0);
