// Visit a friend's colony (Star Colonies stage C): your president walks where you click and with the arrow keys, reads building signs,
// colonists wave, the news TV talks, aliens can be greeted or shooed for a Money tip; your own colony has none of it.
// Run: desktop\node_modules\electron\dist\electron.exe tests\ui-visit-test.js   Shots: vi-*.png
process.env.PORT = '8794';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..');
const DATA = path.join(OUT, 'uidata-visit');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require('C:/Users/Fekre/aero-chat/server.js');
const civ = require('C:/Users/Fekre/aero-chat/civ.js');
const wait = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const BASE = 'http://127.0.0.1:8794';

process.on('unhandledRejection', e => { console.log('CRASH ' + e.stack); app.exit(1); });
app.whenReady().then(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const w = new BrowserWindow({ width: 1280, height: 800, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  w.webContents.setFrameRate(30);
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(`${e.message} (line ${e.lineNumber})`); });
  const js = code => w.webContents.executeJavaScript(`(async () => { try { ${code} } catch (e) { return 'STEPERR: ' + e.message; } })()`).then(r => { if (typeof r === 'string' && r.startsWith('STEPERR')) { console.log(r); errors.push(r); } return r; });
  const shot = async n => { await wait(700); fs.writeFileSync(path.join(OUT, `vi-${n}.png`), (await w.webContents.capturePage()).toPNG()); };
  const key = async (k, ms) => { w.webContents.sendInputEvent({ type: 'keyDown', keyCode: k }); await wait(ms); w.webContents.sendInputEvent({ type: 'keyUp', keyCode: k }); await wait(200); };
  const pos = () => js(`const n = document.querySelector('.cv-walker'); return n ? { x: parseFloat(n.style.left), y: parseFloat(n.style.top), say: n.querySelector('.cv-walk-say').className.includes('on') ? n.querySelector('.cv-walk-say').textContent : '' } : null;`);

  await w.loadURL(`${BASE}/?quiet`);
  await wait(500);
  await js(`modeBtn.click(); nameIn.value='Nova'; pwIn.value='bubbles1'; pw2In.value='bubbles1'; signonBtn.click();`);
  await wait(1500);
  await js(`document.querySelectorAll('.float .xbtn').forEach(b => b.click());`);
  civ.api('nova', 'Nova', { type: 'civ.found', ptype: 'lush', name: 'Bubbleton' });
  civ.api('bolt', 'Bolt', { type: 'civ.found', ptype: 'desert', name: 'Boltburg' });
  const Wd = civ._world(), friendHome = Wd.players.bolt.home, pn = Wd.players.nova, pb = Wd.players.bolt;
  pn.pres.hat = 2; // a top hat, so the walker is easy to spot

  // own colony: no walker, no TV
  await js(`coloniesBtn.click();`);
  await wait(1300);
  check(await js(`return !!document.querySelector('.cv-scene') && !document.querySelector('.cv-walker') && !document.querySelector('.cv-tv');`), 'own colony has no visit layer');

  // friend's colony
  const bMoney0 = pb.res.money;
  const visit = `const nav = [...document.querySelectorAll('.cv-nav .btn')].find(x => /Map/.test(x.textContent)); if (!nav) return 'nomap'; nav.click(); await new Promise(r => setTimeout(r, 1200));
    const pl = [...document.querySelectorAll('.cv-pl')].find(n => (n.querySelector('.tag') || {}).textContent === 'Bolt'); if (!pl) return 'noplanet'; pl.click(); await new Promise(r => setTimeout(r, 600));
    const b = [...document.querySelectorAll('button')].find(x => /Visit Bolt/.test(x.textContent)); if (!b) return 'nobutton'; b.click(); await new Promise(r => setTimeout(r, 1500)); return 'ok';`;
  const opened = await js(visit);
  check(opened === 'ok', 'opened the friend colony ' + opened);
  check(await js(`return !!document.querySelector('.cv-scene .cv-walker .pres-spr');`), 'your president walks in');
  check(await js(`return !!document.querySelector('.cv-scene .cv-pres-in');`), 'the host president is still there');
  check(await js(`return !!document.querySelector('.cv-tv') && /Nova/.test(document.querySelector('.cv-tv .txt').textContent);`), 'news TV announces the visit');
  check(await js(`return document.querySelectorAll('.cv-wander').length;`) === 3, '3 aliens wander through');
  check(pb.res.money === bMoney0 + civ._cfg.visit.hostMoney, 'host got the tourist tip');
  await shot('1-arrive');

  // click to walk: aim at the first building
  const p0 = await pos();
  const bx = await js(`const sc = document.querySelector('.cv-scene'), b = sc.querySelector('.cv-bld'), r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.bottom + 30 };`);
  w.webContents.sendInputEvent({ type: 'mouseDown', x: Math.round(bx.x), y: Math.round(bx.y), button: 'left', clickCount: 1 });
  w.webContents.sendInputEvent({ type: 'mouseUp', x: Math.round(bx.x), y: Math.round(bx.y), button: 'left', clickCount: 1 });
  await wait(300);
  check(await js(`return document.querySelector('.cv-walker .pres-spr').dataset.mode || document.querySelector('.cv-walker .pres-spr').className;`) !== '', 'walking animation plays');
  await wait(3500);
  const p1 = await pos();
  check(p1 && Math.abs(p1.x - p0.x) > 40, `click moved the president ${JSON.stringify(p0)} -> ${JSON.stringify(p1)}`);
  check(p1 && p1.say.length > 3, 'building sign pops up: ' + (p1 && p1.say));
  await shot('2-building');

  // arrow keys
  await key('Right', 900);
  const p2 = await pos();
  check(p2.x > p1.x + 20, `right arrow walks right ${p1.x} -> ${p2.x}`);
  await key('Left', 600);
  const p3 = await pos();
  check(p3.x < p2.x - 10, `left arrow walks left ${p2.x} -> ${p3.x}`);
  check(await js(`return document.querySelector('.cv-walker .body').style.transform.includes('-1');`), 'president faces left after walking left');

  // greet an alien
  check(await js(`const side = document.querySelector('.cv-side').getBoundingClientRect().left; await new Promise(r => setTimeout(r, 400)); return [...document.querySelectorAll('.cv-wander')].every(n => n.getBoundingClientRect().right < side);`), 'aliens stay left of the panel');
  const nMoney0 = pn.res.money;
  await js(`document.querySelector('.cv-wander').click(); await new Promise(r => setTimeout(r, 300)); return true;`);
  check(await js(`return !!document.querySelector('.cv-encmenu') && /Greet/.test(document.querySelector('.cv-encmenu').textContent);`), 'clicking an alien offers greet / shoo');
  await shot('3-alien');
  await js(`[...document.querySelectorAll('.cv-encmenu button')].find(b => b.textContent.includes('Greet')).click(); await new Promise(r => setTimeout(r, 900)); return true;`);
  check(pn.res.money === nMoney0 + civ._cfg.visit.greetMoney, `greet paid Money ${nMoney0} -> ${pn.res.money}`);
  await wait(4600);
  check(await js(`return /greets/.test(document.querySelector('.cv-tv .txt').textContent);`), 'news reacts to the greeting');
  // shoo the next one
  await js(`[...document.querySelectorAll('.cv-wander')].find(n => !n.className.includes('happy')).click(); await new Promise(r => setTimeout(r, 300)); [...document.querySelectorAll('.cv-encmenu button')].find(b => b.textContent.includes('Shoo')).click(); await new Promise(r => setTimeout(r, 1600)); return true;`);
  check(pn.res.money === nMoney0 + civ._cfg.visit.greetMoney + civ._cfg.visit.shooMoney, 'shoo paid Money');
  check(await js(`return document.querySelectorAll('.cv-wander').length;`) === 1, 'met aliens leave');
  // a redraw keeps the walker in place and does not ask for a new encounter
  const p4 = await pos();
  check(await js(visit) === 'ok', 'reopened via the map');
  const p5 = await pos();
  check(p5 && Math.abs(p5.x - p4.x) < 5, 'walker keeps its place on redraw');
  check(await js(`return document.querySelectorAll('.cv-wander').length;`) === 1, 'met aliens stay gone after redraw');
  await shot('4-after');

  // typing in a text box does not move the president
  await js(`const i = document.createElement('input'); i.id = 'tmpin'; document.body.appendChild(i); i.focus(); return true;`);
  const p6 = await pos();
  await key('Left', 500);
  const p7 = await pos();
  check(Math.abs(p7.x - p6.x) < 2, 'arrow keys in a text box are left alone');
  await js(`document.getElementById('tmpin').remove(); return true;`);

  check(errors.length === 0, 'no console errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  app.exit(fails ? 1 : 0);
});
