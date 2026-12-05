// Local viewer: live reload, pan/zoom/variants in the page, notes appended to <file>.notes.md. 127.0.0.1 only.
import { createServer } from 'node:http';
import { readFileSync, statSync, watch, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, basename } from 'node:path';
import { build } from './build.mjs';
import { appendNote, MAX_BODY } from './notes.mjs';

export async function serve(file, { port = 4173 } = {}) {
  const token = randomBytes(12).toString('hex'); const clients = new Set(); let cache = null;
  const notesFile = file.replace(/(\.nori)?\.html$/, '') + '.notes.md';
  const page = async () => {
    const st = statSync(file), key = st.mtimeMs + ':' + st.size; if (cache && cache.key === key) return cache;
    const t0 = performance.now(); const r = await build(readFileSync(file, 'utf8'), { file, baseDir: dirname(file), serveToken: token });
    const errs = r.ctx.problems.filter(p => p.level === 'error');
    let html = r.html;
    if (!html) html = `<body style="font:16px monospace;background:#111;color:#f88;padding:24px">${r.ctx.problems.map(p => `L${p.line}: ${p.msg}`).join('<br>')}</body>`;
    else if (errs.length) html = html.replace('<body>', `<body><pre style="position:fixed;z-index:99999;left:12px;top:12px;margin:0;padding:10px 14px;border-radius:10px;background:#300;color:#fbb;font:12px/1.5 monospace;max-width:70vw;white-space:pre-wrap">${errs.slice(0, 6).map(p => `L${p.line}: ${p.msg}`.replace(/</g, '&lt;')).join('\n')}</pre>`);
    cache = { key, html, ms: Math.round(performance.now() - t0), errs: errs.length }; return cache;
  };
  const srv = createServer(async (req, res) => {
    try {
      const host = (req.headers.host || ''); const okHost = [`127.0.0.1:${srv.address().port}`, `localhost:${srv.address().port}`].includes(host);
      if (!okHost) { res.writeHead(403).end('bad host'); return; }
      const url = new URL(req.url, 'http://x');
      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) { const p = await page(); res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(p.html); return; }
      if (req.method === 'GET' && url.pathname === '/__events') { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' }); res.write(': ok\n\n'); clients.add(res); req.on('close', () => clients.delete(res)); return; }
      if (req.method === 'POST' && url.pathname === '/__note') {
        if (req.headers['x-nori-token'] !== token) { res.writeHead(403).end('bad token'); return; }
        if (!/^application\/json/.test(req.headers['content-type'] || '')) { res.writeHead(415).end('json only'); return; }
        let size = 0; const chunks = [];
        for await (const c of req) { size += c.length; if (size > MAX_BODY) { res.writeHead(413).end('note too large'); req.destroy(); return; } chunks.push(c); }
        let body; try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { res.writeHead(400).end('bad json'); return; }
        try { const line = appendNote(notesFile, body); console.log('note: ' + line); res.writeHead(200, { 'content-type': 'text/plain' }).end('ok'); }
        catch (e) { res.writeHead(e.status || 400).end(e.message); }
        return;
      }
      res.writeHead(404).end('not found');
    } catch (e) { res.writeHead(500).end(String(e.message)); }
  });
  await new Promise((ok, no) => { srv.once('error', no); srv.listen(port, '127.0.0.1', ok); });
  let t; const w = watch(file, () => { clearTimeout(t); t = setTimeout(() => { cache = null; for (const c of clients) c.write('data: reload\n\n'); }, 60); });
  const p0 = await page();
  const stop = () => { w.close(); srv.close(); for (const c of clients) c.end(); };
  return { url: `http://127.0.0.1:${srv.address().port}/`, notesFile, stop, first: p0 };
}
