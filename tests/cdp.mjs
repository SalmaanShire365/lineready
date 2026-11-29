// Minimal Chrome DevTools Protocol driver. Node built-ins only (Node 22+).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = process.env.CHROME || join(homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');
const PAGE_URL = pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href;

const KEYS = {
  Tab: { code: 'Tab', keyCode: 9 },
  ArrowRight: { code: 'ArrowRight', keyCode: 39 },
  ArrowLeft: { code: 'ArrowLeft', keyCode: 37 },
  Home: { code: 'Home', keyCode: 36 },
  End: { code: 'End', keyCode: 35 },
};

function launch() {
  const dataDir = mkdtempSync(join(tmpdir(), 'lr-chrome-'));
  const proc = spawn(CHROME, ['--headless', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0',
    `--user-data-dir=${dataDir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = new Promise((resolve, reject) => {
    let buf = '';
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) resolve(m[1]);
    });
    proc.on('exit', (c) => reject(new Error(`chrome exited ${c}: ${buf}`)));
  });
  return { proc, dataDir, ws };
}

export async function openPage({ width = 1280, height = 900, js = true, reducedMotion = false } = {}) {
  const { proc, dataDir, ws: wsUrl } = launch();
  const sock = new WebSocket(await wsUrl);
  await new Promise((r, j) => { sock.onopen = r; sock.onerror = j; });

  let id = 0;
  const pending = new Map();
  const listeners = [];
  sock.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) listeners.forEach((l) => l(msg));
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    sock.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);

  await s('Page.enable');
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  if (!js) await s('Emulation.setScriptExecutionDisabled', { value: true });
  if (reducedMotion) await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const loaded = new Promise((r) => listeners.push((m) => m.sessionId === sessionId && m.method === 'Page.loadEventFired' && r()));
  await s('Page.navigate', { url: PAGE_URL });
  await loaded;

  return {
    async eval(expression) {
      const r = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async key(key) {
      const k = KEYS[key];
      if (!k) throw new Error(`unsupported key ${key}`);
      const base = { key, code: k.code, windowsVirtualKeyCode: k.keyCode, nativeVirtualKeyCode: k.keyCode };
      await s('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base });
      await s('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    },
    async close() {
      sock.close();
      proc.kill('SIGKILL');
      await new Promise((r) => proc.once('exit', r));
      // Chrome's helper processes can still be writing the profile after the
      // main process exits; retry, and never fail a test over temp cleanup.
      try { rmSync(dataDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }); } catch {}
    },
  };
}
