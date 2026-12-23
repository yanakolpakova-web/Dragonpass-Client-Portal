// Zero-dependency CDP screenshot harness: real 1440x900 PNGs from headless Chrome.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const PROFILE = '/tmp/claude-501/s/680280633877/scratchpad/chrome-profile';
const OUT = process.env.OUT || 'migration/cards-map';
const URL_BASE = process.env.APP || 'http://localhost:5174/Dragonpass-Client-Portal/';

mkdirSync(OUT, { recursive: true });
rmSync(PROFILE, { recursive: true, force: true });

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`,
  '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1440,900',
  'about:blank',
], { stdio: 'ignore' });

async function version() {
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); if (r.ok) return r.json(); } catch {}
    await sleep(250);
  }
  throw new Error('Chrome did not start');
}

class Conn {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = [];
    ws.onmessage = e => { const m = JSON.parse(e.data);
      if (m.id && this.pending.has(m.id)) { const { res, rej } = this.pending.get(m.id); this.pending.delete(m.id);
        m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); }
      else this.handlers.forEach(h => h(m)); }; }
  send(method, params = {}, sessionId) {
    const id = ++this.id;
    return new Promise((res, rej) => { this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); });
  }
  on(h) { this.handlers.push(h); }
}

const v = await version();
const ws = new WebSocket(v.webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
const c = new Conn(ws);

const { targetId } = await c.send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await c.send('Target.attachToTarget', { targetId, flatten: true });
const S = sessionId;

await c.send('Page.enable', {}, S);
await c.send('Runtime.enable', {}, S);
await c.send('Emulation.setDeviceMetricsOverride',
  { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false }, S);

async function evaluate(expression) {
  const r = await c.send('Runtime.evaluate',
    { expression, awaitPromise: true, returnByValue: true }, S);
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' :: ' + expression);
  return r.result.value;
}

const HELPERS = `
// A modal or menu fades in. A shot taken while that fade is still running
// differs from one taken after it, across every pixel the overlay covers -
// which reads as a visual change when it is only timing, and moves from screen
// to screen between runs. Animations are off for the whole harness, so a
// difference in a shot is a difference in the design.
(() => {
  const st = document.createElement('style');
  st.textContent = '*, *::before, *::after { animation-duration: 0s !important;'
    + ' animation-delay: 0s !important; transition-duration: 0s !important;'
    + ' transition-delay: 0s !important; }';
  document.head.appendChild(st);
})();

window.__cands = (label, scope) => {
  const root = scope ? document.querySelector(scope) : document;
  if (!root) return [];
  const all = [...root.querySelectorAll('button, a, [role="tab"], [role="menuitem"], [role="option"], label, li, div, span')];
  const SEL = 'button, a, [role="tab"], [role="menuitem"], [role="option"]';
  const out = [];
  for (const el of all) {
    if ((el.innerText || '').trim() !== label) continue;
    const hit = el.matches(SEL) ? el : el.closest(SEL);
    if (!hit) continue;                                  // nothing clickable -> not a control
    if (hit.closest('.recharts-wrapper')) continue;      // chart legends are not navigation
    const r = hit.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (!out.includes(hit)) out.push(hit);
  }
  return out;
};
window.__click = (label, scope, nth) => {
  const c = window.__cands(label, scope);
  if (!c.length) return 'MISS: ' + label + (scope ? ' in ' + scope : '');
  const el = c[nth || 0];
  if (!el) return 'MISS(nth): ' + label;
  el.scrollIntoView({ block: 'center' });
  el.click();
  return 'OK: ' + label + (c.length > 1 ? ' [' + c.length + ' matches, used ' + (nth || 0) + ']' : '');
};
window.__clickPrefix = (label, nth) => {
  // A control whose visible text carries more than its name, such as an Export
  // button with a PRO badge under it, cannot be matched exactly. Match on the
  // first line instead.
  const SEL = 'button, a, [role="tab"], [role="menuitem"], [role="option"]';
  const out = [...document.querySelectorAll(SEL)].filter(el => {
    const first = (el.innerText || '').trim().split('\\n')[0].trim();
    if (first !== label) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const el = out[nth || 0];
  if (!el) return 'MISS(prefix): ' + label;
  el.scrollIntoView({ block: 'center' });
  el.click();
  return 'OK(prefix): ' + label;
};
window.__clickSel = (sel, nth) => {
  const els = [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width > 0);
  const el = els[nth || 0];
  if (!el) return 'MISS(sel): ' + sel;
  el.scrollIntoView({ block: 'center' });
  el.click();
  return 'OK(sel): ' + sel;
};
window.__errors = window.__errors || [];
if (!window.__errHooked) { window.__errHooked = true;
  const ce = console.error.bind(console);
  console.error = (...a) => { window.__errors.push(a.map(String).join(' ')); ce(...a); };
  window.addEventListener('error', e => window.__errors.push('onerror: ' + e.message));
}
true;`;

async function shot(name) {
  const { data } = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, S);
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
  console.log('shot', name);
}

async function goHome() {
  // Each shot starts from the same state: the rail expanded, nothing dismissed.
  await c.send('Page.navigate', { url: URL_BASE }, S);
  await sleep(600);
  try { await evaluate('localStorage.clear(); sessionStorage.clear(); true'); } catch {}
  await c.send('Page.navigate', { url: URL_BASE }, S);
  await sleep(2500);
  await evaluate(HELPERS);
}


// Every card still drawn by hand: bg-white + rounded-xl + the static border,
// and not one of Ant's. The dropdown panels share the first three, so a
// shadow rules them out. D83 inventory.
const FIND = `(() => {
  const out = [];
  // 1) усе, що вже є компонентом Card
  for (const el of document.querySelectorAll('.ant-card')) {
    const r = el.getBoundingClientRect();
    if (r.width < 60 || r.height < 30 || r.bottom < 0 || r.top > window.innerHeight) continue;
    out.push({ kind: el.getAttribute('role') === 'button' ? 'card-click' : 'card',
               x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
               text: (el.innerText || '').trim().split('\\n')[0].slice(0, 44) });
  }
  // 2) усе, що лишилось рукописним
  for (const el of document.querySelectorAll('div, button')) {
    const c = typeof el.className === 'string' ? el.className : '';
    if (!c.includes('bg-white') || !c.includes('rounded-xl')) continue;
    if (!c.includes('border-[#e2e8f0]')) continue;
    if (c.includes('shadow-lg') || c.includes('shadow-xl')) continue;
    if (el.closest('.ant-card')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 60 || r.height < 30 || r.bottom < 0 || r.top > window.innerHeight) continue;
    out.push({ kind: 'handrolled', x: Math.round(r.x), y: Math.round(r.y),
               w: Math.round(r.width), h: Math.round(r.height),
               text: (el.innerText || '').trim().split('\\n')[0].slice(0, 44) });
  }
  return JSON.stringify(out);
})()`;

const SCREENS = [
  { name: 'analytics',          steps: [] },
  { name: 'orders',             steps: [{ click: 'Orders' }] },
  { name: 'benefits-usage',     steps: [{ click: 'Benefits' }, { click: 'Benefits Usage' }] },
  { name: 'entitlement-detail', steps: [{ click: 'Benefits' }, { click: 'Benefits Usage' },
                                        { sel: "main .ant-card[role='button']", nth: 1 }], settle: 1600 },
  { name: 'settings-general',   steps: [{ click: 'Settings' }, { click: 'General Settings' }] },
  { name: 'settings-plan',      steps: [{ click: 'Settings' }, { click: 'Plan' }] },
  { name: 'settings-team',      steps: [{ click: 'Settings' }, { click: 'Team Management' }] },
  { name: 'settings-roles',     steps: [{ click: 'Settings' }, { click: 'Role Management' }] },
  { name: 'settings-channels',  steps: [{ click: 'Settings' }, { click: 'Channels' }] },
  { name: 'settings-modules',   steps: [{ click: 'Settings' }, { click: 'Product Modules' }] },
  { name: 'settings-developers',steps: [{ click: 'Settings' }, { click: 'Developers' }] },
  { name: 'settings-exports',   steps: [{ click: 'Settings' }, { click: 'Export Management' }] },
  { name: 'test-mode',          steps: [{ click: 'Test' }], settle: 1200 },
];

const found = {};
for (const s of SCREENS) {
  await goHome();
  for (const step of (s.steps || [])) {
    const expr = step.sel
      ? `window.__clickSel(${JSON.stringify(step.sel)}, ${step.nth || 0})`
      : `window.__click(${JSON.stringify(step.click)}, null, ${step.nth || 0})`;
    console.log('  ', await evaluate(expr));
    await sleep(step.wait || 800);
  }
  await sleep(s.settle || 700);
  const cards = JSON.parse(await evaluate(FIND));
  found[s.name] = cards;
  console.log(s.name, '->', cards.length, 'cards');
  await shot(s.name);
}
writeFileSync(`${OUT}/cards.json`, JSON.stringify(found, null, 2));
console.log('\nWROTE', `${OUT}/cards.json`);
ws.close(); chrome.kill();
process.exit(0);
