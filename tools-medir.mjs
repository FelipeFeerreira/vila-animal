// Mede a página do projeto vet-vila-animal: overflow, alvos < 44x44 e imagem quebrada.
// Uso: node tools-medir.mjs "file://$PWD/"
import { spawn } from 'node:child_process';

const base = process.argv[2] || `file://${process.cwd()}/`;
const port = 9455;
const proc = spawn('/usr/bin/google-chrome', ['--headless=new', `--remote-debugging-port=${port}`,
  '--user-data-dir=/tmp/opencode/vet-prof-' + Date.now(), '--no-first-run', '--hide-scrollbars',
  '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ver;
for (let i = 0; i < 100 && !ver; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); } catch { await sleep(150); } }
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r));
let id = 0; const P = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (P.has(m.id)) { P.get(m.id)(m); P.delete(m.id); } });
const send = (method, params = {}, sessionId) => new Promise(r => { P.set(++id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId: s } } = await send('Target.attachToTarget', { targetId, flatten: true });

const EV = `(() => {
  const vw = document.documentElement.clientWidth;
  const links = [...document.querySelectorAll('a')].map(a => {
    const r = a.getBoundingClientRect();
    return { t: a.textContent.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) };
  }).filter(x => x.w > 0 || x.h > 0);
  const fora = [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.right > vw + 0.5 || r.left < -0.5);
  }).map(e => e.tagName + '.' + (e.className || '')).slice(0, 4);
  return {
    vw,
    over: document.documentElement.scrollWidth - vw,
    fora,
    below44: links.filter(x => x.h < 43.9 || x.w < 43.9),
    imgsBroken: [...document.images].filter(i => !i.naturalWidth).length,
    height: document.documentElement.scrollHeight
  };
})()`;

for (const page of ['index.html', 'painel.html']) {
  for (const w of [320, 390, 768, 1280, 1440]) {
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 700 }, s);
    await send('Page.navigate', { url: base + page }, s);
    await sleep(900);
    const r = await send('Runtime.evaluate', { expression: EV, returnByValue: true }, s);
    console.log(page, w, JSON.stringify(r.result.result.value));
  }
}
ws.close(); proc.kill('SIGKILL'); process.exit(0);
