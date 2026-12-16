// The Inherited World, demo part B (WORLD-PLAN §6, §7, §10, §12.4): one tribe, the Hesh Collective. The scout, being ignored
// until Small Town or a held site, the delegation (gift, demand, threat -> opening standing), named standing reasons, their own
// growth (power + towns), trade, gifts, tribute demands, border raids, and the border effect (+Food, -tax). Port 8786, throwaway data.
process.env.PORT = '8786';
const path = require('path'), fs = require('fs');
const DATA = path.join(__dirname, 'testdata-civtribe');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require(path.join(__dirname, '..', 'server.js'));
const civ = require(path.join(__dirname, '..', 'civ.js'));
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
const api = (k, type, data = {}) => civ.api(k, k[0].toUpperCase() + k.slice(1), { type: 'civ.' + type, ...data });
const MIN = 60000, H = 3600000;

(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const W = civ._world(), T = civ._cfg.world.tribe;
  api('ann', 'found', { ptype: 'lush', name: 'Annhome' });
  const pa = W.players.ann;
  pa.made = Date.now() - 10 * H;
  civ._setHarrow(Date.now() - 1000);
  api('ann', 'legacyboard', { citizens: api('ann', 'legacyoffer').offer.citizens.slice(0, 4).map(c => c.id) });
  api('ann', 'legacyland', { planet: pa.legacy.survey[0], name: 'New Hope' });
  let r = api('ann', 'world');
  const tr = pa.world.tribe;
  check('landing: the tribe exists, unknown, not yet scouted', !r.error && tr && r.world.tribe.state === 'unknown' && !r.world.tribe.met && r.world.tribe.name === 'Hesh Collective', r.error);
  check('the saved world keeps the nearest capital (no second map build)', !!pa.world.tcap && tr.cap.u === pa.world.tcap.u);
  check('they start at Age 2 (Forge)', r.world.tribe.age === 2 && r.world.tribe.ageName === 'Forge', r.world.tribe.ageName);
  check('they start stronger than you', r.world.tribe.power > r.world.tribe.yourPower * 3);
  check('nothing to answer yet', !!api('ann', 'tribe', { act: 'contact', pick: 0 }).error && /not met/.test(api('ann', 'tribe', { act: 'trade', offer: 'metal' }).error || ''));

  // the scout
  tr.scoutAt = Date.now() - 1;
  r = api('ann', 'world');
  check('the scout watches from the ridge, then a log line', r.world.tribe.state === 'scouted' && r.world.tribe.scout && pa.log.some(l => /watched your landing/.test(l.text)));
  check('the scout stands a little way off, toward their land', Math.hypot(((r.world.tribe.scout.u - pa.world.landing.u + 1.5) % 1) - .5, r.world.tribe.scout.v - pa.world.landing.v) < 0.05);

  // they grow on their own
  const p0 = r.world.tribe.power;
  tr.born -= 10 * H;
  r = api('ann', 'world');
  check('their power compounds over time', r.world.tribe.power > p0 * 1.3, `${p0} -> ${r.world.tribe.power}`);
  tr.nextTown = Date.now() - 1;
  r = api('ann', 'world');
  check('they found a town at a scored site', tr.towns.length === 1 && r.world.tribe.towns.length === 1);
  const ti = tr.towns[0];
  check('their town is not your land, and you cannot send an explorer there', !pa.world.claimed.includes(ti) && /live there/.test(api('ann', 'worldexplore', { site: ti }).error || ''));
  check('their town is near their own land', Math.min(...[tr.cap].map(c => Math.hypot(((pa.world.sites[ti].u - c.u + 1.5) % 1) - .5, (pa.world.sites[ti].v - c.v) * .5))) <= T.hop + 1e-6);
  for (let k = 0; k < 10; k++) { tr.nextTown = Date.now() - 1; api('ann', 'world'); }
  check('they keep growing, up to a limit', tr.towns.length > 1 && tr.towns.length <= T.maxTowns, String(tr.towns.length));
  const dHome = i => Math.hypot(((pa.world.sites[i].u - pa.world.landing.u + 1.5) % 1) - .5, (pa.world.sites[i].v - pa.world.landing.v) * .5);
  check('they never settle on your doorstep', tr.towns.every(i => dHome(i) >= T.gapHome - 1e-6));

  // ignored until noticed
  check('Bare Bones, no held site: they ignore you', !tr.noticedAt && !tr.contact && r.world.tribe.state === 'scouted');
  const near = r.world.sites.filter(s => !s.tribe).sort((a, b) => a.dist - b.dist)[0];
  pa.world.claimed.push(near.i);
  r = api('ann', 'world');
  check('holding a site gets you noticed: a delegation is coming', tr.noticedAt && r.world.tribe.state === 'coming' && r.world.tribe.contactAt > Date.now() && pa.log.some(l => /coming to see who you are/.test(l.text)));
  tr.contact.at = Date.now() - 1;
  r = api('ann', 'world');
  check('the delegation is at the gate: gift first', r.world.tribe.state === 'contact' && r.world.tribe.contact.kind === 'gift' && r.world.tribe.contact.picks.length === 3);
  check('a bad answer refused', !!api('ann', 'tribe', { act: 'contact', pick: 7 }).error);
  const food0 = pa.res.food;
  r = api('ann', 'tribe', { act: 'contact', pick: 0 });
  check('accepting the gift: Food arrives, then the demand', !r.error && pa.res.food === food0 + 30 && r.world.tribe.contact.kind === 'demand', r.error);
  const metal0 = pa.res.metal;
  r = api('ann', 'tribe', { act: 'contact', pick: 0 });
  check('meeting the demand pays 25 Metal, then the threat', pa.res.metal === metal0 - 25 && r.world.tribe.contact.kind === 'threat');
  r = api('ann', 'tribe', { act: 'contact', pick: 2 });
  check('after three answers they are met', r.world.tribe.met && r.world.tribe.state === 'met' && tr.contact.stage === 'done');
  const rs = r.world.tribe.reasons, txt = rs.map(x => x.text).join(' | ');
  check('standing has named reasons', /alien/.test(txt) && /Accepted their gift/.test(txt) && /Met their first demand/.test(txt) && /Threatened them back/.test(txt), txt);
  check('standing = the sum of the reasons', r.world.tribe.standing === rs.reduce((a, x) => a + x.val, 0), String(r.world.tribe.standing));
  check('a log line gives the opening standing', pa.log.some(l => /opening standing/.test(l.text)));

  // a different player who refuses everything starts colder
  api('bob', 'found', { ptype: 'desert', name: 'Bobland' });
  const pb = W.players.bob; pb.made = Date.now() - 10 * H;
  api('bob', 'legacyboard', { citizens: api('bob', 'legacyoffer').offer.citizens.slice(0, 4).map(c => c.id) });
  api('bob', 'legacyland', { planet: pb.legacy.survey[0], name: 'Hardrock' });
  api('bob', 'world');
  const bcol = W.planets[pb.home].colony; let n = 900;
  for (const k of ['dome', 'farm', 'solar', 'storage', 'dome']) bcol.buildings.push({ id: 'b' + (++n), kind: k, level: 1, done: null, started: Date.now(), dep: null });
  bcol.pop = 10; pb.world.claimed.push(api('bob', 'world').world.sites.sort((a, b) => a.dist - b.dist)[0].i);
  r = api('bob', 'world');
  check('a Small Town gets noticed too', pb.world.tier === 1 && pb.world.tribe.noticedAt);
  pb.world.tribe.contact.at = Date.now() - 1; api('bob', 'world');
  api('bob', 'tribe', { act: 'contact', pick: 2 }); api('bob', 'tribe', { act: 'contact', pick: 2 }); r = api('bob', 'tribe', { act: 'contact', pick: 2 });
  check('refusing everything: a cold opening', r.world.tribe.standing <= -40, String(r.world.tribe.standing));
  check('the warm player stands higher than the cold one', api('ann', 'world').world.tribe.standing > r.world.tribe.standing + 20);

  // trade + gifts
  r = api('ann', 'world');
  const o = r.world.tribe.offers.find(x => x.id === 'metal');
  pa.res.metal = 500; pa.res.food = 500;
  const f1 = pa.res.food, s1 = r.world.tribe.standing;
  r = api('ann', 'tribe', { act: 'trade', offer: 'metal' });
  check('trade: Metal for Food at their rate', !r.error && pa.res.metal === 480 && pa.res.food === f1 + o.get.food, r.error);
  check('trading fairly raises standing', r.world.tribe.standing > s1 && /Trades fairly/.test(r.world.tribe.reasons.map(x => x.text).join()));
  for (let k = 0; k < 5; k++) api('ann', 'tribe', { act: 'trade', offer: 'metal' });
  check('only so many trades an hour', /gone home/.test(api('ann', 'tribe', { act: 'trade', offer: 'metal' }).error || ''));
  const s2 = api('ann', 'world').world.tribe.standing;
  r = api('ann', 'tribe', { act: 'gift', res: 'food' });
  check('a gift raises standing', !r.error && r.world.tribe.standing === s2 + T.giftStanding, `${s2} -> ${r.world.tribe.standing}`);
  for (let k = 0; k < 10; k++) api('ann', 'tribe', { act: 'gift', res: 'food' });
  check('gifts stop counting past a cap', api('ann', 'world').world.tribe.reasons.find(x => x.id === 'gift').val <= 30);
  check('the cold player cannot trade', /won’t trade/.test(api('bob', 'tribe', { act: 'trade', offer: 'metal' }).error || ''));

  // tribute
  const tb = pb.world.tribe;
  tb.nextTribute = Date.now() - 1;
  r = api('bob', 'world');
  check('stronger and not friends: they ask for tribute', !!r.world.tribe.tribute && r.world.tribe.tribute.due > Date.now() && pb.log.some(l => /ask for tribute/.test(l.text)));
  pb.res.metal = 300;
  const m2 = pb.res.metal, st2 = r.world.tribe.standing, amt = r.world.tribe.tribute.amt;
  r = api('bob', 'tribe', { act: 'tribute', pay: true });
  check('paying tribute: costs it, raises standing', !r.error && pb.res.metal === m2 - (amt.metal || 0) && r.world.tribe.standing > st2 && !r.world.tribe.tribute, r.error);
  tb.nextTribute = Date.now() - 1; api('bob', 'world');
  check('the next demand asks for more', (tb.tribute.amt.food || tb.tribute.amt.metal) > (amt.metal || amt.food));
  tb.tribute.due = Date.now() - 1;
  r = api('bob', 'world');
  check('letting it run out counts as refusing, and leaves a grudge', !tb.tribute && tb.grudgeAt && /Ignored a tribute/.test(r.world.tribe.reasons.map(x => x.text).join()));

  // raids
  check('low standing + a grudge: a raid is coming, with a warning', !!(r.world.tribe.raid || (tb.nextRaid = 0, api('bob', 'world').world.tribe.raid)) && pb.log.some(l => /raiding party/.test(l.text)));
  pb.res.food = 200; pb.res.metal = 200; pb.res.minerals = 200;
  r = api('bob', 'tribe', { act: 'payoff' });
  check('paying them off turns the raid back', !r.error && !r.world.tribe.raid && pb.res.food === 200 - T.payoff.food && pb.res.metal === 200 - T.payoff.metal, r.error);
  tb.nextRaid = 0; tb.grudgeAt = Date.now(); tribeMods(tb);
  r = api('bob', 'world');
  check('another raid gathers', !!r.world.tribe.raid && r.world.tribe.raid.str > r.world.tribe.raid.defense);
  const before = { ...pb.res };
  tb.raid.at = Date.now() - 1;
  r = api('bob', 'world');
  check('the raid lands: your defense does not hold, they take a share', !tb.raid && pb.res.food < before.food && pb.res.metal < before.metal && pb.log.some(l => /raided Hardrock/.test(l.text)));
  check('a raid settles their grudge a little', /Took what they felt/.test(r.world.tribe.reasons.map(x => x.text).join()) && !tb.grudgeAt);
  check('no new raid right after one', (tb.nextRaid = Math.max(tb.nextRaid, Date.now() + 1000), !api('bob', 'world').world.tribe.raid));
  // a defended colony holds
  tb.nextRaid = 0; tb.grudgeAt = Date.now(); api('bob', 'world');
  if (tb.raid) {
    tb.raid.str = 5; tb.raid.at = Date.now() - 1;
    const f3 = pb.res.food; api('bob', 'world');
    check('a raid weaker than your defense turns back, nothing taken', pb.res.food === f3 && pb.log.some(l => /turned back/.test(l.text)));
  } else check('a raid weaker than your defense turns back, nothing taken', false, 'no raid');
  check('a friendly player is never raided', (tr.nextRaid = 0, !api('ann', 'world').world.tribe.raid));

  // the border
  const hc = W.planets[pa.home].colony;
  const ratesOf = () => civ.api('ann', 'Ann', { type: 'civ.colony', planet: pa.home }).colony;
  tr.towns = []; tr.nextTown = Date.now() + H;
  api('ann', 'world');
  const money0 = civ._moneyPerHour('ann');
  check('no shared border yet', !tr.border, JSON.stringify({ towns: tr.towns.map(i => pa.world.sites[i]), next: tr.nextTown - Date.now(), cap: tr.cap, land: pa.world.landing, held: pa.world.claimed.map(i => pa.world.sites[i]) }));
  // put one of their towns right next to your held site
  const held = pa.world.sites[pa.world.claimed[0]];
  const j = pa.world.sites.findIndex((s, i) => i !== pa.world.claimed[0] && Math.hypot(((s.u - held.u + 1.5) % 1) - .5, (s.v - held.v) * .5) <= T.borderSite);
  if (j >= 0) tr.towns.push(j); else tr.cap = { u: held.u, v: held.v };
  r = api('ann', 'world');
  check('their land touches yours: border flagged, a log line says what it means', tr.border && r.world.tribe.border && pa.log.some(l => /touches Hesh Collective land/.test(l.text)));
  check('borders touched is a named reason', /borders touched/.test(r.world.tribe.reasons.map(x => x.text).join()));
  const money1 = civ._moneyPerHour('ann');
  check('bordering them cuts your tax', hc.pop > 0 ? money1 < money0 : true, `${money0} -> ${money1}`);
  check('bordering them brings Food', (() => { const v = ratesOf(); return !v || !v.rates || (v.rates.food || 0) >= T.borderFood; })());

  // saves + an old (pre-part-B) world gets a tribe on first look
  check('the saved world stays small', JSON.stringify(pa.world).length < 24000, JSON.stringify(pa.world).length + ' bytes');
  delete pb.world.tribe; delete pb.world.tcap;
  r = api('bob', 'world');
  check('a world saved before part B gets its tribe on first look', !r.error && pb.world.tribe && pb.world.tribe.cap && r.world.tribe.name === 'Hesh Collective');

  civ.flush && civ.flush();
  for (const l of results) console.log(l);
  const bad = results.filter(l => l.startsWith('FAIL')).length;
  console.log(`\n${results.length - bad}/${results.length} passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('CRASH ' + e.stack); process.exit(1); });

function tribeMods(tb) { tb.mods.forEach(m => { if (m.val > 0) m.val = 0; }); } // make sure standing stays low for the next raid
