// Legacy Journey, the test that matters most: a save made by the LIVE build (tests/fixtures/civ-pre-legacy.js = civ.js at d46f22b)
// loads into the new civ.js untouched and plays exactly as it does today, until the Harrow comes, and players who stay unaffected when a friend leaves.
//  A. the old code makes a busy save from nothing (3 players, buildings, crops, research, ships, trades, a contract, a raid, an event)
//  B. the same 3-day continuation is played on that save by the old code and by the new code, with the same clock and dice:
//     every reply, every live event and the final world.json must be identical (the new code may only ADD me.legacy to replies)
//  C. on the same save, one player (Cyd) takes the Legacy Journey: Ann, who never dealt with Cyd, plays exactly as in B.
// No server, no ports: civ.js is driven directly with a fake clock. Run: node tests/civ-legacy-migrate-test.js
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TMP = path.join(__dirname, 'testdata-legacymig');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);

// ---- a fake clock and fake dice, the same for every run ----
const RealDate = Date;
let T = new RealDate('2026-12-10T12:00:00Z').getTime();
global.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } };
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dice(seed) { const r = mulberry(seed); Math.random = r; return r; }
const MIN = 60000, HR = 3600000;

// a fresh copy of a civ module (each require gets its own world)
function load(file) { const p = require.resolve(file); delete require.cache[p]; return require(p); }

function driver(civ, dir, seed) {
  const log = [];
  fs.mkdirSync(dir, { recursive: true });
  civ._setRand(dice(seed));
  civ.init({ dataDir: dir, notify: (k, ev, d) => log.push(['notify', k, ev, d]), broadcast: (text, who) => log.push(['news', text, who || '']), award: (k, n) => log.push(['award', k, n]), spend: () => 100 });
  const W = () => civ._world();
  const call = (key, type, data = {}) => { const r = civ.api(key, key[0].toUpperCase() + key.slice(1), { type: 'civ.' + type, ...data }); log.push(['api', key, type, r]); return r; };
  const wait = ms => { const end = T + ms; while (T < end) { T = Math.min(end, T + 30000); civ.tick(); } };
  const home = k => W().players[k].home;
  return { log, call, wait, W, home, civ };
}

// ---- A: the live build makes a save ----
function makeSave(dir) {
  const d = driver(load('./fixtures/civ-pre-legacy.js'), dir, 1234);
  const { call, wait, W, home } = d;
  call('ann', 'found', { ptype: 'lush', name: 'Annhome' });
  call('bob', 'found', { ptype: 'desert', name: 'Bobland' });
  call('cyd', 'found', { ptype: 'ocean', name: 'Cydia' });
  for (const k of ['ann', 'bob', 'cyd']) for (const r of Object.keys(W().players[k].res)) W().players[k].res[r] = 4000;
  for (const k of ['ann', 'bob', 'cyd']) { call(k, 'build', { planet: home(k), kind: 'spaceport' }); }
  wait(10 * MIN);
  for (const k of ['ann', 'bob', 'cyd']) { call(k, 'build', { planet: home(k), kind: 'turret' }); call(k, 'research', { tech: 'scanners' }); call(k, 'plant', { planet: home(k), plot: 0, crop: 'carrot' }); }
  wait(10 * MIN);
  for (const k of ['ann', 'bob', 'cyd']) { call(k, 'shipbuild', { planet: home(k), cls: 'explorer' }); call(k, 'harvest', { planet: home(k), plot: 0 }); call(k, 'upgrade', { planet: home(k), building: 'b1' }); }
  wait(10 * MIN);
  for (const k of ['ann', 'bob', 'cyd']) call(k, 'shipbuild', { planet: home(k), cls: 'defender' });
  wait(15 * MIN);
  const far = Object.values(W().planets).find(p => !p.explored);
  call('ann', 'send', { ship: 's1', mission: 'explore', planet: far.id });
  call('bob', 'tradeoffer', { give: { metal: 50 }, want: { food: 40 }, to: '' });
  call('cyd', 'tradeoffer', { give: { food: 30 }, want: { metal: 20 }, to: '' });
  const offer = W().contracts.length; call('bob', 'contractoffer', { pay: { money: 30 }, res: 'food', share: 10, hours: 24 });
  const c = W().contracts[offer]; if (c) call('cyd', 'contractaccept', { contract: c.id });
  const bt = W().trades.find(t => t.fromName === 'Bob'); if (bt) call('cyd', 'tradeaccept', { trade: bt.id });
  wait(4 * HR);
  d.civ._spawn(home('bob'), 'gremlin');
  call('ann', 'daily'); call('ann', 'cheer', { planet: home('bob') });
  wait(2 * HR);
  d.civ.flush(true);
  return d;
}
const SAVE = path.join(TMP, 'save');
const made = makeSave(SAVE);
const W0 = made.W();
check('A: the live build made a busy save', Object.keys(W0.players).length === 3 && W0.contracts.length >= 1 && W0.invasions.length >= 1 && W0.players.ann.ships.length >= 2,
  `players ${Object.keys(W0.players).length}, contracts ${W0.contracts.length}, invasions ${W0.invasions.length}, ann ships ${W0.players.ann.ships.length}`);
const saveText = fs.readFileSync(path.join(SAVE, 'world.json'), 'utf8');
const T0 = T;

// ---- B: the same continuation on the old and the new code ----
function continuation(d, who = ['ann', 'bob', 'cyd']) {
  const { call, wait, W, home } = d;
  for (let day = 0; day < 3; day++) {
    for (const k of who) {
      call(k, 'state'); call(k, 'map'); call(k, 'colony', { planet: home(k) }); call(k, 'collect', { planet: home(k) });
      call(k, 'plant', { planet: home(k), plot: 1, crop: 'carrot' });
      call(k, 'build', { planet: home(k), kind: day === 0 ? 'storage' : day === 1 ? 'market' : 'water' });
      call(k, 'hub'); call(k, 'daily'); call(k, 'logistics');
    }
    wait(30 * MIN);
    for (const k of who) { call(k, 'harvest', { planet: home(k), plot: 1 }); call(k, 'research', { tech: day === 0 ? 'soil' : day === 1 ? 'drills' : 'solar' }); }
    if (day === 1 && who.includes('bob')) d.civ._spawn(home('bob'), 'blob');
    wait(day === 2 ? 6 * HR : 20 * HR);
  }
  for (const k of who) call(k, 'state');
  d.civ.flush(true);
  return d.log;
}
function runOn(file, dirName, who, before) {
  const dir = path.join(TMP, dirName);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'world.json'), saveText);
  T = T0;
  const d = driver(load(file), dir, 99);
  if (before) before(d);
  return { d, log: continuation(d, who), world: fs.readFileSync(path.join(dir, 'world.json'), 'utf8') };
}
function diffPath(a, b, at = '') {
  if (JSON.stringify(a) === JSON.stringify(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = diffPath(a[k], b[k], at + '.' + k); if (d) return d; } }
  return `${at}: ${JSON.stringify(a)?.slice(0, 120)} vs ${JSON.stringify(b)?.slice(0, 120)}`;
}
const strip = x => JSON.parse(JSON.stringify(x, (k, v) => (k === 'legacy' ? undefined : v)));
const oldRun = runOn('./fixtures/civ-pre-legacy.js', 'old', undefined);
const newRun = runOn(path.join(ROOT, 'civ.js'), 'new', undefined);
check('B: the old build plays the continuation without errors', !oldRun.log.some(e => e[0] === 'api' && e[3] && e[3].code >= 500), `${oldRun.log.length} log lines`);
let firstDiff = -1;
const n = Math.max(oldRun.log.length, newRun.log.length);
for (let i = 0; i < n; i++) if (JSON.stringify(strip(oldRun.log[i])) !== JSON.stringify(strip(newRun.log[i]))) { firstDiff = i; break; }
check('B: every reply and live event is the same on the new code (me.legacy aside)', firstDiff < 0,
  firstDiff < 0 ? `${n} lines` : `line ${firstDiff} ${diffPath(strip(oldRun.log[firstDiff]), strip(newRun.log[firstDiff]))}`);
check('B: the saved world.json is byte-for-byte the same', oldRun.world === newRun.world, `${oldRun.world.length} vs ${newRun.world.length} bytes`);
const offers = newRun.log.filter(e => e[0] === 'api' && e[3] && e[3].me).map(e => e[3].me.legacy);
check('B: with no Harrow scheduled, nobody is due', offers.length > 0 && offers.every(l => l && l.gen === 0 && l.due === false && l.at === null), JSON.stringify(offers[0]));
const sched = runOn(path.join(ROOT, 'civ.js'), 'new-scheduled', undefined, d => d.civ._setHarrow(T0 + 1000 * HR));
let sd = -1; for (let i = 0; i < n; i++) if (JSON.stringify(strip(oldRun.log[i])) !== JSON.stringify(strip(sched.log[i]))) { sd = i; break; }
const noHarrow = w => { const o = JSON.parse(w); delete o.harrow; return JSON.stringify(o); };
check('B: a Harrow scheduled for later changes nothing before it comes', sd < 0 && noHarrow(sched.world) === noHarrow(oldRun.world), sd < 0 ? '' : `line ${sd} ${diffPath(strip(oldRun.log[sd]), strip(sched.log[sd]))}`);

// ---- C: Cyd leaves; Ann never dealt with Cyd and plays exactly as before ----
const annOnly = runOn('./fixtures/civ-pre-legacy.js', 'old-ann', ['ann']);
let boarded = null;
const cRun = runOn(path.join(ROOT, 'civ.js'), 'new-cyd-leaves', ['ann'], d => {
  d.civ._setHarrow(T - 1); // the Harrow comes for Cyd alone here (Ann plays on as if nothing happened)
  const offer = d.call('cyd', 'legacyoffer');
  const crew = offer.offer && offer.offer.citizens.slice(0, 4).map(c => c.id);
  boarded = d.call('cyd', 'legacyboard', { citizens: crew });
  d.civ._setHarrow(null);
  d.log.length = 0;
});
check('C: Cyd boarded the Legacy Ship', boarded && !boarded.error && boarded.me && boarded.me.legacy.stage === 'cryo', JSON.stringify(boarded && (boarded.error || { stage: boarded.me.legacy.stage, crew: boarded.me.legacy.crew })));
const annLines = run => run.log.filter(e => (e[0] === 'api' && e[1] === 'ann') || (e[0] === 'notify' && e[1] === 'ann')).map(e => {
  const x = strip(e);
  if (x[0] === 'notify' && x[3] && x[3].event) delete x[3].event;
  if (x[0] === 'api' && x[3]) { // the map and the hub show other players: Cyd's absence there is expected
    delete x[3].planets; delete x[3].traffic; delete x[3].systems; delete x[3].event; if (x[3].me) delete x[3].me.event; // shared galaxy events scale with how many players still have colonies
    if (x[3].hub) { delete x[3].hub.event; delete x[3].hub.players; delete x[3].hub.leaders; delete x[3].hub.trades; delete x[3].hub.contracts; delete x[3].hub.news; }
  }
  return JSON.stringify(x);
});
const a1 = annLines(annOnly), a2 = annLines(cRun);
let cd = -1; for (let i = 0; i < Math.max(a1.length, a2.length); i++) if (a1[i] !== a2[i]) { cd = i; break; }
check('C: Ann’s game is the same whether or not Cyd left', cd < 0 && a1.length > 20, cd < 0 ? `${a1.length} lines` : `line ${cd} ${diffPath(JSON.parse(a1[cd] || 'null'), JSON.parse(a2[cd] || 'null'))}`);
const annCol = run => JSON.stringify(JSON.parse(run.world).planets[JSON.parse(run.world).players.ann.home]);
check('C: Ann’s home colony in the save is identical', annCol(annOnly) === annCol(cRun));

for (const r of results) console.log(r);
const fails = results.filter(r => r.startsWith('FAIL')).length;
console.log(`\n${results.length - fails}/${results.length} passed`);
fs.rmSync(TMP, { recursive: true, force: true });
process.exit(fails ? 1 : 0);
