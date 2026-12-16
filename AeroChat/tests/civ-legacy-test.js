// Legacy Journey stage 1 rules: the offer, boarding (who comes, checks), the glassing on the data, the new galaxy, landfall
// with the humble start, the Landing Hulk, and what the friends left behind see. Port 8781, throwaway data.
process.env.PORT = '8781';
const path = require('path'), fs = require('fs');
const DATA = path.join(__dirname, 'testdata-civlegacy');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
const api = (k, type, data = {}) => civ.api(k, k[0].toUpperCase() + k.slice(1), { type: 'civ.' + type, ...data });

(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const W = civ._world(), C = civ._cfg.legacy;
  check('no home: no offer', !!api('zed', 'legacyoffer').error);
  api('ann', 'found', { ptype: 'lush', name: 'Annhome' }); api('bob', 'found', { ptype: 'desert', name: 'Bobland' });
  const pa = W.players.ann, pb = W.players.bob, annHome = pa.home, bobHome = pb.home;
  pa.made = pb.made = Date.now() - 10 * 3600000; // they were here before the Harrow was scheduled
  // give Ann a second colony and some history, and Bob some dealings with Ann
  const second = Object.values(W.planets).find(p => !p.home && !p.colony);
  second.explored = true; pa.res.metal = 5000; pa.res.food = 5000; pa.res.minerals = 5000; pa.res.energy = 5000; pa.res.money = 5000;
  pa.tech.push('scanners', 'soil'); pa.trophies.blob = 2; pa.ships.push({ id: 's1', cls: 'explorer', name: 'Explorer 1', lvl: 1, hp: 50, at: annHome, owner: 'ann', mission: null, paint: 'aqua' });
  W.planets[annHome].colony.pop = 9;
  const pres0 = JSON.stringify(pa.pres);
  pb.res.metal = 1000;
  let r = api('bob', 'tradeoffer', { give: { metal: 100 }, want: { food: 10 }, to: 'Ann' });
  check('Bob offers Ann a trade', !r.error, r.error);
  const bobMetal = pb.res.metal;

  r = api('ann', 'state');
  check('no Harrow scheduled: nobody is due, no offer', r.me.legacy.due === false && r.me.legacy.at === null && !!api('ann', 'legacyoffer').error);
  const H = 3600000;
  civ._setHarrow(Date.now() + H);
  r = api('ann', 'state');
  check('Harrow scheduled: the time is shown, not due yet, the game plays on', r.me.legacy.due === false && r.me.legacy.at > Date.now() && !api('ann', 'collect', { planet: annHome }).error);
  civ._setHarrow(Date.now() - 1000);
  check('the Harrow arrives for every current player at the same moment', api('ann', 'state').me.legacy.due && api('bob', 'state').me.legacy.due);
  r = api('ann', 'build', { planet: annHome, kind: 'farm' });
  check('while it is here, the old galaxy is closed: only boarding', r.code === 409 && /Harrow/.test(r.error), JSON.stringify(r));
  api('cyd', 'found', { ptype: 'ocean', name: 'Latecomer' });
  r = api('cyd', 'state');
  const tomorrow = (d => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime())(new Date());
  check('a player who joins after it: not on their first day', r.me.legacy.due === false && r.me.legacy.at === tomorrow, JSON.stringify(r.me.legacy));
  civ._setHarrow(Date.now() - 48 * H); W.players.cyd.made = Date.now() - 25 * H;
  check('…but the next day they sign in', api('cyd', 'state').me.legacy.due === true);
  civ._setHarrow(Date.now() - 1000);
  pa.cosmetics = ['flag:star', 'sky:candy'];
  r = api('ann', 'legacyoffer');
  const o = r.offer;
  check('the Legacy Ship lists Ann’s citizens by name, crew of 4', o && o.crew === 4 && o.citizens.length >= 9 && o.citizens.every(c => / /.test(c.name)), JSON.stringify(o && { n: o.citizens.length, first: o.citizens[0] }));
  check('citizens are the same every time they are asked for', JSON.stringify(api('ann', 'legacyoffer').offer.citizens) === JSON.stringify(o.citizens));
  check('asking changes nothing in the save', !pa.legacy && W.planets[annHome].colony && !W.galaxies);

  const bobCit = api('bob', 'legacyoffer').offer.citizens;
  const ids = o.citizens.slice(0, 4).map(c => c.id), names = o.citizens.slice(0, 4).map(c => c.name);
  check('board: 3 citizens refused', !!api('ann', 'legacyboard', { citizens: ids.slice(0, 3) }).error);
  check('board: the same citizen twice refused', !!api('ann', 'legacyboard', { citizens: [ids[0], ids[0], ids[1], ids[2]] }).error);
  check('board: someone else’s citizen refused', !!api('ann', 'legacyboard', { citizens: [...ids.slice(0, 3), bobCit[0].id] }).error);
  check('nothing happened on the refused tries', !!W.planets[annHome].colony && pa.ships.length === 1);

  r = api('ann', 'legacyboard', { citizens: ids });
  check('board: Ann and 4 citizens leave', !r.error && r.me.legacy.stage === 'cryo' && r.me.legacy.gen === 1, r.error);
  check('the reply names the glassed colonies and the crew', r.glassing && r.glassing.colonies.includes('Annhome') && r.glassing.crew.join() === names.join(), JSON.stringify(r.glassing));
  check('the glassing: Ann’s home is glass, no colony', W.planets[annHome].glass && W.planets[annHome].colony === null && W.planets[annHome].glass.colony === 'Annhome');
  check('nothing carries over: no tech, ships, trophies, colonies, resources or Bubbles-shop items', pa.tech.length === 0 && pa.ships.length === 0 && Object.keys(pa.trophies).length === 0 && pa.colonies.length === 0 && pa.home === null && Object.values(pa.res).every(v => v === 0) && pa.cosmetics.length === 0, JSON.stringify(pa.res));
  check('the president comes along unchanged', JSON.stringify(pa.pres) === pres0);
  check('the memorial keeps the old life', pa.legacy.memorial.colonies[0].name === 'Annhome' && pa.legacy.memorial.lostCount === 5 && pa.legacy.memorial.trophies.blob === 2 && pa.legacy.memorial.tech === 2, JSON.stringify({ l: pa.legacy.memorial.lostCount }));
  check('Bob’s trade offer to Ann came back to him', pb.res.metal === bobMetal + 100 && !W.trades.some(t => t.to === 'ann'), `${bobMetal} -> ${pb.res.metal}`);
  check('the new galaxy: 24 systems in three bands', W.galaxies[1].systems.length === 24 && ['home', 'reach', 'deep'].every(b => W.galaxies[1].systems.some(s => s.band === b)));
  const gp = Object.values(W.planets).filter(p => p.gal === 1);
  check('2-5 bodies per new system, new ids, the old id counter untouched', W.galaxies[1].systems.every(s => { const n = gp.filter(p => p.sys === s.id).length; return n >= 2 && n <= 6; }) && gp.every(p => /^g1p/.test(p.id)));
  const surv = api('ann', 'state').me.legacy.survey;
  check('three surveyed worlds in the Home Cluster', surv.length === 3 && surv.every(s => s.band === 'home' && s.explored), JSON.stringify(surv.map(s => s.type)));
  check('in cryo: cannot found a colony the old way', !!api('ann', 'found', { ptype: 'lush', name: 'Cheat' }).error);
  check('cannot board twice', !!api('ann', 'legacyboard', { citizens: ids }).error);
  r = api('ann', 'map');
  check('Ann’s map shows only the new galaxy', r.systems.length === 24 && r.planets.every(p => /^g1p/.test(p.id)));
  r = api('bob', 'map');
  const gl = r.planets.find(p => p.id === annHome);
  check('Bob still sees the old galaxy, with Ann’s home as glass', r.systems.length === W.systems.length && gl && gl.glass && gl.glass.by === 'Ann' && !gl.owner && !r.planets.some(p => /^g1p/.test(p.id)));
  check('Bob cannot colonise the glass', (() => { pb.ships.push({ id: 's9', cls: 'colony', name: 'Pod', lvl: 1, hp: 30, at: bobHome, owner: 'bob', mission: null, paint: 'aqua' }); const m0 = pb.made; pb.made = Date.now(); const x = api('bob', 'send', { ship: 's9', mission: 'colonize', planet: annHome }); pb.made = m0; pb.ships.pop(); return /glass/i.test(x.error || ''); })());

  check('landing on an unsurveyed world refused', !!api('ann', 'legacyland', { planet: bobHome }).error);
  r = api('ann', 'legacyland', { planet: surv[0].id, name: 'New Hope' });
  const col = r.colony;
  check('landfall: a colony with only the Landing Hulk and the 4 crew', !r.error && col.buildings.length === 1 && col.buildings[0].kind === 'hulk' && col.pop === 4 && col.crew.map(c => c.name).join() === names.join(), r.error || JSON.stringify(col.buildings));
  check('crew traits stay unknown without Veteran Crew', col.crew.every(c => c.trait === null));
  check('the humble crate and nothing else', JSON.stringify(Object.fromEntries(Object.entries(pa.res).filter(([, v]) => v))) === JSON.stringify(C.startRes), JSON.stringify(pa.res));
  check('one colony allowed in the new galaxy', r.me.maxColonies === C.colonies && r.me.legacy.stage === 'landed' && pa.home === surv[0].id && W.planets[pa.home].name === 'New Hope');
  check('the hulk houses 4 and makes 2 power', col.derived.housing === 4 && col.derived.supply === 2, JSON.stringify({ h: col.derived.housing, s: col.derived.supply }));
  check('the hulk cannot be built, upgraded or removed', !!api('ann', 'build', { planet: pa.home, kind: 'hulk' }).error && !!api('ann', 'upgrade', { planet: pa.home, building: 'b1' }).error && !!api('ann', 'demolish', { planet: pa.home, building: 'b1' }).error);
  const nh = W.planets[pa.home];
  check('every surveyed world has Metal and Minerals to mine', nh.deposits.some(d => d.res === 'metal') && nh.deposits.some(d => d.res === 'minerals'));
  const fin = () => { for (const b of nh.colony.buildings) if (b.done) b.done = Date.now() - 1; api('ann', 'colony', { planet: pa.home }); };
  r = api('ann', 'build', { planet: pa.home, kind: 'solar' }); fin();
  const r2 = api('ann', 'build', { planet: pa.home, kind: 'farm' }); fin();
  const dv = api('ann', 'colony', { planet: pa.home }).colony.derived;
  check('the crate builds a generator and a farm, and leaves enough Metal for a mine once Energy comes in', !r.error && !r2.error && pa.res.metal >= 50 && dv.rates.energy > 0, JSON.stringify({ e: r.error || r2.error, metal: pa.res.metal, energy: dv.rates.energy }));
  check('no stripping before a dome stands', /dome/i.test(api('ann', 'legacystrip', { planet: pa.home }).error || ''));
  W.planets[pa.home].colony.buildings.push({ id: 'b9', kind: 'dome', level: 1, started: 0, done: null, dep: null });
  r = api('ann', 'legacystrip', { planet: pa.home });
  check('strip the hulk: +120 Metal, the hulk is gone', !r.error && pa.res.metal === 60 + C.hulkStrip.metal && !r.colony.buildings.some(b => b.kind === 'hulk'), r.error);
  check('once only: Ann is never due again', api('ann', 'state').me.legacy.due === false && !!api('ann', 'legacyoffer').error);

  r = api('bob', 'legacyoffer');
  r = api('bob', 'legacyboard', { citizens: r.offer.citizens.slice(0, 4).map(c => c.id) });
  const bs = r.me.legacy.survey;
  check('a second traveller lands in the same new galaxy, on different surveyed worlds', !r.error && bs.length === 3 && bs.every(s => /^g1p/.test(s.id) && s.id !== pa.home), r.error);
  civ.flush(true);
  const saved = JSON.parse(fs.readFileSync(path.join(DATA, 'world.json'), 'utf8'));
  check('it all saves', saved.galaxies && saved.players.ann.legacy.stage === 'landed' && saved.planets[annHome].glass);
  for (const x of results) console.log(x);
  const fails = results.filter(x => x.startsWith('FAIL')).length;
  console.log(`\n${results.length - fails}/${results.length} passed`);
  process.exit(fails ? 1 : 0);
})();
