#!/usr/bin/env node
/**
 * NoriLaws · repository checker.
 *
 * Keeps the skill organised. No dependencies; Node.js 18 or newer.
 *
 *   node scripts/check.mjs                 run every check
 *   node scripts/check.mjs links words     run only these checks
 *   node scripts/check.mjs --list          list the checks
 *   node scripts/check.mjs --root <dir>    check another copy of the repository
 *
 * Exit code 0: nothing to report. 1: at least one problem. 2: the checker itself could not run.
 *
 * What it checks (each id can be passed on the command line):
 *   links      every relative Markdown link, in-page anchor and backtick path (`stages/...`) resolves,
 *              with the exact letter case, so it also works on Linux and on GitHub
 *   structure  house style of the modules: the numbered title, <task> first, <gate> last, balanced tags,
 *              and the law format for laws/01 to laws/04
 *   router     Main.md routes every stage; every module can be reached from SKILL.md
 *   words      forbidden names, emoji, e-mail-like strings, text that is not English
 *   skill      SKILL.md frontmatter against the Agent Skills specification and Anthropic's skill rules
 *   release    SKILL.md, CHANGELOG.md and README.md agree on the version; README lists the 32 laws
 *              and every example page
 *
 * The house style was read from the files, not invented (42 module files at the time of writing):
 * `<task>` is the first block after the title in all of them, and `<gate>` is the last block in all of
 * them except mind/identity.md. Exceptions are named in EXEMPT below, with the reason.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------------------------
// Constants. Each number comes from a document, not from taste.
// ---------------------------------------------------------------------------------------------

/** Agent Skills specification, https://agentskills.io/specification */
const SPEC = { name: 64, description: 1024, compatibility: 500, fields: ['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'] };
/** Anthropic skill authoring guide: "Keep the SKILL.md body under 500 lines". */
const SKILL_BODY_LINES = 500;
/** Anthropic: names may not contain these; and the description may not contain XML tags. */
const RESERVED_IN_NAME = ['anthropic', 'claude'];

/** Modules that are allowed to break a rule, and why. */
const EXEMPT = {
  gate: new Set(['mind/identity.md']), // a stance, not a procedure: its closing <sincerity> block does the work of a gate
};

/** The number of laws, and which laws each chapter holds. */
const LAWS = { total: 32, chapters: { '01': [1, 8], '02': [9, 16], '03': [17, 24], '04': [25, 32] } };

/** Tags that must open and close in pairs inside a module (the ones every module relies on). */
const PAIRED_TAGS = ['task', 'context', 'gate', 'instructions', 'examples', 'example', 'law', 'rule', 'why', 'think', 'source'];

/** Names that must never appear in the repository. Stored reversed so that this file does not contain them. */
const rev = (s) => [...s].reverse().join('');
const FORBIDDEN = [
  { label: rev('ederap'), re: new RegExp(`\\b${rev('ederap')}\\b`, 'i') },
  { label: rev('repsev'), re: new RegExp(`\\b${rev('repsev')}\\b`, 'i') },
  // The third name is also an ordinary verb in lowercase prose. Flag only the capitalised name, and
  // the shapes a file or an identifier takes: it after or before a hyphen, underscore, dot or slash.
  { label: rev('gnissorc'), re: new RegExp(`\\b${rev('gnissorC')}\\b`) },
  { label: rev('gnissorc'), re: new RegExp(`[-_./]${rev('gnissorc')}\\b|\\b${rev('gnissorc')}[-_./]\\w`, 'i') },
];
/** E-mail-like strings. The domains below are reserved for documentation (RFC 2606, RFC 6761) and cannot be real. */
/** Emoji, and characters typed in place of icons (arrows, chevrons, ticks, stars, play triangles): forbidden in every
 *  file (mind/disgust.md, <emoji>). Written as escapes, and reported by code point, so no log ever prints one. */
const PICTOGRAPH = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{25A0}-\u{25FF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}\u{2039}\u{203A}]/gu;
/** The same characters written as HTML entities or JavaScript escapes still reach the screen. */
const PICTOGRAPH_CODE = /&#(?:x([0-9a-f]{2,6})|(\d{3,7}));|\\u\{?([0-9a-f]{4,6})\}?/gi;
const isPictograph = (n) => (n >= 0x1F000 && n <= 0x1FAFF) || (n >= 0x2600 && n <= 0x27BF) || (n >= 0x2B00 && n <= 0x2BFF) || (n >= 0x2190 && n <= 0x21FF) || (n >= 0x25A0 && n <= 0x25FF) || (n >= 0x2300 && n <= 0x23FF) || n === 0x2039 || n === 0x203A || n === 0xFE0F;
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const SAFE_EMAIL_DOMAIN = /(?:^|\.)(?:example\.(?:com|net|org)|[^.]+\.(?:test|example|invalid|localhost))$|^example\.(?:com|net|org)$/i;
/** Unambiguous Portuguese function words. The skill is written in English, and its owner speaks Portuguese. */
const NOT_ENGLISH = /(?<![\p{L}\p{N}_])(?:não|você|vocês|então|também|porque|está|estão|são|muito|obrigad[oa]|página|usuário|ainda|sempre|nunca|aqui|isso|isto|pelo|pela|seu|sua|cada|quando|onde)(?![\p{L}\p{N}_])/iu;

// ---------------------------------------------------------------------------------------------
// Arguments
// ---------------------------------------------------------------------------------------------

const USAGE = `Usage: node scripts/check.mjs [check ...] [--root <dir>] [--list] [--help]

Checks: links, structure, router, words, skill, release (see --list).
Exit code 0: nothing to report. 1: at least one problem. 2: the checker could not run.`;

const here = dirname(fileURLToPath(import.meta.url));
let ROOT = resolve(here, '..');
const wanted = [];
{
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--root') { ROOT = resolve(argv[++i] ?? ''); }
    else if (a === '--list') { wanted.push('--list'); }
    else if (a === '--help' || a === '-h') { wanted.push('--help'); }
    else if (a.startsWith('-')) { console.error(`Unknown option ${a}. Try --help.`); process.exit(2); }
    else wanted.push(a);
  }
}

// ---------------------------------------------------------------------------------------------
// The repository, read once
// ---------------------------------------------------------------------------------------------

const SKIP_DIRS = new Set(['.git', 'node_modules', '.nori']);
const toPosix = (p) => p.split(sep).join('/');
const relOf = (abs) => toPosix(relative(ROOT, abs));

function listFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) || e.isSymbolicLink()) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) listFiles(p, out); else if (e.isFile()) out.push(p);
  }
  return out;
}

function load() {
  if (!existsSync(join(ROOT, 'SKILL.md'))) {
    console.error(`No SKILL.md in ${ROOT}. Run this from a NoriLaws checkout, or pass --root <dir>.`);
    process.exit(2);
  }
  const text = new Map();   // repo-relative path -> contents, for text files only
  const all = [];           // every file, repo-relative
  for (const abs of listFiles(ROOT).sort()) {
    const rel = relOf(abs);
    all.push(rel);
    const buf = readFileSync(abs);
    if (!buf.subarray(0, 8000).includes(0)) text.set(rel, buf.toString('utf8'));
  }
  return { text, all };
}

// Directory listings, so that existence is tested with the exact letter case even on macOS and Windows.
const listings = new Map();
function entriesOf(dir) {
  if (!listings.has(dir)) {
    let set = null;
    try { if (statSync(dir).isDirectory()) set = new Set(readdirSync(dir)); } catch { /* missing */ }
    listings.set(dir, set);
  }
  return listings.get(dir);
}
function existsExact(abs) {
  const rel = relative(ROOT, abs);
  if (rel.startsWith('..')) return false;
  let cur = ROOT;
  for (const part of rel.split(sep).filter(Boolean)) {
    const set = entriesOf(cur);
    if (!set || !set.has(part)) return false;
    cur = join(cur, part);
  }
  return true;
}

// ---------------------------------------------------------------------------------------------
// Markdown helpers
// ---------------------------------------------------------------------------------------------

/** The lines of a Markdown file with fenced code blocks emptied, so line numbers still match. */
function proseLines(text) {
  let fence = null;
  return text.split('\n').map((line) => {
    const m = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) { if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null; return ''; }
    if (m) { fence = m[1]; return ''; }
    return line;
  });
}
const blankCode = (line) => line.replace(/`[^`\n]*`/g, (s) => ' '.repeat(s.length));

/** GitHub's heading anchors for a Markdown file. */
function anchorsOf(text) {
  const seen = new Map();
  const set = new Set();
  for (const line of proseLines(text)) {
    const m = /^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const plain = m[1].replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[`*~]/g, '');
    const slug = plain.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');
    const n = seen.get(slug) ?? 0;
    seen.set(slug, n + 1);
    set.add(n ? `${slug}-${n}` : slug);
  }
  return set;
}

/** Top-level names a backtick path may start with, as `stages/...` or `Main.md`. */
let TOP = new Set();
/** Does an inline code span look like a path inside this repository? Returns it cleaned, or null. */
function repoPath(span) {
  if (/[\s<>*{}|$\\"'()[\],;=:@#?^~]/.test(span) || span.includes('...') || span.includes('…')) return null; // a pattern, a command or a placeholder
  const s = span.replace(/^\.\//, '');
  if (!TOP.has(s.split('/')[0])) return null;
  if (!s.includes('/') && !/\.[A-Za-z0-9]{1,5}$/.test(s)) return null;
  return s;
}

const safeDecode = (p) => { try { return decodeURI(p); } catch { return p; } };

/**
 * Every reference to another file in a Markdown file: links, images, link definitions, href/src,
 * backtick paths and source="..." attributes. `abs` is where it points, or null for an external URL.
 */
function referencesIn(rel, text) {
  const refs = [];
  const fileAbs = join(ROOT, rel);
  const add = (line, raw, kind, target) => {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) return;      // http:, mailto:, data: ...
    const [pathPart, frag] = target.split('#');
    const clean = safeDecode(pathPart.split('?')[0]);
    if (!clean) { refs.push({ line, raw, kind, abs: fileAbs, frag }); return; }       // "#anchor": this file
    const abs = clean.startsWith('/') ? join(ROOT, clean) : kind === 'path' ? join(ROOT, clean) : resolve(dirname(fileAbs), clean);
    refs.push({ line, raw, kind, abs, frag });
  };
  proseLines(text).forEach((line, i) => {
    const n = i + 1;
    const plain = blankCode(line);
    for (const m of plain.matchAll(/!?\[[^\]\n]*\]\(\s*<?([^)\s>]+)>?(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g)) add(n, m[1], 'link', m[1]);
    const def = /^ {0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/.exec(plain);
    if (def) add(n, def[1], 'link', def[1]);
    for (const m of plain.matchAll(/\b(?:href|src)="([^"]+)"/g)) add(n, m[1], 'link', m[1]);
    for (const m of line.matchAll(/`([^`\n]+)`/g)) { const p = repoPath(m[1]); if (p) add(n, m[1], 'path', p); }
    for (const m of plain.matchAll(/\bsource="([^"]+)"/g)) { const p = repoPath(m[1]); if (p) add(n, m[1], 'path', p); }
  });
  return refs;
}

// ---------------------------------------------------------------------------------------------
// Frontmatter: a reader for the small subset of YAML that skills use
// ---------------------------------------------------------------------------------------------

/** "key: value" lines, quoted or plain strings, and one nested map. Anything else is reported, not guessed. */
function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  if (!m) return { error: 'SKILL.md must start with a frontmatter block between two "---" lines' };
  const data = new Map();   // key -> { value, quoted } for a string, or a Map for a nested map
  let map = null;
  let lineNo = 1;
  for (const raw of m[1].split(/\r?\n/)) {
    lineNo++;
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const km = /^( *)([A-Za-z0-9_-]+):(?: +(.*))?$/.exec(raw);
    if (!km) return { error: `frontmatter line ${lineNo}: cannot read "${raw.trim().slice(0, 50)}". Use "key: value" on one line, with at most one nested map` };
    const [, indent, key, rest = ''] = km;
    if (indent.length && !map) return { error: `frontmatter line ${lineNo}: unexpected indentation` };
    if (!indent.length && rest === '') { map = new Map(); data.set(key, map); continue; }
    if (!indent.length) map = null;
    const v = readScalar(rest.trim());
    if (v.error) return { error: `frontmatter line ${lineNo} (${key}): ${v.error}` };
    (indent.length ? map : data).set(key, v);
  }
  return { data, bodyStart: m[0].length };
}
function readScalar(s) {
  if (s.startsWith('"')) {
    try { return { value: JSON.parse(s), quoted: true }; }
    catch { return { error: 'invalid double-quoted string (an unescaped double quote or a backslash inside it?)' }; }
  }
  if (s.startsWith("'")) {
    const m = /^'((?:[^']|'')*)'$/.exec(s);
    return m ? { value: m[1].replace(/''/g, "'"), quoted: true } : { error: 'invalid single-quoted string' };
  }
  if (/: | #/.test(s)) return { error: 'a plain value that contains ": " or " #" is not valid YAML. Put it in double quotes' };
  return { value: s, quoted: false };
}

// ---------------------------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------------------------

const CHECKS = [];
const defineCheck = (id, title, run) => CHECKS.push({ id, title, run });

/** Modules whose house style is checked, with how they are recognised. */
function moduleKind(rel) {
  if (/^stages\/.+\.md$/.test(rel)) return 'stage';
  if (/^island\/\d{2}-.+\.md$/.test(rel)) return 'stage';          // island chapters are numbered like stages
  if (rel === 'island/ISLAND.md') return 'hub';
  if (rel === 'laws/LAWS.md') return 'hub';
  if (/^laws\/\d{2}-.+\.md$/.test(rel)) return 'laws';
  if (/^mind\/.+\.md$/.test(rel)) return 'mind';
  return null;                                                    // read/ is not checked yet: its house style is not settled
}

defineCheck('links', 'Links, anchors and backtick paths resolve', ({ text, fail, info }) => {
  let refs = 0;
  const anchorCache = new Map();
  for (const [rel, body] of text) {
    if (!rel.endsWith('.md')) continue;
    for (const r of referencesIn(rel, body)) {
      refs++;
      if (!existsExact(r.abs)) {
        const what = r.kind === 'path' ? 'backtick path' : 'link';
        fail(rel, r.line, `${what} does not resolve: ${r.raw}`);
        continue;
      }
      if (r.frag && r.abs.endsWith('.md')) {
        const target = relOf(r.abs);
        if (!anchorCache.has(target)) anchorCache.set(target, anchorsOf(text.get(target) ?? ''));
        if (!anchorCache.get(target).has(r.frag)) fail(rel, r.line, `anchor not found in ${target}: #${r.frag}`);
      }
    }
  }
  info(`${refs} references in ${[...text.keys()].filter((f) => f.endsWith('.md')).length} Markdown files`);
});

defineCheck('structure', 'House style of the modules', ({ text, fail, info }) => {
  let modules = 0;
  const lawNumbers = [];
  for (const [rel, body] of text) {
    const kind = moduleKind(rel);
    if (!kind) continue;
    modules++;
    const lines = body.split('\n');
    const h1 = lines.findIndex((l) => /^# \S/.test(l));
    if (h1 !== 0) { fail(rel, 1, 'the first line must be the title ("# ...")'); continue; }

    // The numbered title matches the file name: stages/06b-text-hierarchy.md starts "# 06b · ".
    const num = /^(\d{2}[a-z]?)-/.exec(basename(rel));
    if (kind === 'stage' && !num) fail(rel, 1, 'file name must be <two digits><optional letter>-<name>.md, for example 06b-text-hierarchy.md');
    if (kind === 'stage' && num && !lines[0].startsWith(`# ${num[1]} · `)) fail(rel, 1, `title must start with "# ${num[1]} · " to match the file name`);

    // Everything below is read outside code fences and inline code, so a tag that is only being talked about does not count.
    const prose = proseLines(body).map(blankCode);
    const flat = prose.join('\n');
    const lineOf = (re) => { const i = prose.findIndex((l) => re.test(l)); return i < 0 ? 1 : i + 1; };

    for (const tag of PAIRED_TAGS) {
      const opens = (flat.match(new RegExp(`<${tag}(?:\\s[^>]*)?>`, 'g')) ?? []).length;
      const closes = (flat.match(new RegExp(`</${tag}>`, 'g')) ?? []).length;
      if (opens !== closes) fail(rel, lineOf(new RegExp(`</?${tag}[ >]`)), `<${tag}> opens ${opens} time(s) and closes ${closes}`);
    }

    if (kind === 'laws') { checkLawChapter(rel, body, fail, lawNumbers); continue; }

    // <task> is the first block after the title.
    const first = prose.slice(1).find((l) => l.trim());
    if (!/^<task>/.test(first ?? '')) fail(rel, 1, '<task> must be the first block after the title');
    else if (!/<\/task>/.test(flat)) fail(rel, lineOf(/^<task>/), '<task> is never closed');

    // <gate> is the last block, except where EXEMPT says otherwise.
    if (!EXEMPT.gate.has(rel)) {
      if (!/<gate>/.test(flat)) fail(rel, lines.length, 'no <gate>: every module ends with the question the agent must answer with evidence');
      else if (!/<\/gate>\s*$/.test(flat)) fail(rel, lineOf(/<gate>/), '<gate> must be the last block of the module');
    }
  }
  if (lawNumbers.length) checkLawNumbering(text, lawNumbers, fail);
  info(`${modules} module files read`);
});

/** The law format: a numbered title, then per law a rule, a why, a think, a Bad/Good thought table and a source. */
function checkLawChapter(rel, body, fail, lawNumbers) {
  const id = /^laws\/(\d{2})-/.exec(rel)[1];
  const [from, to] = LAWS.chapters[id] ?? [0, 0];
  const title = /^# Laws (\d+) to (\d+) · \S/.exec(body.split('\n')[0]);
  if (!title) fail(rel, 1, 'title must look like "# Laws 1 to 8 · The eye"');
  else if (+title[1] !== from || +title[2] !== to) fail(rel, 1, `title says laws ${title[1]} to ${title[2]}, chapter ${id} holds ${from} to ${to}`);
  const blocks = [...body.matchAll(/<law n="(\d+)" name="([^"]*)">([\s\S]*?)<\/law>/g)];
  if (blocks.length !== to - from + 1) fail(rel, 1, `holds ${blocks.length} laws, expected ${to - from + 1}`);
  for (const [whole, n, name, inner] of blocks) {
    const line = body.slice(0, body.indexOf(whole)).split('\n').length;
    lawNumbers.push({ n: +n, name, rel });
    if (+n < from || +n > to) fail(rel, line, `law ${n} does not belong in chapter ${id} (${from} to ${to})`);
    for (const tag of ['rule', 'why', 'think', 'source']) if (!new RegExp(`<${tag}>`).test(inner)) fail(rel, line, `law ${n} has no <${tag}>`);
    if (!/\|\s*Bad thought\s*\|\s*Good thought\s*\|/.test(inner)) fail(rel, line, `law ${n} has no "Bad thought | Good thought" table`);
  }
}

/** Laws are numbered 1 to 32 without gaps, and the index in LAWS.md lists them under the same names. */
function checkLawNumbering(text, found, fail) {
  const nums = found.map((l) => l.n).sort((a, b) => a - b);
  for (let i = 1; i <= LAWS.total; i++) if (!nums.includes(i)) fail('laws', 0, `law ${i} is missing`);
  for (const n of new Set(nums.filter((v, i) => nums.indexOf(v) !== i))) fail('laws', 0, `law ${n} appears twice`);
  const index = lawIndex(text);
  for (const law of found) {
    const listed = index.get(law.n);
    if (listed === undefined) fail('laws/LAWS.md', 0, `index does not list law ${law.n}`);
    else if (listed.replace(/\.$/, '') !== law.name.replace(/\.$/, '')) fail('laws/LAWS.md', 0, `index calls law ${law.n} "${listed}", ${law.rel} calls it "${law.name}"`);
  }
}
function lawIndex(text) {
  const m = /<index>([\s\S]*?)<\/index>/.exec(text.get('laws/LAWS.md') ?? '');
  const map = new Map();
  for (const l of (m?.[1] ?? '').split('\n')) { const r = /^(\d+)\. (.+)$/.exec(l.trim()); if (r) map.set(+r[1], r[2]); }
  return map;
}

defineCheck('router', 'Main.md routes every stage; every module is reachable from SKILL.md', ({ text, all, fail, info }) => {
  const refsOf = (rel) => new Set(referencesIn(rel, text.get(rel) ?? '').filter((r) => existsExact(r.abs)).map((r) => relOf(r.abs).replace(/\/$/, '')));

  if (!refsOf('SKILL.md').has('Main.md')) fail('SKILL.md', 1, 'must point the agent to Main.md, the router');

  const main = refsOf('Main.md');
  for (const rel of all.filter((f) => /^stages\/.+\.md$/.test(f))) {
    if (!main.has(rel)) fail('Main.md', 1, `does not route ${rel}: add it to the stage table and to the routing table`);
  }

  // Breadth-first walk of the links, starting from SKILL.md.
  const seen = new Set(['SKILL.md']);
  const queue = ['SKILL.md'];
  while (queue.length) {
    const cur = queue.shift();
    if (!cur.endsWith('.md')) continue;
    for (const next of refsOf(cur)) if (!seen.has(next)) { seen.add(next); queue.push(next); }
  }
  const modules = all.filter((f) => /^(mind|stages|laws|island|read)\/.+\.md$/.test(f));
  for (const rel of modules) if (!seen.has(rel)) fail(rel, 1, 'cannot be reached from SKILL.md through Main.md and the links between modules');
  info(`${modules.length} modules, ${modules.filter((m) => seen.has(m)).length} reachable`);
});

defineCheck('words', 'Forbidden names, emoji, e-mail-like strings, text that is not English', ({ text, fail, info }) => {
  for (const [rel, body] of text) {
    body.split('\n').forEach((line, i) => {
      const n = i + 1;
      const excerpt = line.trim().slice(0, 100).replace(PICTOGRAPH, '?');
      if (!/^(scripts\/check\.mjs|engine\/lib\/(lint|parse)\.mjs|engine\/test\/)/.test(rel)) for (const m of line.matchAll(PICTOGRAPH_CODE)) {   // the detectors, and the decoder that feeds them, name these code points
        const cp = m[1] ? parseInt(m[1], 16) : m[2] ? +m[2] : parseInt(m[3], 16);
        if (isPictograph(cp)) fail(rel, n, `emoji or icon character U+${cp.toString(16).toUpperCase().padStart(4, '0')} written as an entity or escape (forbidden, see mind/disgust.md): ${excerpt}`);
      }
      for (const m of line.matchAll(PICTOGRAPH)) fail(rel, n, `emoji or icon character U+${m[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} (forbidden, see mind/disgust.md): ${excerpt}`);
      for (const label of new Set(FORBIDDEN.filter((f) => f.re.test(line)).map((f) => f.label))) fail(rel, n, `forbidden name "${label}": ${excerpt}`);
      for (const m of line.matchAll(EMAIL)) {
        if (!SAFE_EMAIL_DOMAIN.test(m[0].split('@')[1])) fail(rel, n, `e-mail-like string "${m[0]}" (use a reserved domain such as example.com): ${excerpt}`);
      }
      if (rel.endsWith('.md') && NOT_ENGLISH.test(line)) fail(rel, n, `looks like Portuguese, and the skill is written in English: ${excerpt}`);
    });
  }
  info(`${text.size} text files scanned`);
});

defineCheck('skill', 'SKILL.md frontmatter', ({ text, fail, info }) => {
  const rel = 'SKILL.md';
  const parsed = parseFrontmatter(text.get(rel));
  if (parsed.error) { fail(rel, 1, parsed.error); return; }
  const fm = parsed.data;
  const val = (k) => fm.get(k)?.value;

  for (const k of fm.keys()) if (!SPEC.fields.includes(k)) fail(rel, 1, `field "${k}" is not in the Agent Skills specification (claude.ai and the Skills API reject unknown fields)`);

  const name = val('name');
  if (!name) fail(rel, 1, 'name is required');
  else {
    if ([...name].length > SPEC.name) fail(rel, 1, `name is ${[...name].length} characters, the limit is ${SPEC.name}`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) fail(rel, 1, 'name may only hold lowercase letters, digits and single hyphens, and may not start or end with a hyphen');
    for (const w of RESERVED_IN_NAME) if (name.includes(w)) fail(rel, 1, `name may not contain "${w}"`);
    if (name !== basename(ROOT)) info(`name "${name}" differs from this folder, "${basename(ROOT)}". Install the skill in a folder called "${name}" (the specification asks for the same name)`);
  }

  const description = val('description');
  if (!description) fail(rel, 1, 'description is required and may not be empty');
  else {
    const length = [...description].length;
    if (length > SPEC.description) fail(rel, 1, `description is ${length} characters, the limit is ${SPEC.description}`);
    if (/<\/?[A-Za-z][^>]*>/.test(description)) fail(rel, 1, 'description may not contain XML tags');
    const person = description.match(/\b(?:you|your|yours|we|our|ours|I|my|me)\b/);
    if (person) fail(rel, 1, `description must be in the third person (found "${person[0]}"): it is injected into the agent's system prompt`);
    info(`description: ${length} of ${SPEC.description} characters`);
  }

  const compat = val('compatibility');
  if (fm.has('compatibility') && (!compat || [...compat].length > SPEC.compatibility)) fail(rel, 1, `compatibility must be 1 to ${SPEC.compatibility} characters`);

  const meta = fm.get('metadata');
  if (meta !== undefined && !(meta instanceof Map)) fail(rel, 1, 'metadata must be a map of string keys to string values');
  if (meta instanceof Map) for (const [k, v] of meta) if (!v.quoted) fail(rel, 1, `metadata.${k} must be a quoted string (YAML would read an unquoted 1.0 as a number)`);
  const version = meta instanceof Map ? meta.get('version')?.value : undefined;
  if (!version) fail(rel, 1, 'metadata.version is required: the version of the skill lives here');
  else if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) fail(rel, 1, `metadata.version "${version}" is not a semantic version`);
  else info(`version: ${version}`);

  const bodyLines = text.get(rel).slice(parsed.bodyStart).split('\n').length;
  if (bodyLines > SKILL_BODY_LINES) fail(rel, 1, `body is ${bodyLines} lines; keep it under ${SKILL_BODY_LINES} and move detail into other files`);

  if (!fm.has('license')) info('no license field yet: the licence is still to be defined');
});

defineCheck('release', 'Version, changelog, README', ({ text, fail, info }) => {
  const fm = parseFrontmatter(text.get('SKILL.md') ?? '');
  const skillVersion = fm.data?.get('metadata')?.get?.('version')?.value;

  // Is version a newer than version b? A final release is newer than a pre-release of the same numbers.
  const parts = (v) => v.split('-')[0].split('.').map(Number);
  const newer = (a, b) => {
    const x = parts(a), y = parts(b);
    for (let k = 0; k < 3; k++) if (x[k] !== y[k]) return x[k] > y[k];
    return !a.includes('-') && b.includes('-');
  };

  const changelog = text.get('CHANGELOG.md');
  let latest = null;
  if (changelog === undefined) fail('CHANGELOG.md', 0, 'missing');
  else {
    if (!/^## \[Unreleased\]\s*$/m.test(changelog)) fail('CHANGELOG.md', 1, 'needs a "## [Unreleased]" section at the top (Keep a Changelog)');
    const releases = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\] - (\d{4}-\d{2}-\d{2})\s*$/gm)];
    if (!releases.length) fail('CHANGELOG.md', 1, 'no release heading like "## [1.0.0] - 2026-12-05"');
    else {
      latest = releases[0][1];
      for (let i = 1; i < releases.length; i++) {
        if (!newer(releases[i - 1][1], releases[i][1])) fail('CHANGELOG.md', 1, `${releases[i - 1][1]} must be listed above ${releases[i][1]}`);
        if (releases[i - 1][2] < releases[i][2]) fail('CHANGELOG.md', 1, `${releases[i - 1][1]} is dated before ${releases[i][1]}`);
      }
    }
  }
  if (latest && skillVersion && latest !== skillVersion) fail('SKILL.md', 1, `metadata.version is ${skillVersion}, the newest CHANGELOG entry is ${latest}`);

  const readme = text.get('README.md');
  if (readme === undefined) { fail('README.md', 0, 'missing'); return; }
  const version = skillVersion ?? latest;
  if (version && !new RegExp(`(?:version[-\\s]|v)${version.replace(/\./g, '\\.')}(?![\\d.])`, 'i').test(readme)) fail('README.md', 1, `does not show the version ${version} (a badge such as version-${version}-... or the text "Version ${version}")`);
  for (const doc of ['CHANGELOG.md', 'CONTRIBUTING.md', 'CREDITS.md']) if (!referencesIn('README.md', readme).some((r) => relOf(r.abs) === doc)) fail('README.md', 1, `does not link ${doc}`);

  const lower = readme.toLowerCase();
  const index = lawIndex(text);
  if (index.size !== LAWS.total) fail('laws/LAWS.md', 0, `index lists ${index.size} laws, expected ${LAWS.total}`);
  const missingLaws = [...index].filter(([, name]) => !lower.includes(name.replace(/\.$/, '').toLowerCase()));
  if (missingLaws.length) fail('README.md', 1, `the list of laws is missing ${missingLaws.length} of ${index.size}, with the exact names from laws/LAWS.md: ${missingLaws.map(([n]) => n).join(', ')}`);

  const examples = [...text.keys()].filter((f) => /^examples\/html\/[^/]+\.html$/.test(f));
  const unlisted = examples.filter((f) => !readme.includes(f));
  if (unlisted.length) fail('README.md', 1, `does not list ${unlisted.length} of ${examples.length} example pages: ${unlisted.map((f) => basename(f)).join(', ')}`);
  info(`${examples.length} example pages, ${index.size} laws`);
});

// ---------------------------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------------------------

if (wanted.includes('--help')) {
  console.log(USAGE);
  process.exit(0);
}
if (wanted.includes('--list')) {
  for (const c of CHECKS) console.log(`${c.id.padEnd(10)} ${c.title}`);
  process.exit(0);
}
const unknown = wanted.filter((id) => !CHECKS.some((c) => c.id === id));
if (unknown.length) { console.error(`Unknown check: ${unknown.join(', ')}. Try --list.`); process.exit(2); }

const { text, all } = load();
TOP = new Set(readdirSync(ROOT).filter((n) => !n.startsWith('.')));

console.log(`NoriLaws check · ${ROOT}\n`);
let total = 0;
let failedChecks = 0;
for (const check of CHECKS.filter((c) => !wanted.length || wanted.includes(c.id))) {
  const problems = [];
  const notes = [];
  try {
    check.run({
      text, all,
      fail: (file, line, message) => problems.push({ file, line, message }),
      info: (message) => notes.push(message),
    });
  } catch (err) {
    console.error(`The "${check.id}" check crashed: ${err?.stack ?? err}`);
    process.exit(2);
  }
  console.log(`${check.id.padEnd(10)} ${problems.length ? `FAIL  ${problems.length} problem${problems.length > 1 ? 's' : ''}` : 'ok'}   ${check.title}`);
  for (const p of problems) console.log(`  ${p.file}${p.line ? `:${p.line}` : ''}  ${p.message}`);
  for (const n of notes) console.log(`  note: ${n}`);
  total += problems.length;
  if (problems.length) failedChecks++;
}
console.log(total ? `\n${total} problem${total > 1 ? 's' : ''} in ${failedChecks} check${failedChecks > 1 ? 's' : ''}. Exit code 1.` : '\nNothing to report.');
process.exit(total ? 1 : 0);
