// The Inherited World on screen, demo part B: the Hesh Collective. Their land on the map, the scout, the Neighbours panel,
// the delegation scene (gift, demand, threat), standing with reasons, trade, tribute and a raid warning. No console errors.
// Run: desktop\node_modules\electron\dist\electron.exe tests\ui-tribe-test.js   Shots: tb-*.png
process.env.PORT = '8788';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..');
const DATA = path.join(OUT, 'uidata-tribe');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const wait = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
const BASE = 'http://127.0.0.1:8788';
const capi = (type, data = {}) => civ.api('nova', 'Nova', { type: 'civ.' + type, ...data });

process.on('unhandledRejection', e => { console.log('CRASH ' + e.stack); app.exit(1); });
app.whenReady().then(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const w = new BrowserWindow({ width: 1280, height: 800, show: false, webPreferences: { offscreen: true, backgroundThrottling: false } });
  w.webContents.setFrameRate(30);
  w.webContents.on('console-message', e => { if (e.level === 'error') errors.push(`${e.message} (line ${e.lineNumber})`); });
  const js = code => w.webContents.executeJavaScript(`(async () => { try { ${code} } catch (e) { return 'STEPERR: ' + e.message; } })()`).then(r => { if (typeof r === 'string' && r.startsWith('STEPERR')) { console.log(r); errors.push(r); } return r; });
  const shot = async n => { await wait(700); fs.writeFileSync(path.join(OUT, `tb-${n}.png`), (await w.webContents.capturePage()).toPNG()); };
  const navTo = re => `const nav = [...document.querySelectorAll('.cv-nav .btn')].find(x => ${re}.test(x.textContent)); nav.click(); await new Promise(r => setTimeout(r, 1500));`;
  const side = () => js(`return document.querySelector('.cv-wside').textContent;`);

  await w.loadURL(`${BASE}/?quiet`);
  await wait(500);
  await js(`modeBtn.click(); nameIn.value='Nova'; pwIn.value='bubbles1'; pw2In.value='bubbles1'; signonBtn.click();`);
  await wait(1500);
  await js(`document.querySelectorAll('.float .xbtn').forEach(b => b.click());`);
  capi('found', { ptype: 'lush', name: 'Bubbleton' });
  const W = civ._world(), pn = W.players.nova;
  pn.made = Date.now() - 10 * 3600000;
  civ._setHarrow(Date.now() - 1000);
  capi('legacyboard', { citizens: capi('legacyoffer').offer.citizens.slice(0, 4).map(c => c.id) });
  capi('legacyland', { planet: pn.legacy.survey[0], name: 'Second Dawn' });
  capi('world');
  const tr = pn.world.tribe;
  tr.born -= 6 * 3600000; tr.nextTown = Date.now() - 1; capi('world'); tr.nextTown = Date.now() - 1; capi('world'); // two towns
  tr.scoutAt = Date.now() - 1;
  await js(`coloniesBtn.click();`);
  await wait(1300);
  await js(navTo('/World/'));
  await wait(4000);
  check(await js(`return !!document.querySelector('.cv-world canvas') && !document.querySelector('.cv-wbusy');`), 'the planet is painted');
  check(await js(`return !!document.querySelector('.cv-wmap .wtribe') && !!document.querySelector('.cv-wmap .wtcap') && document.querySelectorAll('.cv-wmap .wtown').length === ${tr.towns.length};`), 'their land, capital and towns are on the map');
  check(await js(`return !!document.querySelector('.cv-wmap .wscout');`), 'the scout watches from the ridge');
  check(/Someone watched your landing/.test(await side()) && /grow into a Small Town/.test(await side()), 'the Neighbours panel says they ignore you for now');
  check(await js(`return !document.querySelector('.cv-wmap .wtname');`), 'no name on their land before you meet them');
  await js(`[...document.querySelectorAll('.cv-wzoom button')].find(b => b.textContent === '−').click(); await new Promise(r => setTimeout(r, 300));`);
  check(await js(`const a = document.querySelector('.cv-wmap .wscout').getBoundingClientRect(), b = [...document.querySelectorAll('.cv-wmap svg text')].find(x => /Bare Bones/.test(x.textContent)).getBoundingClientRect(); return a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom;`), 'the scout does not sit on the home label');
  await shot('1-scout');

  // hold a site: they notice, the delegation comes
  const near = capi('world').world.sites.filter(s => !s.tribe).sort((a, b) => a.dist - b.dist)[0];
  pn.world.claimed.push(near.i);
  capi('world');
  await js(navTo('/World/'));
  check(/delegation of three is on the ridge path/.test(await side()), 'noticed: the delegation is on its way, with a countdown');
  tr.contact.at = Date.now() + 1500;
  await js(navTo('/World/'));
  await wait(3500);
  check(await js(`return !!document.querySelector('.cv-wcontact');`), 'the delegation arrives by itself: the scene opens on the map');
  check(await js(`return /The gift · 1 of 3/.test(document.querySelector('.cv-wcontact').textContent) && document.querySelectorAll('.cv-wcontact .who canvas').length === 3 && document.querySelectorAll('.cv-wcontact .picks button').length === 3;`), 'three figures, the gift, three answers');
  await shot('2-delegation');
  const pick = async i => { await js(`document.querySelectorAll('.cv-wcontact .picks button')[${i}].click(); await new Promise(r => setTimeout(r, 1200));`); };
  await pick(1);
  check(await js(`return /The demand · 2 of 3/.test(document.querySelector('.cv-wcontact').textContent);`), 'then the demand');
  await pick(0);
  check(await js(`return /The threat · 3 of 3/.test(document.querySelector('.cv-wcontact').textContent);`), 'then the threat');
  await pick(0);
  check(await js(`return !document.querySelector('.cv-wcontact');`), 'after three answers the scene closes');
  const s1 = await side();
  check(/Standing/.test(s1) && /Exchanged gifts/.test(s1) && /Met their first demand/.test(s1) && /alien/.test(s1), 'standing with named reasons in the panel');
  check(await js(`return /Hesh Collective · /.test(document.querySelector('.cv-wmap .wtname').textContent);`), 'their name is on the map now');
  check(await js(`return document.querySelectorAll('.cv-wside .trade').length === 3;`), 'three trades on offer');

  // trade
  pn.res.metal = 300;
  const f0 = pn.res.food;
  await js(`document.querySelector('.cv-wside .trade[data-offer="metal"] button').click(); await new Promise(r => setTimeout(r, 1200));`);
  check(pn.res.food > f0 && /Trades fairly/.test(await side()), 'a trade goes through and shows as a reason');
  await js(`const sd = document.querySelector('.cv-wside'); sd.scrollTop = sd.scrollHeight;`);
  await shot('3-met');

  // tribute and a raid
  tr.nextTribute = Date.now() - 1; tr.mods.forEach(m => { m.val = -30; });
  capi('world');
  tr.grudgeAt = Date.now(); tr.nextRaid = 0; capi('world');
  await js(navTo('/World/'));
  check(await js(`return !!document.querySelector('.cv-wside .wtribute') && /They ask for tribute/.test(document.querySelector('.cv-wside').textContent);`), 'a tribute demand card with Pay / Refuse');
  check(await js(`return !!document.querySelector('.cv-wside .wraid') && /raiding party/.test(document.querySelector('.cv-wside').textContent);`), 'a raid warning card with a countdown');
  await shot('4-pressure');
  pn.res.food = 500; pn.res.metal = 500;
  await js(navTo('/World/'));
  await js(`[...document.querySelectorAll('.cv-wside .wraid button')].find(b => /Pay them off/.test(b.textContent)).click(); await new Promise(r => setTimeout(r, 1200));`);
  check(!tr.raid && await js(`return !document.querySelector('.cv-wside .wraid');`), 'paying them off clears the raid');
  await js(`[...document.querySelectorAll('.cv-wside .wtribute button')].find(b => /Refuse/.test(b.textContent)).click(); await new Promise(r => setTimeout(r, 1200));`);
  check(!tr.tribute && /Refused a tribute/.test(await side()), 'refusing tribute shows as a reason');
  check(errors.length === 0, 'no console errors ' + JSON.stringify(errors.slice(0, 5)));
  console.log(fails ? `\n${fails} FAILED` : '\nall passed');
  app.exit(fails ? 1 : 0);
});
