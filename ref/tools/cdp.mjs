// Headless screenshots for checking pages (dev only).
// node cdp.mjs <url> <width> <height> "name:js;name:js"   env: OUT=dir for jpgs, WAIT=ms, RM=1 reduced motion, SHOW=1 print values
import { spawn } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';
const [url, w, h, stepsArg] = process.argv.slice(2);
const out = (process.env.OUT || '/tmp/claude-1000/-home-kali-Digiteq-regular-chats/5d5eb30c-0330-4b00-9371-deead0eb9d24/scratchpad') + '/';
mkdirSync(out, { recursive: true });
// a port of its own, so runs from parallel sessions never drive each other's browser
const PORT = 20000 + Math.floor(Math.random() * 20000);
const prof = out + 'chr2-' + PORT;
rmSync(prof, { recursive: true, force: true });
const chrome = spawn('chromium', ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-first-run',
  `--user-data-dir=${prof}`, `--remote-debugging-port=${PORT}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore', detached: true });
// the browser runs in its own process group; take the whole group down however the script ends
import { spawnSync } from 'node:child_process';
// Chromium's helpers can leave the process group, so also sweep anything still using this profile
const killAll = () => { try { process.kill(-chrome.pid, 'SIGKILL'); } catch {} spawnSync('pkill', ['-9', '-f', prof]); };
process.on('exit', killAll);
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit(1));
process.on('uncaughtException', e => { console.error(e); process.exit(1); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40 && !ws; i++) {
  try {
    const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(t => t.type === 'page');
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch {}
  if (!ws) await sleep(250);
}
if (ws.readyState !== 1) await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(); const logs = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) logs.push(m.params.type + ': ' + m.params.args.map(a => a.value ?? a.description).join(' '));
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + JSON.stringify(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === 'Network.loadingFailed' && !m.params.canceled) logs.push('NETFAIL: ' + m.params.errorText + ' ' + (m.params.requestId));
  if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) logs.push('HTTP ' + m.params.response.status + ' ' + m.params.response.url);
};
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Runtime.enable'); await send('Network.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
await send('Page.enable');
if (process.env.RM) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.navigate', { url });
await sleep(+(process.env.LOAD || 3500));
for (const step of stepsArg.split(';')) {
  const [name, ...js] = step.split(':');
  const code = js.join(':');
  if (code) {
    const r = await Promise.race([send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }), sleep(+(process.env.STEP_TIMEOUT || 30000)).then(() => ({ result: { result: { value: 'STEP TIMED OUT' } } }))]);
    if (r.result?.exceptionDetails) console.log(name, 'EVAL ERROR', r.result.exceptionDetails.exception?.description);
    else if (process.env.SHOW) console.log(name, JSON.stringify(r.result?.result?.value));
  }
  await sleep(+(process.env.WAIT || 1500));
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
  writeFileSync(`${out}${name}.jpg`, Buffer.from(shot.result.data, 'base64'));
}
console.log(logs.join('\n') || 'no console errors');
process.exit(0);
