// Stage 15, The long climb, on screen: build and research times, the quick repair, survey times on the Star Map. Rules: civ-climb-test.js.   Shots: cl-*.png
process.env.PORT = '8826';
process.env.AEROCHAT_TEST_SIGNUP = '1';
process.env.AEROCHAT_LIGHT_STAGE = '15';
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..');
const DATA = path.join(OUT, 'uidata-climb');
fs.rmSync(DATA, { recursive: true, force: true });
const civ = require('C:/Users/Fekre/aero-chat/civ.js');
let purse = null; const init = civ.init; civ.init = o => { purse = o; return init(o); }; // the server's own Bubbles purse, to fill it
const chat = require('C:/Users/Fekre/aero-chat/server.js');
const wait = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const BASE = 'http://127.0.0.1:8826', H = 3600000;

process.on('unhandledRejection', e => { console.log('CRASH ' + e.stack); app.exit(1); });
app.whenReady().then(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const w = new BrowserWindow({ width: 1280, height: 800, useContentSize: true, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  w.webContents.setFrameRate(30);
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(`${e.message} (line ${e.lineNumber})`); });
  const js = code => w.webContents.executeJavaScript(`(async () => { try { ${code} } catch (e) { return 'STEPERR: ' + e.message; } })()`).then(r => { if (typeof r === 'string' && r.startsWith('STEPERR')) { console.log(r); errors.push(r); } return r; });
  const shot = async n => { await wait(700); fs.writeFileSync(path.join(OUT, `cl-${n}.png`), (await w.webContents.capturePage()).toPNG()); };
  const text = sel => js(`const n = document.querySelector(${JSON.stringify(sel)}); return n ? n.textContent : '';`);
  const has = sel => js(`return !!document.querySelector(${JSON.stringify(sel)});`);
  // a real click in the middle of the control. Returns '' or why a player could not click it.
  const click = async (sel, re = '', settle = 900) => {
    const find = () => js(`const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => new RegExp(${JSON.stringify(re)}).test(x.textContent)); if (!b) return 'not there';
      if (b.disabled) return 'disabled'; b.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 150)); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const on = document.elementFromPoint(x, y); if (!on || !(b === on || b.contains(on))) return 'covered by ' + (on ? on.className || on.tagName : 'nothing: off screen'); return { x: Math.round(x), y: Math.round(y) };`);
    let at = await find(); for (let i = 0; i < 8 && typeof at === 'string'; i++) { await wait(250); at = await find(); } // the screen may be redrawing: 2 s, then it counts
    if (typeof at === 'string') return at;
    for (const type of ['mouseMove', 'mouseDown', 'mouseUp']) w.webContents.sendInputEvent({ type, ...at, button: 'left', clickCount: 1 });
    await wait(settle); return '';
  };
  const clicks = async (msg, sel, re, settle) => { const r = await click(sel, re, settle); check(!r, 'click ' + msg + (r && ': ' + r)); return !r; };
  // things that must never touch each other, or leave the window
  const overlaps = () => js(`const R = [], add = (n, sel) => document.querySelectorAll(sel).forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.width && r.height && getComputedStyle(e).visibility !== 'hidden') R.push([n + (i || ''), r]); });
    add('nav', '#galaxy .gx-bar'); add('resources', '#galaxy .cv-res > *'); add('panel', '#galaxy .cv-side, #galaxy .ph-side, #galaxy .cv-hub, #galaxy .cv-hangar, #galaxy .cv-rpanel, #galaxy .cv-reopen'); add('pill', '.cv-scene .ph-alert.top'); add('tv', '.cv-tv'); add('bar', '.cv-pbar'); add('building', '.cv-scene .cv-bld .bub'); add('sign', '.cv-walk-say.on'); add('title', '.cv-scene .title');
    const kind = n => n.replace(/\\d+$/, ''), bad = [];
    for (let i = 0; i < R.length; i++) { const [n, r] = R[i]; if (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2) bad.push(n + ' leaves the window');
      for (let j = i + 1; j < R.length; j++) { const [m, q] = R[j]; if (kind(n) === kind(m) && kind(n) !== 'building') continue; if (kind(n) === 'building' && kind(m) === 'sign') continue; const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ox > 2 && oy > 2) bad.push(n + ' over ' + m + ' ' + Math.round(ox) + 'x' + Math.round(oy)); } }
    return bad;`);
  const clean = async msg => { await wait(500); const o = await overlaps(); check(Array.isArray(o) && !o.length, 'nothing overlaps: ' + msg + (o && o.length ? ' ' + JSON.stringify(o) : '')); };
  const size = async (W, Hh) => { w.setContentSize(W, Hh); await wait(700); };
  const colonyTab = async t => { await click('.cv-nav .btn', 'Colony'); if (t) await click('.cv-side .tabs .tab', t); };

  await w.loadURL(`${BASE}/?quiet`);
  await wait(500);
  await js(`modeBtn.click(); nameIn.value='Nova'; pwIn.value='bubbles1'; pw2In.value='bubbles1'; signonBtn.click();`);
  await wait(1500);
  await js(`document.querySelectorAll('.float .xbtn').forEach(b => b.click()); localStorage.removeItem('cvSideHidden'); Date.prototype.getHours = () => 12;`);
  civ.api('nova', 'Nova', { type: 'civ.found', ptype: 'lush', name: 'Bubbleton' });
  const W = civ._world(), pn = W.players.nova, home = W.planets[pn.home]; W.nextEventAt = Date.now() + 99 * H;
  home.colony.buildings = [['dome', 4], ['solar', 4], ['spaceport', 2], ['lab', 2], ['farm', 1]].map(([kind, level], i) => ({ id: 'b' + (i + 1), kind, level, done: null, started: Date.now(), dep: null, ...(kind === 'solar' ? { top: 5 } : {}) }));
  Object.assign(home.colony, { t: Date.now(), pop: 40, lastInv: Date.now() }); Object.assign(pn.res, { food: 3000, metal: 5000, minerals: 5000, energy: 5000, science: 900, money: 900 }); pn.tech = ['deepspace', 'scanners'];
  pn.ships = [{ id: 's1', cls: 'explorer', name: 'Scout', lvl: 1, hp: 100, hpT: Date.now(), at: home.id, owner: 'nova', mission: null }];
  await js(`coloniesBtn.click();`); await wait(1500);
  await colonyTab('Build');
  const row = id => js(`const n = document.querySelector('.cv-row[data-b="${id}"] .btn.green'); return n ? n.textContent + '|' + n.title : 'none';`);
  let a = await row('b1'); check(/Level 5 · \d+h/.test(a), 'a level 5 dome shows hours: ' + a);
  a = await row('b2'); check(/Level 5 · \d+m/.test(a) && /Raiders/.test(a), 'the broken generator shows minutes and why: ' + a);
  await js(`document.querySelector('.cv-row[data-b="b1"]').scrollIntoView({ block: 'center' });`); await clean('Build tab'); await shot('1-build');
  await click('.cv-nav .btn', 'Research', 1300);
  await js(`[...document.querySelectorAll('.cv-tech')].find(x => /Rare Planet Detection/.test(x.textContent)).click();`); await wait(800);
  a = await text('.cv-tcard'); check(/takes (36h|1d 12h)/.test(a), 'a tier 5 research shows a day and a half: ' + a.slice(-80)); await shot('2-research');
  await js(`document.querySelector('.cv-tcard .xbtn').click();`);
  await click('.cv-nav .btn', 'Map', 1500);
  await js(`const p = [...document.querySelectorAll('.cv-pl')].filter(x => /^Unexplored/.test(x.dataset.tip || x.title || '')); p[p.length - 1].click(); return p.length;`); await wait(900);
  a = await js(`const n = document.querySelector('.cv-survey'); return n ? n.parentElement.textContent : 'none';`); check(/Scout · /.test(a) && /explore 2 at once/.test(a), 'the Star Map tells how long a survey takes: ' + a.slice(0, 160)); await shot('3-map');
  // the time on the button is the time the server uses
  const shown = /Scout · ([\dhdm ]+?)(?=Far|[^\dhdm ])/.exec(a); await js(`[...document.querySelectorAll('button')].find(b => /Explore!/.test(b.textContent)).click();`); await wait(1200);
  const m = pn.ships[0].mission, mins = m ? Math.round((m.arrive - m.depart) / 60000) : -1, part = k => +((new RegExp('(\\d+)' + k).exec((shown || [])[1] || '') || [])[1] || 0), said = part('d') * 1440 + part('h') * 60 + part('m');
  check(m && Math.abs(said - mins) <= (mins > 1440 ? 60 : 1), `said ${shown && shown[1]}, the ship takes ${mins} minutes`);
  check(errors.length === 0, 'no console errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  app.exit(fails ? 1 : 0);
});
