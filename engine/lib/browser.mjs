// Minimal Chromium driver over CDP (global WebSocket, no dependencies).
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';

const SHELL = ['chrome-headless-shell', 'headless_shell'];
const NAMES = ['google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser', 'chrome', 'microsoft-edge', 'brave-browser'];
const PATHS = ['/usr/bin', '/usr/local/bin', '/snap/bin', '/opt/google/chrome', '/opt/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS', '/Applications/Chromium.app/Contents/MacOS', 'C:/Program Files/Google/Chrome/Application'];

// Order: NORI_BROWSER, a headless shell (starts ~3x faster), any Chrome/Chromium on PATH, a Playwright cache build.
export function findBrowser() {
  const env = process.env.NORI_BROWSER || process.env.CHROME_PATH;
  if (env) return existsSync(env) ? env : null;
  const dirs = (process.env.PATH || '').split(':').concat(PATHS);
  const look = names => { for (const d of dirs) for (const n of names) { const p = join(d, n); if (existsSync(p)) return p; } return null; };
  const pw = join(homedir(), '.cache', 'ms-playwright');
  const cache = (prefix, rels) => {
    if (!existsSync(pw)) return null;
    for (const d of readdirSync(pw).filter(d => d.startsWith(prefix)).sort().reverse())
      for (const r of rels) { const p = join(pw, d, r); if (existsSync(p)) return p; }
    return null;
  };
  return look(SHELL)
    || cache('chromium_headless_shell-', ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell'])
    || look(NAMES)
    || cache('chromium-', ['chrome-linux/chrome', 'chrome-linux64/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']);
}

export class Browser {
  static async launch({ width = 1600, height = 1000, extraArgs = [] } = {}) {
    const bin = findBrowser();
    if (!bin) throw new Error('no Chromium-family browser found (set NORI_BROWSER=/path/to/chrome)');
    const dir = mkdtempSync(join(tmpdir(), 'nori-chrome-'));
    const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check',
      '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--mute-audio',
      '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-dev-shm-usage',
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--in-process-gpu',
      '--disable-features=Translate,MediaRouter,OptimizationHints,site-per-process', '--allow-file-access-from-files',
      `--window-size=${width},${height}`, ...extraArgs, 'about:blank'];
    if (process.getuid && process.getuid() === 0) args.push('--no-sandbox');
    const proc = spawn(bin, args, { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
    let stderr = ''; proc.stderr.on('data', d => { stderr += d; if (stderr.length > 4000) stderr = stderr.slice(-4000); });
    const b = new Browser(proc, dir, bin);
    const onExit = () => b.kill();
    process.once('exit', onExit); b._onExit = onExit;
    for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => { b.kill(); process.exit(130); });
    try {
      const file = join(dir, 'DevToolsActivePort');
      let t0 = Date.now(), info;
      while (Date.now() - t0 < 15000) {
        if (proc.exitCode !== null) throw new Error('browser exited at startup: ' + stderr.trim().split('\n').slice(-3).join(' | '));
        if (existsSync(file)) { const l = readFileSync(file, 'utf8').split('\n'); if (l[1]) { info = l; break; } }
        await new Promise(r => setTimeout(r, 25));
      }
      if (!info) throw new Error('browser did not open a debugging port within 15 s');
      await b._connect(`ws://127.0.0.1:${info[0]}${info[1]}`);
    } catch (e) { b.kill(); throw e; }
    return b;
  }
  constructor(proc, dir, bin) { this.proc = proc; this.dir = dir; this.bin = bin; this.id = 0; this.pending = new Map(); this.handlers = new Map(); }
  _connect(url) {
    return new Promise((res, rej) => {
      const ws = this.ws = new WebSocket(url);
      ws.onopen = () => res();
      ws.onerror = e => rej(new Error('CDP socket error'));
      ws.onmessage = ev => {
        const m = JSON.parse(ev.data);
        if (m.id) { const p = this.pending.get(m.id); if (p) { this.pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } }
        else { const hs = this.handlers.get(m.method); if (hs) for (const h of hs) h(m.params, m.sessionId); }
      };
      ws.onclose = () => { for (const p of this.pending.values()) p.rej(new Error('browser closed')); this.pending.clear(); };
    });
  }
  send(method, params = {}, sessionId) {
    return new Promise((res, rej) => {
      const id = ++this.id; this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
  on(method, fn) { (this.handlers.get(method) || this.handlers.set(method, []).get(method)).push(fn); }
  async newPage({ width, height, scale = 1 }) {
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true });
    const page = new Page(this, sessionId, targetId);
    await page.init({ width, height, scale });
    return page;
  }
  kill() {
    try { this.ws?.close(); } catch {}
    if (this.proc && this.proc.exitCode === null) { try { process.kill(-this.proc.pid, 'SIGKILL'); } catch { try { this.proc.kill('SIGKILL'); } catch {} } }
    try { rmSync(this.dir, { recursive: true, force: true }); } catch {}
    if (this._onExit) { process.removeListener('exit', this._onExit); this._onExit = null; }
  }
  async close() {
    try { await Promise.race([this.send('Browser.close'), new Promise(r => setTimeout(r, 1500))]); } catch {}
    this.kill();
  }
}

export class Page {
  constructor(b, sessionId, targetId) { this.b = b; this.s = sessionId; this.targetId = targetId; this.logs = []; }
  send(m, p) { return this.b.send(m, p, this.s); }
  async init({ width, height, scale }) {
    this.b.on('Runtime.consoleAPICalled', (p, s) => { if (s === this.s && (p.type === 'error' || p.type === 'warning')) this.logs.push(p.type + ': ' + p.args.map(a => a.value ?? a.description ?? '').join(' ')); });
    this.b.on('Runtime.exceptionThrown', (p, s) => { if (s === this.s) this.logs.push('exception: ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)); });
    await Promise.all([this.send('Page.enable'), this.send('Runtime.enable')]);
    await this.setViewport(width, height, scale);
  }
  setViewport(width, height, scale = 1) {
    return this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
  }
  async goto(url, { timeout = 30000 } = {}) {
    const loaded = new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error('page load timeout')), timeout);
      this.b.on('Page.loadEventFired', (p, s) => { if (s === this.s) { clearTimeout(t); res(); } });
    });
    await this.send('Page.navigate', { url });
    await loaded;
  }
  async eval(expr, { await: aw = true } = {}) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: aw, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async shot({ clip, format = 'png' } = {}) {
    const r = await this.send('Page.captureScreenshot', { format, clip, captureBeyondViewport: false, fromSurface: true });
    return Buffer.from(r.data, 'base64');
  }
}
