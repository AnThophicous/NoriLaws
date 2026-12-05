// Forgiving HTML-fragment parser that keeps line numbers. Output: tree of {type:'el'|'text'}.
// Problems (unclosed, stray closers, unterminated tags) are collected, never thrown.
export const VOID_HTML = new Set('area base br embed hr img input link meta source track wbr'.split(' '));
const RAW = new Set(['style', 'script', 'textarea']);
const IMPLIED = { p: new Set('p'.split(' ')), li: new Set(['li']), tr: new Set(['tr']), td: new Set(['td', 'th']), th: new Set(['td', 'th']), dt: new Set(['dt', 'dd']), dd: new Set(['dt', 'dd']), option: new Set(['option']) };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', middot: '·', hellip: '…', copy: '©', reg: '®', times: '×', rarr: '\u2192', larr: '\u2190', uarr: '\u2191', darr: '\u2193', check: '\u2713', bull: '•', deg: '°', laquo: '\u00AB', raquo: '\u00BB', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', trade: '™', euro: '€', pound: '£', plusmn: '±', minus: '−', thinsp: ' ' };
export const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));

/** @param {string} src @param {Set<string>} [voidTags] extra tags that never take children */
export function parse(src, voidTags = new Set()) {
  const root = { type: 'el', tag: '#root', name: '#root', attrs: [], a: {}, children: [], line: 1, col: 1, svg: false };
  const problems = [];
  const stack = [root];
  let i = 0, line = 1, lineStart = 0;
  const n = src.length;
  const adv = to => { for (; i < to; i++) if (src.charCodeAt(i) === 10) { line++; lineStart = i + 1; } };
  const top = () => stack[stack.length - 1];
  const addText = (s, ln) => { if (s) top().children.push({ type: 'text', value: s, line: ln }); };
  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt < 0) { const ln = line; const t = src.slice(i); adv(n); addText(t, ln); break; }
    if (lt > i) { const ln = line; const t = src.slice(i, lt); adv(lt); addText(t, ln); }
    const startLine = line, startCol = i - lineStart + 1;
    if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); if (e < 0) { problems.push({ line: startLine, msg: 'unterminated comment' }); adv(n); } else adv(e + 3); continue; }
    if (src.startsWith('<!', i) || src.startsWith('<?', i)) { const e = src.indexOf('>', i); adv(e < 0 ? n : e + 1); continue; }
    if (src[i + 1] === '/') { // closing tag
      const m = /^<\/([A-Za-z][\w:.-]*)\s*>/.exec(src.slice(i, i + 80));
      if (!m) { problems.push({ line: startLine, msg: 'malformed closing tag' }); adv(i + 2); continue; }
      adv(i + m[0].length);
      const nm = m[1].toLowerCase();
      let k = stack.length - 1;
      while (k > 0 && stack[k].name !== nm) k--;
      if (k === 0) {
        if (!VOID_HTML.has(nm) && !voidTags.has(nm)) problems.push({ line: startLine, col: startCol, code: 'stray-close', msg: `stray </${m[1]}> has no matching <${m[1]}>` });
        continue;
      }
      for (let j = stack.length - 1; j > k; j--) if (!IMPLIED[stack[j].name]) problems.push({ line: stack[j].line, col: stack[j].col, code: 'unclosed', msg: `<${stack[j].tag}> opened here is not closed before </${m[1]}> on line ${startLine}` });
      stack.length = k;
      continue;
    }
    const m = /^<([A-Za-z][\w:.-]*)/.exec(src.slice(i, i + 80));
    if (!m) { addText('<', startLine); adv(i + 1); continue; }
    const tag = m[1], name = tag.toLowerCase();
    let j = i + m[0].length;
    const attrs = []; let selfClose = false, ok = false;
    for (;;) {
      while (j < n && /\s/.test(src[j])) j++;
      if (j >= n) break;
      if (src[j] === '>') { j++; ok = true; break; }
      if (src[j] === '/' && src[j + 1] === '>') { j += 2; selfClose = true; ok = true; break; }
      if (src[j] === '/') { j++; continue; }
      const am = /^[^\s=>\/"']+/.exec(src.slice(j, j + 200));
      if (!am) { j++; continue; }
      const aname = am[0]; j += aname.length;
      let attrLine = line + (src.slice(i, j).split('\n').length - 1);
      while (j < n && /\s/.test(src[j])) j++;
      let val = '';
      if (src[j] === '=') {
        j++; while (j < n && /\s/.test(src[j])) j++;
        if (src[j] === '"' || src[j] === "'") { const q = src[j]; const e = src.indexOf(q, j + 1); if (e < 0) { val = src.slice(j + 1); j = n; problems.push({ line: attrLine, msg: `unterminated quote in attribute ${aname}` }); } else { val = src.slice(j + 1, e); j = e + 1; } }
        else { const vm = /^[^\s>]+/.exec(src.slice(j)); val = vm ? vm[0].replace(/\/$/, '') : ''; j += val.length; if (vm && vm[0].endsWith('/') && src[j] === '>') { selfClose = true; } }
      }
      attrs.push({ name: aname, value: decode(val), raw: val, line: attrLine });
    }
    if (!ok) { problems.push({ line: startLine, col: startCol, msg: `tag <${tag}> is not closed with ">"` }); adv(n); break; }
    adv(j);
    // implied end tags (p, li, tr, td...)
    const imp = IMPLIED[name];
    if (imp) { const t = top(); if (imp.has(t.name) && t.name !== '#root') stack.pop(); }
    if (/^(div|section|ul|ol|table|h[1-6]|header|footer|nav|main|aside|form)$/.test(name) && top().name === 'p') stack.pop();
    const par = top();
    const svg = par.svg || name === 'svg';
    const el = { type: 'el', tag, name, attrs, a: Object.fromEntries(attrs.map(x => [x.name.toLowerCase(), x.value])), children: [], line: startLine, col: startCol, svg: svg, parent: par };
    par.children.push(el);
    if (selfClose || (!svg && VOID_HTML.has(name)) || voidTags.has(name)) { el.selfClosed = true; continue; }
    if (RAW.has(name)) {
      const re = new RegExp(`</${name}\\s*>`, 'i'); const rest = src.slice(i); const mm = re.exec(rest);
      const end = mm ? i + mm.index : n; const ln = line; const body = src.slice(i, end); adv(end);
      if (body) el.children.push({ type: 'text', value: body, line: ln, raw: true });
      if (mm) adv(i + mm[0].length); else problems.push({ line: startLine, msg: `<${tag}> is never closed` });
      continue;
    }
    stack.push(el);
  }
  for (let k = stack.length - 1; k > 0; k--) problems.push({ line: stack[k].line, col: stack[k].col, code: 'unclosed', msg: `<${stack[k].tag}> opened here is never closed` });
  return { root, problems, lines: line };
}

export function textOf(node) {
  if (node.type === 'text') return node.raw ? '' : decode(node.value);
  if (node.name === 'style' || node.name === 'script' || node.name === 'svg') return '';
  return node.children.map(textOf).join('');
}
export function walk(node, fn, depth = 0) {
  if (fn(node, depth) === false) return;
  if (node.children) for (const c of node.children) walk(c, fn, depth + 1);
}
