import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, textOf } from '../lib/parse.mjs';
import { analyze } from '../lib/compile.mjs';
import { lintStatic } from '../lib/lint.mjs';
import { didYouMean, distance } from '../lib/suggest.mjs';
import { tokens } from '../lib/tokens.mjs';
import { noteLine, appendNote } from '../lib/notes.mjs';
import { report } from '../lib/report.mjs';
import { parseColor, contrast } from '../lib/color.mjs';
import { decodePng } from '../lib/png.mjs';
import * as S from '../lib/schema.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const wrap = (inner, attrs = '') => `<nori name="T" ${attrs}>\n<mark><svg viewBox="0 0 64 64"><path d="M0 0h64v64z"/></svg></mark>\n${inner}\n</nori>`;
const run = (src, extra) => { const ctx = analyze(src, extra); ctx.source = src; return ctx; };
const errors = c => c.problems.filter(p => p.level === 'error');

test('parser keeps line numbers and tolerates void/self-closing/raw text', () => {
  const r = parse('<nori>\n  <panel a="1">\n    <icon name=x>\n    <style>a<b{}</style>\n  </panel>\n</nori>', S.VOID_NORI);
  assert.equal(r.problems.length, 0);
  const panel = r.root.children[0].children.find(c => c.name === 'panel');
  assert.equal(panel.line, 2);
  assert.equal(panel.children.find(c => c.name === 'icon').line, 3);
  assert.equal(panel.children.find(c => c.name === 'style').children[0].value, 'a<b{}');
});
test('<col> is a Nori container, not an HTML void element', () => {
  const r = parse('<col><p>a</p><p>b</p></col>', S.VOID_NORI);
  assert.equal(r.root.children[0].children.length, 2);
});
test('parser reports unclosed and stray tags with lines', () => {
  const r = parse('<nori>\n<panel>\n<h1>x\n</nori>\n</div>');
  assert.ok(r.problems.some(p => /<panel>.*not closed|never closed/.test(p.msg) && p.line === 2));
  assert.ok(r.problems.some(p => /stray <\/div>/.test(p.msg) && p.line === 5));
});
test('did-you-mean', () => {
  assert.equal(didYouMean('pannel', S.ALL_TAGS), 'panel');
  assert.equal(didYouMean('dunnes', S.ARTS), 'dunes');
  assert.equal(didYouMean('zzzzzz', S.ARTS), null);
  assert.equal(distance('kitten', 'sitting'), 3);
});
test('unknown tag, attribute, art, colour and area all fail loudly with line numbers', () => {
  const c = run(wrap('<board areas="a b">\n<pannel area="a"/>\n<panel area="c" padd="2" bg="inkk" art="dunnes"/>\n</board>'));
  const m = errors(c).map(e => `L${e.line} ${e.msg}`).join('\n');
  assert.match(m, /L\d+ unknown tag <pannel>, did you mean <panel>\?/);
  assert.match(m, /unknown attribute padd on <panel>, did you mean pad\?/);
  assert.match(m, /bg="inkk" is not a colour, did you mean ink\?/);
  assert.match(m, /unknown art "dunnes", did you mean dunes\?/);
  assert.match(m, /area "c" is not in the board's areas/);
  assert.ok(errors(c).every(e => e.line >= 2));
});
test('file without <nori> root and mixed variants are errors', () => {
  assert.match(errors(run('<panel/>'))[0].msg, /must start with a <nori> root/);
  assert.match(errors(run(wrap('<variant><page/></variant><page/>')))[0].msg, /mixes <variant>/);
});
test('variants inherit and override brand values', () => {
  const c = run(wrap('<variant name="A"><page/></variant><variant name="B" accent="#00ff88"><page/></variant>', 'accent="#ff0000"'));
  assert.equal(errors(c).length, 0);
  assert.equal(c.variants.length, 2);
  assert.notDeepEqual(c.variants[0].brand.accent, c.variants[1].brand.accent);
});
test('radii are concentric by construction: inner = max(0, outer - pad)', () => {
  const c = run(wrap('<page><panel radius="40" pad="12"><panel>x</panel></panel></page>'));
  const h = c.variants[0].html;
  assert.match(h, /--r1:40px;--p1:12px/);
  assert.match(h, /--r2:max\(0px, calc\(var\(--r1\) - var\(--p1\)\)\)/);
});
test('at: bare numbers are percent, words and units work', () => {
  const h = run(wrap('<page><div at="40 12">a</div><div at="bottom left 5u">b</div><div at="top center">c</div></page>')).variants[0].html;
  assert.match(h, /left:40%;top:12%/); assert.match(h, /left:40px;bottom:40px/); assert.match(h, /left:50%;top:24px;translate:-50% 0/);
});
test('contrast-aware foreground and --on are emitted for explicit backgrounds', () => {
  const h = run(wrap('<page><panel bg="ink">x</panel><panel bg="accent" fg="ink">y</panel></page>', 'ink="#111111" paper="#eeeeee" accent="#ccff00"')).variants[0].html;
  assert.match(h, /--fg:var\(--paper\);--on:var\(--ink\)/); assert.match(h, /--fg:var\(--ink\);--on:var\(--paper\)/);
});
test('art spec: palette, seed and treatments are resolved; invalid values are rejected', () => {
  const ok = run(wrap('<page art="dunes" tone="#000 #444 #888 #fff" halftone="6" motion="30" seed="9"/>'));
  assert.equal(errors(ok).length, 0);
  assert.match(ok.variants[0].html, /"n":"dunes"/); assert.match(ok.variants[0].html, /"ht":6/); assert.match(ok.variants[0].html, /"s":9/);
  const bad = run(wrap('<page art="dunes" halftone="900" dither="bayer3" tone="#000"/>'));
  assert.ok(errors(bad).length >= 3);
});
test('treatment without art is a warning, two screens warn', () => {
  const c = run(wrap('<page halftone="6"/><page art="mesh" halftone="6" dither="bayer4"/>'.replace(/<page halftone="6"\/>/, '<page halftone="6"/>')));
  assert.ok(c.problems.some(p => p.level === 'warn' && /does nothing without art/.test(p.msg)));
  assert.ok(c.problems.some(p => p.level === 'warn' && /only the first applies/.test(p.msg)));
});

const slop = src => lintStatic(run(src)).map(s => s.msg).join(' | ');
test('slop: arrows, emoji, sparkles, arrow icons', () => {
  assert.match(slop(wrap('<page><h1>Go \u2192 now</h1></page>')), /arrow glyph/);
  assert.match(slop(wrap('<page><p>Hi &rarr; there</p></page>')), /arrow glyph/);
  assert.match(slop(wrap('<page><p>Launch \u{1F680}</p></page>')), /emoji/);
  assert.match(slop(wrap('<page><p>New \u2728</p></page>')), /sparkle/);
  assert.match(slop(wrap('<page><button end="lucide:arrow-right">Go</button></page>')), /arrow\/sparkle icon/);
  assert.equal(slop(wrap('<page><button end="lucide:plus">Go</button></page>')), '');
});
test('slop: purple gradient surface, gradient text, pure black on white', () => {
  assert.match(slop(wrap('<page art="mesh" tone="#1a0b3d #5b21b6 #a78bfa #f5f3ff"/>')), /purple\/indigo gradient/);
  assert.match(slop(wrap('<page><h1 style="background-clip:text;color:transparent">x</h1></page>')), /gradient-filled text/);
  assert.match(slop(wrap('<page/>', 'ink="#000000" paper="#ffffff"')), /pure #000/);
  assert.doesNotMatch(slop(wrap('<page art="mesh" tone="#06120c #1b6b4a #6fd6a0 #f0fff6"/>')), /purple/);
});
test('slop: eyebrow, badge+dot, split hero, identical cards, stats under buttons, equal nested radius, fonts', () => {
  assert.match(slop(wrap('<page><small caps>Our work</small><h2>One</h2><small caps>Pricing</small><h2>Two</h2></page>')), /eyebrow/);
  assert.match(slop(wrap('<page><div radius="full" class="badge"><i radius="full" w="8"></i> New</div><h1>x</h1></page>')), /badge pill/);
  assert.match(slop(wrap('<page><row><col><h1>Hi</h1><p>text</p></col><panel art="mesh"/></row></page>')), /split hero/);
  assert.match(slop(wrap('<page><row><panel><h3>a</h3><p>x</p></panel><panel><h3>b</h3><p>y</p></panel><panel><h3>c</h3><p>z</p></panel></row></page>')), /3 identical cards/);
  assert.match(slop(wrap('<page><row><button>A</button><button>B</button></row><row><metric value="1"/><metric value="2"/><metric value="3"/></row></page>')), /three stats under two buttons/);
  assert.match(slop(wrap('<page><panel radius="20"><panel radius="20">x</panel></panel></page>')), /equals its parent/);
  assert.match(slop(wrap('<page><p style="font-family:Lobster">x</p></page>', 'display="Inter" text="Roboto"')), /3 font families/);
  assert.match(slop(wrap('<page><h1>Hi</h1></page>', 'paper="#f3ecdc" display="Playfair Display"').replace('<h1>Hi</h1>', '<row><col><h1>Hi</h1></col><panel art="mesh"/></row>')), /cream paper/);
});
test('tokens: CSS variables and Tailwind v4 @theme', () => {
  const t = tokens(run(wrap('<page/>', 'ink="#101010" paper="#eeeeee" accent="#ff3300" display="Fraunces" radius="20" unit="6"')));
  assert.match(t, /--ink: #101010;/); assert.match(t, /@theme \{/); assert.match(t, /--color-accent: #ff3300;/);
  assert.match(t, /--font-display: "Fraunces"/); assert.match(t, /--radius-lg: 20px;/); assert.match(t, /--spacing: 3px;/);
});
test('notes: one escaped line, control characters and the field separator neutralised', () => {
  assert.equal(noteLine({ id: 'hero', text: 'Hi', note: 'make it bigger' }), '#hero :: Hi :: make it bigger');
  const l = noteLine({ path: 'v1 panel[2]>h1', line: 12, text: 'a :: b\nc', note: 'x\r\n:: y' + String.fromCharCode(0x2028) + 'z\u0000' });
  assert.equal(l.split('\n').length, 1); assert.ok(![...l].some(ch => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 0x2028 || ch.charCodeAt(0) === 0x2029));
  assert.equal(l.split(' :: ').length, 3);
  assert.match(l, /^v1 panel\[2\]>h1 L12 ::/);
  assert.equal(noteLine({ id: 'a b<script>', path: 'p', note: 'n' }).startsWith('p'), true);
  assert.throws(() => noteLine({ note: '   ' }), /empty note/); assert.throws(() => noteLine('x'), /object/);
  assert.ok(noteLine({ note: 'x'.repeat(5000) }).length < 1200);
  const f = join(mkdtempSync(join(tmpdir(), 'nori-t-')), 'a.notes.md'); appendNote(f, { id: 'x', note: 'one' }); appendNote(f, { id: 'y', note: 'two' });
  assert.equal(readFileSync(f, 'utf8'), '#x :: - :: one\n#y :: - :: two\n');
});
test('report stays short and says FAIL with errors, OK with a clean file', () => {
  const bad = run(wrap('<pannel/><panel padd="1"/>'));
  const r = report({ file: 'x.nori.html', ctx: bad, lint: [], build: { assets: { fonts: [], icons: [], images: [] }, ms: 3 } });
  assert.match(r.split('\n')[0], /^FAIL/); assert.ok(r.split('\n').length <= 20); assert.match(r, /no PNG written/);
  const good = run(wrap('<page><h1>x</h1></page>'));
  assert.match(report({ file: 'x', ctx: good, lint: [], build: { assets: { fonts: [], icons: [], images: [] }, ms: 3 } }), /^OK/);
});
test('colour maths', () => {
  assert.deepEqual(parseColor('#fff').slice(0, 3), [255, 255, 255]);
  assert.ok(contrast([0, 0, 0], [255, 255, 255]) > 20.9);
  assert.equal(parseColor('nope'), null);
});
test('PNG decoder reads a real PNG', async () => {
  const { deflateSync } = await import('node:zlib');
  const w = 2, h = 2, raw = Buffer.from([0, 255, 0, 0, 255, 0, 0, 255, 0, 255, 0, 0, 0, 255, 255]); // filter 0 rows, RGB
  const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const v of b) x = t[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(Buffer.from([0, 255, 0, 0, 0, 255, 0, 0, 0, 0, 255, 255, 255, 255]))), chunk('IEND', Buffer.alloc(0))]);
  const d = decodePng(png); assert.equal(d.w, 2); assert.deepEqual([...d.data.slice(0, 4)], [255, 0, 0, 255]);
});
test('cheat sheet: within the size budget and mentions every tag, global attribute, art and treatment', () => {
  const cs = readFileSync(join(ROOT, 'CHEATSHEET.md'), 'utf8');
  assert.ok(cs.length <= 7000, `cheat sheet is ${cs.length} chars`);
  const missing = [...Object.keys(S.TAGS).filter(t => !['variant', 'w'].includes(t)), ...S.ARTS.filter(a => a !== 'image'), ...S.TREAT, ...S.TEXT, ...S.LAYOUT, ...S.PAINT, ...S.FRAME_KINDS].filter(w => !new RegExp(`(^|[^\\w-])${w}([^\\w-]|$)`).test(cs));
  assert.deepEqual([...new Set(missing)], []);
});
test('every example compiles with zero errors and stays within the token budget', () => {
  const dir = join(ROOT, 'examples'); const files = readdirSync(dir).filter(f => f.endsWith('.nori.html'));
  assert.ok(files.length >= 9, 'nine examples expected');
  for (const f of files) {
    const src = readFileSync(join(dir, f), 'utf8'); const c = run(src, { file: f });
    assert.deepEqual(errors(c).map(e => `${f} L${e.line}: ${e.msg}`), []);
    assert.ok(src.length / 4 <= (/board|logo|variants|app/.test(f) ? 1100 : 700), `${f} is ${Math.round(src.length / 4)} tokens`);
  }
});
test('cheat sheet worked examples compile', () => {
  const cs = readFileSync(join(ROOT, 'CHEATSHEET.md'), 'utf8'); const snips = [...cs.matchAll(/`(<(?:nori|page|art)[^`]+>)`/g)].map(m => m[1]);
  assert.ok(snips.length >= 3);
  for (const s of snips) { const src = s.startsWith('<art') ? wrap(`<page><scatter>${s}</scatter></page>`) : s.startsWith('<nori') ? s.replace('<nori ', '<nori ').replace(/(<nori[^>]*>)/, '$1<mark><svg viewBox="0 0 64 64"><path d="M0 0h64v64z"/></svg></mark>') : wrap(s); assert.deepEqual(errors(run(src)).map(e => e.msg), [], s.slice(0, 60)); }
});
test('serve: host check, token check, size limit, notes written and escaped', async () => {
  const { serve } = await import('../lib/serve.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'nori-s-')); const f = join(dir, 'a.nori.html'); writeFileSync(f, wrap('<page><h1 id="t">x</h1></page>', 'display="Inter" text="Inter"'));
  const s = await serve(f, { port: 0 }); const base = s.url.replace(/\/$/, ''); const port = new URL(base).port;
  try {
    const page = await (await fetch(base + '/')).text(); assert.match(page, /NORI_SERVE=/);
    const tok = /NORI_SERVE="([0-9a-f]+)"/.exec(page)[1];
    const post = (body, h = {}) => fetch(base + '/__note', { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body });
    assert.equal((await post('{"note":"x"}')).status, 403);
    assert.equal((await post('{"note":"x"}', { 'x-nori-token': 'bad' })).status, 403);
    assert.equal((await post('x'.repeat(9000), { 'x-nori-token': tok })).status, 413);
    assert.equal((await post('not json', { 'x-nori-token': tok })).status, 400);
    assert.equal((await post('{"id":"t","text":"x","note":"bigger :: please\\nnow"}', { 'x-nori-token': tok })).status, 200);
    assert.equal(readFileSync(s.notesFile, 'utf8'), '#t :: x :: bigger : : please now\n');
    const r = await fetch(base + '/', { headers: { host: 'evil.example:' + port } }).catch(() => null); // node fetch may refuse the header; tolerated
    const raw = await new Promise(ok => { import('node:net').then(({ connect }) => { const c = connect(Number(port), '127.0.0.1', () => c.write(`GET / HTTP/1.1\r\nHost: evil.example\r\nConnection: close\r\n\r\n`)); let d = ''; c.on('data', x => d += x); c.on('close', () => ok(d)); }); });
    assert.match(raw, /^HTTP\/1.1 403/);
  } finally { s.stop(); }
});
