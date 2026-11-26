// Pengendali Chrome headless lewat DevTools Protocol (tanpa dependensi; Node 22+).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function openChrome({ width = 1280, height = 860, port = 9333 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'panduan-'));
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  // Profil sekali pakai (±200 MB): hapus begitu Chrome berhenti agar tidak menumpuk di folder temp.
  const removeProfile = () => rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  proc.once('exit', removeProfile);
  // Skrip gagal di tengah jalan: jangan tinggalkan Chrome yang memegang port, atau profilnya.
  process.on('exit', () => {
    if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL');
    removeProfile();
  });
  let target;
  for (let i = 0; i < 50 && !target; i += 1) {
    await sleep(200);
    target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const wait = new Map();
  ws.addEventListener('message', (m) => {
    const d = JSON.parse(m.data);
    if (d.id) wait.get(d.id)?.(d);
  });
  const send = (method, params = {}) =>
    new Promise((r) => {
      id += 1;
      wait.set(id, (d) => r(d.result));
      ws.send(JSON.stringify({ id, method, params }));
    });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    send,
    goto: async (url, ms = 2600) => {
      await send('Page.navigate', { url });
      await sleep(ms);
    },
    run: async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'Gagal menjalankan skrip');
      return r.result.value;
    },
    shot: async (clip) => Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 72, ...(clip && { clip: { ...clip, scale: 1 } }) })).data, 'base64'),
    close: () => proc.kill(),
  };
}
