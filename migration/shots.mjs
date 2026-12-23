// Zero-dependency CDP screenshot harness: real 1440x900 PNGs from headless Chrome.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import net from 'node:net';

// Node 26 on this machine throws `setTypeOfService EINVAL` from inside undici's
// socket setup, on the event loop where no try/catch can reach it, and the run
// dies mid-screenshot. The call only sets an IP quality-of-service hint; nothing
// about the request or the PNG depends on it. Silenced so the harness survives.
if (net.Socket.prototype.setTypeOfService) net.Socket.prototype.setTypeOfService = function () {};

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = Number(process.env.CDP_PORT || 9333);
// One profile per port, so parallel runs do not delete each other's.
const PROFILE = `/tmp/claude-501/s/680280633877/scratchpad/chrome-profile-${PORT}`;
const OUT = process.env.OUT || '/tmp/claude-501/s/680280633877/scratchpad/shots';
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

// The list lives in shots.json. It was once passed inline through SHOTS and
// lost, after which this harness took zero screenshots and exited 0 - so an
// empty list is now a failure, not a quiet success (D19).
const LIST = process.env.SHOTS
  ? JSON.parse(process.env.SHOTS)
  : JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8')).shots;
// PART=0/3 takes every third screen from the first: run 0/3, 1/3 and 2/3 side
// by side, each with its own CDP_PORT.
const [PART, PARTS] = (process.env.PART || '0/1').split('/').map(Number);
const SHOTS = LIST.filter((_, i) => i % PARTS === PART);
if (!SHOTS.length) {
  console.error('shots.mjs: the screen list is empty - nothing would be captured.');
  chrome.kill();
  process.exit(1);
}
let taken = 0, missed = [];
await goHome();
for (const s of SHOTS) {
  if (s.reload !== false) { await goHome(); }
  for (const step of (s.steps || [])) {
    const expr = step.sel
      ? `window.__clickSel(${JSON.stringify(step.sel)}, ${step.nth || 0})`
      : step.startsWith
      ? `window.__clickPrefix(${JSON.stringify(step.startsWith)}, ${step.nth || 0})`
      : `window.__click(${JSON.stringify(step.click)}, ${step.scope ? JSON.stringify(step.scope) : 'null'}, ${step.nth || 0})`;
    const r = await evaluate(expr);
    console.log('  ', r);
    await sleep(step.wait || 700);
  }
  await sleep(s.settle || 600);
  const probe = await evaluate(`(() => {
    const h = document.querySelector('main h1, h1')
      || [...document.querySelectorAll('[class*="text-[24px]"]')][0]
      || [...document.querySelectorAll('[class*="text-[16px]"]')][0];
    const dlg = document.querySelector('[role="dialog"]');
    const open = [...document.querySelectorAll('[role="menu"],[role="listbox"],[data-state="open"]')].length;
    return JSON.stringify({ h1: h ? h.innerText.trim().slice(0,40) : null,
      dialog: dlg ? dlg.innerText.trim().split('\\n')[0].slice(0,40) : null, openLayers: open });
  })()`);
  console.log('   probe', probe);
  // A shot that landed on the wrong screen is worse than no shot: it looks like
  // evidence. If the entry says what it expects, check it before saving.
  if (s.expect) {
    const got = JSON.parse(probe);
    for (const [k, want] of Object.entries(s.expect)) {
      if (!String(got[k] || '').includes(want)) {
        missed.push(`${s.name}: expected ${k} to contain "${want}", got "${got[k]}"`);
      }
    }
  }
  await shot(s.name);
  taken++;
}

console.log(`\nSHOTS_TAKEN ${taken} of ${SHOTS.length}  ->  ${OUT}`);
if (missed.length) {
  console.error('LANDED WRONG:');
  for (const m of missed) console.error('  ' + m);
}

const errors = await evaluate('JSON.stringify(window.__errors || [])');
console.log('CONSOLE_ERRORS', errors);
ws.close(); chrome.kill();
process.exit(missed.length ? 2 : 0);

