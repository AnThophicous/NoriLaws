// Notes: one compact, escaped line per note, appended to <file>.notes.md
import { appendFileSync, existsSync, statSync } from 'node:fs';
export const MAX_BODY = 4096, MAX_FILE = 256 * 1024;
const CTRL = new RegExp('[' + String.fromCharCode(0) + '-' + String.fromCharCode(31) + String.fromCharCode(127) + String.fromCharCode(0x2028) + String.fromCharCode(0x2029) + ']+', 'g');
const clean = (s, n) => String(s ?? '').replace(CTRL, ' ').replace(/\s+/g, ' ').replace(/::/g, ': :').trim().slice(0, n);
/** @returns {string} the line, without newline. Throws on invalid input. */
export function noteLine(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('note must be a JSON object');
  const note = clean(body.note, 1000); if (!note) throw new Error('empty note');
  const id = /^[\w-]{1,80}$/.test(String(body.id || '')) ? '#' + body.id : '';
  const where = id || clean(body.path, 200) || '(canvas)';
  const line = body.line && /^\d{1,6}$/.test(String(body.line)) ? ` L${body.line}` : '';
  return `${where}${line} :: ${clean(body.text, 60) || '-'} :: ${note}`;
}
export function appendNote(file, body) {
  const line = noteLine(body);
  if (existsSync(file) && statSync(file).size > MAX_FILE) throw Object.assign(new Error('notes file is full'), { status: 413 });
  appendFileSync(file, line + '\n'); return line;
}
