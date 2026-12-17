// Stage 15, The long climb (ULTRALIGHT-UPDATE.md): slow top levels and research, quick repairs of what raiders broke, surveys of far planets.
// Rules only: no server, throwaway data.
process.env.AEROCHAT_LIGHT_STAGE = '15';
const path = require('path'), fs = require('fs');
const DATA = path.join(__dirname, 'testdata-civclimb');
fs.rmSync(DATA, { recursive: true, force: true }); fs.mkdirSync(DATA, { recursive: true });
const civ = require('C:/Users/Fekre/aero-chat/civ.js');
const H = 3600000, MIN = 60000; let clock = new Date(2026, 11, 21, 12).getTime(); const realNow = Date.now; Date.now = () => clock;
const results = [], check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x !== '' && !c ? ' — ' + (typeof x === 'string' ? x : JSON.stringify(x)) : ''}`);
const boot = () => { civ.init({ dataDir: DATA, notify: () => {}, broadcast: () => {}, award: () => {}, spend: () => true, petOf: () => null }); civ._setRand(() => 0.5); };
boot();
const N = (t, d = {}) => civ.api('nova', 'Nova', { type: 'civ.' + t, ...d });
N('found', { ptype: 'lush', name: 'Novaville' });
const CFG = civ._cfg; let W, pn, home;
const hold = () => { W = civ._world(); pn = W.players.nova; home = W.planets[pn.home]; W.nextEventAt = clock + 9999 * H; }; hold();
const rich = () => Object.assign(pn.res, { food: 99999, metal: 99999, minerals: 99999, energy: 99999, money: 99999, science: 99999, crystal: 9999, titanium: 9999, quantum: 999, alientech: 999 });
const set = kinds => { home.colony.buildings = kinds.map(([kind, level], i) => ({ id: 'b' + (i + 1), kind, level, done: null, started: clock, dep: null })); Object.assign(home.colony, { t: clock, pop: 40, buf: {}, farmUp: [], plots: [], lastInv: clock }); W.invasions = []; pn.tech = []; pn.research = null; pn.ships = []; pn.seen = clock; rich(); };
const took = level => { set([['dome', level - 1], ['solar', 5]]); const r = N('upgrade', { planet: home.id, building: 'b1' }), b = home.colony.buildings[0]; return r.error ? r.error : (b.done - b.started) / MIN; };

// ---------- levels ----------
const at = s => { CFG.lightStage = s; const r = [2, 3, 4, 5].map(took); CFG.lightStage = 15; return r; }, old = at(11), slow = at(15);
check('level 2 takes as long as before', slow[0] === old[0], [old, slow]);
check('levels 3, 4 and 5 take 4, 35 and 60 times as long', [4, 35, 60].every((k, i) => Math.abs(slow[i + 1] / old[i + 1] - k) < 0.01), [old, slow]);
check('a level 5 dome takes between half a day and a day', slow[3] > 12 * 60 && slow[3] < 24 * 60, slow[3]);
set([['dome', 4], ['solar', 5]]); const v = N('colony', { planet: home.id }).colony;
check('the page gets the same times', Math.abs(v.buildMs.dome[4] / MIN - slow[3]) < 0.01 && v.buildings[0].againMs === undefined, [v.buildMs.dome, v.buildings[0]]);

// ---------- what raiders break ----------
set([['turret', 5], ['solar', 2]]); { const i = civ._spawn(home.id, 'gremlin'); i.strength = 1e6; clock = i.hitAt + 1; pn.seen = clock; N('state'); }
let b = home.colony.buildings.find(x => x.top); check('a raid remembers the level it broke', !!b && b.kind === 'turret' && b.top === 5 && b.level < 5, home.colony.buildings);
set([['dome', 4], ['solar', 5]]); home.colony.buildings[0].top = 5; b = home.colony.buildings[0];
const quick = N('colony', { planet: home.id }).colony.buildings[0].againMs; N('upgrade', { planet: home.id, building: 'b1' });
check('a broken level goes back up at the old speed, and the page says so', Math.abs((b.done - b.started) / MIN - old[3]) < 0.01 && quick === b.done - b.started, [(b.done - b.started) / MIN, old[3], quick]);
civ.flush(true); boot(); hold(); check('…also after a restart', home.colony.buildings[0].top === 5);
set([['dome', 3], ['solar', 5]]); home.colony.buildings[0].top = 4; N('upgrade', { planet: home.id, building: 'b1' }); clock = home.colony.buildings[0].done + 1; N('state'); rich(); N('upgrade', { planet: home.id, building: 'b1' }); b = home.colony.buildings[0];
check('a level you never had is still slow', b.level === 4 && Math.abs((b.done - b.started) / MIN - slow[3]) < 0.01, b);

// ---------- research ----------
const T = N('state', { static: true }).static;
check('research: tiers 1 and 2 as before, tier 5 takes a day and a half', T.TIER_COST[1].mins === 5 && T.TIER_COST[2].mins === 15 && T.TIER_COST[5].mins === 36 * 60, T.TIER_COST.map(x => x && x.mins));
set([['lab', 5], ['solar', 5]]); for (const id of ['soil', 'detect', 'emp']) { pn.research = null; pn.tech = Object.keys(T.TECH).filter(x => x !== id && !(T.TECH[id].excludes || []).includes(x)); rich(); const r = N('research', { tech: id }), want = T.TIER_COST[T.TECH[id].t].mins; check(`research ${id}: takes what the page says`, !r.error && (pn.research.done - pn.research.started) / MIN === want, [r.error, want]); }

// ---------- surveys ----------
set([['spaceport', 3], ['solar', 5]]); pn.tech = ['deepspace'];
const D = p => Math.hypot(p.x - home.x, p.y - home.y), free = Object.values(W.planets).filter(p => !p.explored && !p.colony).sort((x, y) => D(x) - D(y));
const ship = i => ({ id: 's' + i, cls: 'explorer', name: 'E' + i, lvl: 1, hp: 100, hpT: clock, at: home.id, owner: 'nova', mission: null });
pn.ships = [1, 2, 3].map(ship);
const go = (i, p) => N('send', { ship: 's' + i, mission: 'explore', planet: p.id }), trip = i => { const m = pn.ships[i - 1].mission; return [(m.arrive - m.depart) / MIN, (m.back - m.arrive) / MIN]; };
const near = free[0], far = free[free.length - 1]; go(1, near); go(2, far);
const a1 = trip(1), a2 = trip(2);
check('a near planet is still quick', a1[0] < 60, [D(near), a1]);
check('a far one takes hours, and the way back is only the flight', a2[0] > 8 * 60 && a2[1] < 60 && Math.abs(a2[0] - a2[1] - (D(far) - CFG.surveyFrom) * CFG.surveyPer) < 0.1, [D(far), a2]);
let r = go(3, free[1]); check('a third trip has to wait', /2 planets at once/.test(r.error || '') && !pn.ships[2].mission, r.error);
clock += a1[0] * MIN + 1000; N('state'); r = go(3, free[1]); check('…until a ship gets there', !r.error, r.error);
CFG.lightStage = 11; pn.ships = [1, 2, 3].map(ship); const left = Object.values(W.planets).filter(p => !p.explored && !p.colony); r = [1, 2, 3].map(i => go(i, left[left.length - i]).error); check('at stage 11: three trips, all quick', r.every(x => !x) && [1, 2, 3].every(i => trip(i)[0] < 60), r);

Date.now = realNow; civ.flush(true); fs.rmSync(DATA, { recursive: true, force: true });
console.log(results.join('\n')); const bad = results.filter(x => x.startsWith('FAIL')).length;
console.log(`\n${results.length - bad}/${results.length} passed`); process.exit(bad ? 1 : 0);
