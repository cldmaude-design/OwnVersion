// The Inherited World on screen (demo part A): the World button after landfall, the painted planet with your claim,
// sites and fog, sending an explorer, its arrival, and Bare Bones -> Small Town. No console errors.
// Run: desktop\node_modules\electron\dist\electron.exe tests\ui-world-test.js   Shots: wd-*.png
process.env.PORT = '8785';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..');
const DATA = path.join(OUT, 'uidata-world');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const wait = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const BASE = 'http://127.0.0.1:8785';
const capi = (type, data = {}) => civ.api('nova', 'Nova', { type: 'civ.' + type, ...data });

process.on('unhandledRejection', e => { console.log('CRASH ' + e.stack); app.exit(1); });
app.whenReady().then(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const w = new BrowserWindow({ width: 1280, height: 800, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  w.webContents.setFrameRate(30);
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(`${e.message} (line ${e.lineNumber})`); });
  const js = code => w.webContents.executeJavaScript(`(async () => { try { ${code} } catch (e) { return 'STEPERR: ' + e.message; } })()`).then(r => { if (typeof r === 'string' && r.startsWith('STEPERR')) { console.log(r); errors.push(r); } return r; });
  const shot = async n => { await wait(700); fs.writeFileSync(path.join(OUT, `wd-${n}.png`), (await w.webContents.capturePage()).toPNG()); };
  const navTo = re => `const nav = [...document.querySelectorAll('.cv-nav .btn')].find(x => ${re}.test(x.textContent)); nav.click(); await new Promise(r => setTimeout(r, 1500));`;

  await w.loadURL(`${BASE}/?quiet`);
  await wait(500);
  await js(`modeBtn.click(); nameIn.value='Nova'; pwIn.value='bubbles1'; pw2In.value='bubbles1'; signonBtn.click();`);
  await wait(1500);
  await js(`document.querySelectorAll('.float .xbtn').forEach(b => b.click());`);
  capi('found', { ptype: 'lush', name: 'Bubbleton' });
  const W = civ._world(), pn = W.players.nova;
  pn.made = Date.now() - 10 * 3600000;
  await js(`coloniesBtn.click();`);
  await wait(1300);
  check(await js(`return ![...document.querySelectorAll('.cv-nav .btn')].some(x => /World/.test(x.textContent));`), 'old galaxy: no World button');
  civ._setHarrow(Date.now() - 1000);
  capi('legacyboard', { citizens: capi('legacyoffer').offer.citizens.slice(0, 4).map(c => c.id) });
  capi('legacyland', { planet: pn.legacy.survey[0], name: 'Second Dawn' });
  await js(navTo('/Map/')); // the page learns about the landfall (done server-side here)
  await js(navTo('/Colony/'));
  check(await js(`return [...document.querySelectorAll('.cv-nav .btn')].some(x => /World/.test(x.textContent));`), 'after landfall: a World button');
  await js(navTo('/World/'));
  await wait(4000);
  check(await js(`return !!document.querySelector('.cv-world canvas') && !document.querySelector('.cv-wbusy');`), 'the planet is painted');
  check(await js(`const c = document.querySelector('.cv-world canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] + d[i+1] + d[i+2] > 30) n++; return n > 100;`), 'the canvas has the map in it');
  check(await js(`return /Second Dawn · Bare Bones/.test(document.querySelector('.cv-wmap svg').textContent) && /Bare Bones/.test(document.querySelector('.cv-wside .tier').textContent);`), 'home is labelled Bare Bones');
  check(await js(`return document.querySelectorAll('.cv-wside .chk').length === 6 && /To become a Small Town/.test(document.querySelector('.cv-wside').textContent);`), 'the Small Town checklist shows');
  check(await js(`return /Small City \\(later\\)/.test(document.querySelector('.cv-wside .ladder').textContent) && document.querySelectorAll('.cv-wside .ladder span').length === 5;`), 'the full ladder shows, later steps marked later');
  const nSites = await js(`return document.querySelectorAll('.cv-wmap .site').length;`);
  check(nSites >= 2, 'sites near home are on the map: ' + nSites);
  await shot('1-world');

  // pick the nearest site and send an explorer
  const near = capi('world').world.sites.slice().sort((a, b) => a.dist - b.dist)[0];
  await js(`document.querySelector('.cv-wmap .site[data-site="${near.i}"]').dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise(r => setTimeout(r, 300));`);
  check(await js(`return /Send an explorer/.test(document.querySelector('.cv-wside .wcard').textContent);`), 'clicking a site opens its card');
  await js(`[...document.querySelectorAll('.cv-wside .wcard button')].find(b => /Send an explorer/.test(b.textContent)).click(); await new Promise(r => setTimeout(r, 1200));`);
  check(pn.world.explorers.length === 1, 'the explorer is sent');
  check(await js(`return !!document.querySelector('.cv-wmap .wexp') && /1 of 1/.test(document.querySelector('.cv-wside').textContent);`), 'the explorer is on the map, 1 of 1 out');
  await shot('2-explorer');
  pn.world.explorers[0].at = Date.now() + 2500; // speed the trip up, and let the page hear the new time
  await js(navTo('/World/'));
  check(await js(`return !!document.querySelector('.cv-wmap .wexp');`), 'still on the way');
  await wait(4000);
  check(pn.world.explored.includes(near.i), 'it arrives');
  check(await js(`return !document.querySelector('.cv-wmap .wexp') && /0 of 1/.test(document.querySelector('.cv-wside').textContent);`), 'the screen updates by itself when it arrives');
  check(await js(`return /Sites held\\s*1/.test(document.querySelector('.cv-wside').textContent);`) === near.holdable, 'the held site counts in your claim');

  // grow into a Small Town
  const col = W.planets[pn.home].colony; let n = 100;
  for (const k of ['dome', 'farm', 'solar', 'storage', 'dome']) col.buildings.push({ id: 'b' + (++n), kind: k, level: 1, done: null, started: Date.now(), dep: null });
  col.pop = 10; if (!pn.world.claimed.length) pn.world.claimed.push(near.i);
  await js(navTo('/World/'));
  await wait(1000);
  check(await js(`return /Second Dawn · Small Town/.test(document.querySelector('.cv-wmap svg').textContent) && /Small Town/.test(document.querySelector('.cv-wside .tier').textContent) && !document.querySelector('.cv-wside .chk');`), 'Small Town on the map and in the panel');
  check(await js(`return /0 of 2/.test(document.querySelector('.cv-wside').textContent);`), 'a Small Town has two explorers');
  await js(`[...document.querySelectorAll('.cv-wzoom button')].find(b => b.textContent === '−').click(); [...document.querySelectorAll('.cv-wzoom button')].find(b => b.textContent === '−').click(); await new Promise(r => setTimeout(r, 300));`);
  await shot('3-town');
  check(errors.length === 0, 'no console errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  app.exit(fails ? 1 : 0);
});
