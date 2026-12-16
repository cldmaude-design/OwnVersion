// Legacy Journey stage 1 on screen: the Harrow warning and arrival on the Star Map, boarding with 4 chosen citizens, the glassing placeholder
// (Skip), landfall on a surveyed world, the colony with the crew and the Landing Hulk; a friend sees the glass. No console errors.
// Run: desktop\node_modules\electron\dist\electron.exe tests\ui-legacy-test.js   Shots: lg-*.png
process.env.PORT = '8782';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..');
const DATA = path.join(OUT, 'uidata-legacy');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const wait = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const BASE = 'http://127.0.0.1:8782';

process.on('unhandledRejection', e => { console.log('CRASH ' + e.stack); app.exit(1); });
app.whenReady().then(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const w = new BrowserWindow({ width: 1280, height: 800, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  w.webContents.setFrameRate(30);
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(`${e.message} (line ${e.lineNumber})`); });
  const js = code => w.webContents.executeJavaScript(`(async () => { try { ${code} } catch (e) { return 'STEPERR: ' + e.message; } })()`).then(r => { if (typeof r === 'string' && r.startsWith('STEPERR')) { console.log(r); errors.push(r); } return r; });
  const shot = async n => { await wait(700); fs.writeFileSync(path.join(OUT, `lg-${n}.png`), (await w.webContents.capturePage()).toPNG()); };
  const btn = (re, scope = 'document') => `[...${scope}.querySelectorAll('button')].find(b => ${re}.test(b.textContent))`;

  await w.loadURL(`${BASE}/?quiet`);
  await wait(500);
  await js(`modeBtn.click(); nameIn.value='Nova'; pwIn.value='bubbles1'; pw2In.value='bubbles1'; signonBtn.click();`);
  await wait(1500);
  await js(`document.querySelectorAll('.float .xbtn').forEach(b => b.click());`);
  civ.api('nova', 'Nova', { type: 'civ.found', ptype: 'lush', name: 'Bubbleton' });
  civ.api('bolt', 'Bolt', { type: 'civ.found', ptype: 'desert', name: 'Boltburg' });
  const W = civ._world(), pn = W.players.nova, oldHome = pn.home;
  W.planets[oldHome].colony.pop = 8; pn.made = Date.now() - 10 * 3600000; // here before the Harrow

  await js(`coloniesBtn.click();`);
  await wait(1300);
  const toMap = `const nav = [...document.querySelectorAll('.cv-nav .btn')].find(x => /Map/.test(x.textContent)); nav.click(); await new Promise(r => setTimeout(r, 1300));`;
  await js(toMap);
  check(await js(`return !document.querySelector('.cv-lg-offer');`), 'no Harrow scheduled: nothing on the Star Map');
  civ._setHarrow(Date.now() + 3600000);
  await js(toMap);
  check(await js(`return /Something is coming/.test((document.querySelector('.cv-lg-offer') || {}).textContent || '');`), 'scheduled: a warning with the time left');
  await shot('1-coming');
  civ._setHarrow(Date.now() - 1000);
  await js(`const nav = [...document.querySelectorAll('.cv-nav .btn')].find(x => /Colony/.test(x.textContent)); nav.click(); await new Promise(r => setTimeout(r, 1300));`);
  check(await js(`return /What is lost forever/.test((document.querySelector('.cv-lg') || {}).textContent || '');`), 'the Harrow is here: Colony opens the Legacy Ship');
  await js(toMap);
  check(await js(`return /The Harrow is here/.test(document.querySelector('.cv-lg-offer').textContent) && !/Not now/.test(document.querySelector('.cv-lg-offer').textContent);`), 'the Star Map card has no Not now');
  await shot('1-offer');
  await js(`${btn('/Board the Legacy Ship/', "document.querySelector('.cv-lg-offer')")}.click(); await new Promise(r => setTimeout(r, 1200));`);
  check(await js(`return /What is lost forever/.test(document.querySelector('.cv-lg').textContent) && document.querySelectorAll('.cv-lg .cit input').length === 8;`), 'the boarding screen states the cost and lists 8 citizens');
  check(await js(`return ${btn('/Board the Legacy Ship/')}.disabled;`), 'Board is off until 4 are chosen');
  await js(`const cb = [...document.querySelectorAll('.cv-lg .cit input')]; for (const c of cb.slice(0, 5)) { c.checked = true; c.dispatchEvent(new Event('change')); }`);
  check(await js(`return document.querySelectorAll('.cv-lg .cit input:checked').length === 4 && /4 of 4/.test(document.querySelector('.cv-lg .count').textContent);`), 'a fifth citizen cannot be picked');
  await shot('2-board');
  await js(`${btn('/Board the Legacy Ship/')}.click(); await new Promise(r => setTimeout(r, 300));`);
  check(await js(`return /cannot be undone/.test(document.querySelector('.cv-lg .warn').textContent) && !!${btn('/leave everything/')};`), 'boarding asks once more, plainly');
  check(!pn.legacy || !pn.legacy.stage, 'nothing happened yet');
  await js(`${btn('/leave everything/')}.click(); await new Promise(r => setTimeout(r, 1500));`);
  check(pn.legacy && pn.legacy.stage === 'cryo' && W.planets[oldHome].glass, 'boarded: the old home is glass');
  check(await js(`return !!document.querySelector('.cv-glass') && /Night over Bubbleton/.test(document.querySelector('.cv-glass').textContent);`), 'the glassing placeholder plays');
  await wait(2500);
  await shot('3-glassing');
  await js(`${btn('/Skip/', "document.querySelector('.cv-glass')")}.click(); await new Promise(r => setTimeout(r, 1500));`);
  check(await js(`return !document.querySelector('.cv-glass') && document.querySelectorAll('.cv-lg .site').length === 3;`), 'Skip goes to landfall: three surveyed worlds');
  await shot('4-landfall');
  await js(`document.querySelectorAll('.cv-lg .site')[1].click(); document.querySelector('.cv-lg input[type=text]').value = 'Second Dawn'; ${btn('/Land here/')}.click(); await new Promise(r => setTimeout(r, 1800));`);
  check(pn.legacy.stage === 'landed' && W.planets[pn.home].name === 'Second Dawn', 'landed on the chosen world');
  check(await js(`return document.querySelectorAll('.cv-crew span').length === 4;`), 'the colony shows the 4 crew by name');
  check(await js(`return !!document.querySelector('.cv-scene') && /Strip the hulk/.test(document.body.textContent);`), 'the Landing Hulk stands, with the strip choice');
  await shot('5-colony');
  await js(toMap);
  check(await js(`return document.querySelectorAll('.cv-sys').length === 24 && !document.querySelector('.cv-lg-offer');`), 'the Star Map is the new galaxy, and no more offer');
  await shot('6-newmap');
  check(errors.length === 0, 'no console errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  app.exit(fails ? 1 : 0);
});
