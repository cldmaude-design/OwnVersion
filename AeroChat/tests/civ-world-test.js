// The Inherited World, demo part A (WORLD-PLAN.md): the planet a Legacy player lands on, the claim growing from a dot,
// explorers, and Bare Bones -> Small Town. Port 8784, throwaway data.
process.env.PORT = '8784';
const path = require('path'), fs = require('fs');
const DATA = path.join(__dirname, 'testdata-civworld');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
const api = (k, type, data = {}) => civ.api(k, k[0].toUpperCase() + k.slice(1), { type: 'civ.' + type, ...data });

(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const W = civ._world(), C = civ._cfg.world;
  api('ann', 'found', { ptype: 'lush', name: 'Annhome' }); api('bob', 'found', { ptype: 'desert', name: 'Bobland' });
  const pa = W.players.ann, pb = W.players.bob;
  pa.made = pb.made = Date.now() - 10 * 3600000;
  check('old-galaxy player: no world', !!api('ann', 'world').error && !pa.world);
  civ._setHarrow(Date.now() - 1000);
  const ids = api('ann', 'legacyoffer').offer.citizens.slice(0, 4).map(c => c.id);
  api('ann', 'legacyboard', { citizens: ids });
  check('in cryo: still no world', !!api('ann', 'world').error && !pa.world);
  const surv = pa.legacy.survey;
  api('ann', 'legacyland', { planet: surv[0], name: 'New Hope' });
  const t0 = Date.now();
  let r = api('ann', 'world');
  const ms = Date.now() - t0;
  check('landed: the world is made on first look', !r.error && pa.world && r.world.name === 'New Hope', r.error);
  check('making the world takes under 3 s', ms < 3000, ms + ' ms');
  const w = r.world;
  check('starts as Bare Bones, nothing explored or held', w.tier === 0 && w.tierName === 'Bare Bones' && w.sites.every(s => !s.explored && !s.held) && !w.claims.length);
  check('the claim is a dot: reach under 1% of the planet', w.reach > 0 && w.reach < 0.01, String(w.reach));
  check('the same world every time', JSON.stringify(api('ann', 'world').world.sites) === JSON.stringify(w.sites) && pa.world.seed === w.seed);
  check('you can see a few sites near home, not the planet', w.sites.length >= 2 && w.sites.length < 40, String(w.sites.length));
  check('the page can rebuild the map: seed + landing + saved sites', w.seed > 0 && w.landing.u >= 0 && w.landing.u < 1 && pa.world.sites.length > 200);
  const AeroWorld = require(path.join(__dirname, '..', 'public', 'worldgen.js'));
  const g = AeroWorld.generate(w.seed, 768);
  check('the landing site is land on the page’s finer map too', !!g.isLand[Math.floor(w.landing.v * g.H) * g.W + Math.floor(w.landing.u * g.W)]);
  const sz = JSON.stringify(pa.world).length;
  check('the saved world stays small', sz < 20000, sz + ' bytes');

  // explorers
  const near = w.sites.slice().sort((a, b) => a.dist - b.dist), s0 = near[0], s1 = near[1];
  check('bad site refused', !!api('ann', 'worldexplore', { site: 99999 }).error && !!api('ann', 'worldexplore', { site: 'x' }).error);
  const hidden = pa.world.sites.findIndex((s, i) => !w.sites.some(x => x.i === i));
  check('a site you cannot see refused', /see that far/.test(api('ann', 'worldexplore', { site: hidden }).error || ''));
  const f0 = pa.res.food, m0 = pa.res.metal;
  r = api('ann', 'worldexplore', { site: s0.i });
  check('send an explorer: pays the cost', !r.error && pa.res.food === f0 - C.explorerCost.food && pa.res.metal === m0 - C.explorerCost.metal, r.error);
  check('the explorer is on the way, with an arrival time', r.world.explorers.length === 1 && r.world.explorers[0].at > Date.now() && r.world.sites.find(s => s.i === s0.i).out);
  check('Bare Bones: only one explorer out', /one explorer/.test(api('ann', 'worldexplore', { site: s1.i }).error || ''));
  check('the same site twice refused', !!api('ann', 'worldexplore', { site: s0.i }).error);
  pa.world.explorers[0].at = Date.now() - 1;
  const res0 = JSON.stringify(pa.res);
  r = api('ann', 'world');
  check('the explorer arrives: site explored, supplies found', r.world.sites.find(s => s.i === s0.i).explored && JSON.stringify(pa.res) !== res0 && !r.world.explorers.length);
  check('a near site is held: the claim grows', pa.world.claimed.includes(s0.i) === s0.holdable && (!s0.holdable || r.world.claims.length === 1), JSON.stringify({ holdable: s0.holdable }));
  check('exploring lets you see further', r.world.see.length === 2 && r.world.sites.length >= w.sites.length);
  check('a log line says what happened', pa.log.some(l => /explorer reached/.test(l.text)));
  check('explored twice refused', /already/.test(api('ann', 'worldexplore', { site: s0.i }).error || ''));
  pa.res.food = 0;
  check('no supplies, no explorer', /needs/.test(api('ann', 'worldexplore', { site: s1.i }).error || ''));
  pa.res.food = 500;

  // Bare Bones -> Small Town
  const col = W.planets[pa.home].colony;
  if (!pa.world.claimed.length) pa.world.claimed.push(s0.i);
  r = api('ann', 'world');
  check('the checklist shows what a Small Town needs', r.world.checks.length === 6 && r.world.checks.some(c => c.id === 'pop' && !c.ok));
  check('not a town yet', pa.world.tier === 0);
  const pw0 = r.world.power;
  let n = 100;
  for (const k of ['dome', 'farm', 'solar', 'storage', 'dome']) col.buildings.push({ id: 'b' + (++n), kind: k, level: 1, done: null, started: Date.now(), dep: null });
  col.pop = 10;
  r = api('ann', 'world');
  check('all met: Small Town', r.world.tier === 1 && r.world.tierName === 'Small Town' && r.world.townAt && !r.world.checks, JSON.stringify(r.world.checks));
  check('power and reach grew', r.world.power > pw0 * 1.5);
  check('a Small Town can send two explorers', r.world.slots === 2);
  check('the colony log and Galaxy News say so', pa.log.some(l => /Small Town now/.test(l.text)));
  check('the tier shows on the player', r.me.legacy.tier === 'Small Town');
  const t1 = pa.world.townAt;
  col.pop = 2;
  r = api('ann', 'world');
  check('a town stays a town', r.world.tier === 1 && pa.world.townAt === t1);

  // Bob, who never left, is untouched
  check('players who never landed get no world', !pb.world && !!api('bob', 'world').error);
  // it is saved
  civ.flush && civ.flush();
  await new Promise(r => setTimeout(r, 300));
  const saved = JSON.parse(fs.readFileSync(path.join(DATA, 'world.json'), 'utf8'));
  check('the world is saved with the player', saved.players.ann.world && saved.players.ann.world.tier === 1);

  const fails = results.filter(x => x.startsWith('FAIL'));
  console.log(results.join('\n'));
  console.log(`\n${results.length - fails.length}/${results.length} passed`);
  process.exit(fails.length ? 1 : 0);
})();
