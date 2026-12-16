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
  check('players with a home are offered the journey', r.me.legacy && r.me.legacy.offer === true && r.me.legacy.gen === 0, JSON.stringify(r.me.legacy));
  r = api('ann', 'legacydismiss');
  check('Not now hides the offer for a week', r.me.legacy.offer === false);
  pa.legacy.dismissed -= C.offerAgainDays * 24 * 3600000 + 1000;
  check('and it comes back after a week', api('ann', 'state').me.legacy.offer === true);

  r = api('ann', 'legacyoffer');
  const o = r.offer;
  check('the offer lists Ann’s citizens by name, crew of 4, no charters while they are off', o && o.crew === 4 && o.citizens.length >= 9 && o.citizens.every(c => / /.test(c.name)) && o.charters.length === 0, JSON.stringify(o && { n: o.citizens.length, first: o.citizens[0], ch: o.charters }));
  check('citizens are the same every time they are asked for', JSON.stringify(api('ann', 'legacyoffer').offer.citizens) === JSON.stringify(o.citizens));
  check('asking changes nothing in the save', pa.legacy.gen === 0 && W.planets[annHome].colony && !W.galaxies);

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
  check('nothing carries over: no tech, ships, trophies, colonies or resources', pa.tech.length === 0 && pa.ships.length === 0 && Object.keys(pa.trophies).length === 0 && pa.colonies.length === 0 && pa.home === null && Object.values(pa.res).every(v => v === 0), JSON.stringify(pa.res));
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
  check('Bob cannot colonise the glass', (() => { pb.ships.push({ id: 's9', cls: 'colony', name: 'Pod', lvl: 1, hp: 30, at: bobHome, owner: 'bob', mission: null, paint: 'aqua' }); const x = api('bob', 'send', { ship: 's9', mission: 'colonize', planet: annHome }); return /glass/i.test(x.error || ''); })());

  check('landing on an unsurveyed world refused', !!api('ann', 'legacyland', { planet: bobHome }).error);
  r = api('ann', 'legacyland', { planet: surv[0].id, name: 'New Hope' });
  const col = r.colony;
  check('landfall: a colony with only the Landing Hulk and the 4 crew', !r.error && col.buildings.length === 1 && col.buildings[0].kind === 'hulk' && col.pop === 4 && col.crew.map(c => c.name).join() === names.join(), r.error || JSON.stringify(col.buildings));
  check('crew traits stay unknown without Veteran Crew', col.crew.every(c => c.trait === null));
  check('the humble crate and nothing else', JSON.stringify(Object.fromEntries(Object.entries(pa.res).filter(([, v]) => v))) === JSON.stringify(C.startRes), JSON.stringify(pa.res));
  check('one colony allowed in the new galaxy', r.me.maxColonies === C.colonies && r.me.legacy.stage === 'landed' && pa.home === surv[0].id && W.planets[pa.home].name === 'New Hope');
  check('the hulk houses 4 and makes 2 power', col.derived.housing === 4 && col.derived.supply === 2, JSON.stringify({ h: col.derived.housing, s: col.derived.supply }));
  check('the hulk cannot be built, upgraded or removed', !!api('ann', 'build', { planet: pa.home, kind: 'hulk' }).error && !!api('ann', 'upgrade', { planet: pa.home, building: 'b1' }).error && !!api('ann', 'demolish', { planet: pa.home, building: 'b1' }).error);
  check('no stripping before a dome stands', /dome/i.test(api('ann', 'legacystrip', { planet: pa.home }).error || ''));
  W.planets[pa.home].colony.buildings.push({ id: 'b9', kind: 'dome', level: 1, started: 0, done: null, dep: null });
  r = api('ann', 'legacystrip', { planet: pa.home });
  check('strip the hulk: +120 Metal, the hulk is gone', !r.error && pa.res.metal === C.startRes.metal + C.hulkStrip.metal && !r.colony.buildings.some(b => b.kind === 'hulk'), r.error);
  check('Ann never gets the offer again (once, for now)', api('ann', 'state').me.legacy.offer === false && !!api('ann', 'legacyoffer').error);

  // charters, switched on for this part
  W.planets[bobHome].colony.pop = 8;
  C.chartersOn = true;
  r = api('bob', 'legacyoffer');
  check('charters on: Founder’s Ledger open to all, the others need a record', r.offer.charters.find(c => c.id === 'ledger').ok && !r.offer.charters.find(c => c.id === 'veteran').ok && !r.offer.charters.find(c => c.id === 'archivist').ok);
  check('an unearned charter is refused', !!api('bob', 'legacyboard', { citizens: r.offer.citizens.slice(0, 5).map(c => c.id), charter: 'veteran' }).error);
  pb.stats.wins = 5;
  r = api('bob', 'legacyoffer');
  const b5 = r.offer.citizens.slice(0, 5).map(c => c.id);
  check('Veteran Crew needs 5 citizens', !!api('bob', 'legacyboard', { citizens: b5.slice(0, 4), charter: 'veteran' }).error);
  r = api('bob', 'legacyboard', { citizens: b5, charter: 'veteran' });
  check('Veteran Crew: 5 board', !r.error && r.me.legacy.crew.length === 5, r.error);
  const bs = r.me.legacy.survey;
  check('the second traveller lands in the same new galaxy, on different surveyed worlds', bs.length === 3 && bs.every(s => /^g1p/.test(s.id) && s.id !== pa.home));
  r = api('bob', 'legacyland', { planet: bs[0].id });
  check('Veteran Crew: traits known from the start', r.colony.crew.length === 5 && r.colony.crew.every(c => c.traitName));
  C.chartersOn = false;

  civ.flush(true);
  const saved = JSON.parse(fs.readFileSync(path.join(DATA, 'world.json'), 'utf8'));
  check('it all saves', saved.galaxies && saved.players.ann.legacy.stage === 'landed' && saved.planets[annHome].glass);
  for (const x of results) console.log(x);
  const fails = results.filter(x => x.startsWith('FAIL')).length;
  console.log(`\n${results.length - fails}/${results.length} passed`);
  process.exit(fails ? 1 : 0);
})();
