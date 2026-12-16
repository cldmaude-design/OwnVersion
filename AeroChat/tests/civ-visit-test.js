// Star Colonies visit test (Stage C: walk a friend's colony, greet/shoo aliens for a small Money tip, daily limits, never harms anyone) on port 8797 with throwaway data.
process.env.PORT = '8797';
const path = require('path'), fs = require('fs'), http = require('http');
const DATA = path.join(__dirname, 'testdata-civvisit');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require('C:/Users/Fekre/aero-chat/server.js');
const civ = require('C:/Users/Fekre/aero-chat/civ.js');
const results = [];
const check = (n, c, x = '') => results.push(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`);
const post = (p, body) => new Promise(resolve => {
  const req = http.request({ host: '127.0.0.1', port: 8797, path: p, method: 'POST', headers: { 'Content-Type': 'application/json' } }, res => {
    let d = ''; res.on('data', c => d += c); res.on('end', () => { let j = null; try { j = JSON.parse(d); } catch {} resolve({ status: res.statusCode, body: j }); });
  });
  req.end(JSON.stringify(body));
});
const wait = ms => new Promise(r => setTimeout(r, ms));
async function user(name) {
  const r0 = await post('/login', { name, password: 'pw1234', create: true });
  const s = r0.body.session;
  http.get({ host: '127.0.0.1', port: 8797, path: '/events?s=' + s }, res => res.on('data', () => {})); // a live session needs its event stream
  await wait(250);
  return { s, api: (type, data = {}) => post('/api', { s, type, ...data }) };
}

(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const W = civ._world(), C = civ._cfg.visit;
  const A = await user('Astra'), B = await user('Bolt'), Cc = await user('Comet');
  let r = await A.api('civ.found', { ptype: 'lush', name: 'Astraville' }); const home = r.body.colony.planet.id;
  r = await B.api('civ.found', { ptype: 'ocean', name: 'Boltburg' });
  const pa = W.players[Object.keys(W.players).find(k => W.players[k].name === 'Astra')];
  const pb = W.players[Object.keys(W.players).find(k => W.players[k].name === 'Bolt')];
  const colBefore = JSON.stringify(W.planets[home].colony.buildings), popBefore = W.planets[home].colony.pop;
  r = await A.api('civ.visit', { planet: home });
  check('cannot visit your own colony', r.status === 400, JSON.stringify(r.body));
  const aMoney0 = pa.res.money, bMoney0 = pb.res.money;
  r = await B.api('civ.visit', { planet: home });
  const v = r.body && r.body.visit;
  check('visit starts, not greeted yet, no aliens', v && v.greeted === false && !v.aliens, JSON.stringify(v));
  check('host gets a tourist tip', pa.res.money === aMoney0 + C.hostMoney, `${aMoney0} -> ${pa.res.money}`);
  check('host gets a log line', pa.log[0] && /Bolt/.test(pa.log[0].text) && pa.log[0].icon === '🎩', JSON.stringify(pa.log[0]));
  r = await B.api('civ.visit', { planet: home });
  check('second visit same day: no new tip', pa.res.money === aMoney0 + C.hostMoney);
  r = await Cc.api('civ.greet', { planet: home });
  check('greet without a visit refused', r.status === 400);
  r = await B.api('civ.greet', { planet: home });
  check('shaking hands pays Money', r.body && r.body.got.money === C.greetMoney && pb.res.money === bMoney0 + C.greetMoney && r.body.visit.greeted, JSON.stringify(r.body));
  r = await B.api('civ.greet', { planet: home });
  check('only once per colony per day', r.status === 400);
  // talk / flirt / slap
  r = await B.api('civ.emote', { planet: home, kind: 'say', text: 'hi' });
  check('emote needs you to be walking there', r.status === 400);
  await B.api('civ.walk', { planet: home, f: .4, d: 100 });
  r = await B.api('civ.emote', { planet: home, kind: 'say', text: '  Hello <b>there</b>  ' });
  check('say works', r.status === 200, JSON.stringify(r.body));
  await wait(900);
  r = await B.api('civ.emote', { planet: home, kind: 'flirt', to: 'astra' });
  check('flirt with the owner works', r.status === 200, JSON.stringify(r.body));
  r = await B.api('civ.emote', { planet: home, kind: 'slap', to: 'astra' });
  check('too fast refused', r.status === 429);
  await wait(900);
  r = await B.api('civ.emote', { planet: home, kind: 'slap', to: 'comet' });
  check('slapping someone not there refused', r.status === 400);
  r = await B.api('civ.emote', { planet: home, kind: 'slap' });
  check('slap needs a target', r.status === 400);
  r = await B.api('civ.emote', { planet: home, kind: 'kiss', to: 'astra' });
  check('unknown emote refused', r.status === 400);
  r = await A.api('civ.emote', { planet: home, kind: 'slap', to: 'bolt' });
  check('owner can slap a visitor back', r.status === 200, JSON.stringify(r.body));
  check('host colony unharmed', JSON.stringify(W.planets[home].colony.buildings) === colBefore && W.planets[home].colony.pop >= popBefore);
  // tomorrow: greet again
  pb.visits[home].day = 'yesterday';
  r = await B.api('civ.visit', { planet: home });
  check('next day: can greet again + host tipped again', r.body.visit.greeted === false && pa.res.money === aMoney0 + 2 * C.hostMoney);
  pb.visitPay.got = C.dailyCap - 1;
  r = await B.api('civ.greet', { planet: home });
  check('daily cap trims the tip', r.body.got.money === 1, JSON.stringify(r.body.got));
  r = await B.api('civ.visit', { planet: 'nope' });
  check('unknown planet refused', r.status === 404);
  // the page has the walk layer
  const ui = fs.readFileSync(path.join(__dirname, '..', 'public', 'civ-ui.js'), 'utf8');
  check('page calls civ.visit + greet + walk + emote', ['visit', 'greet', 'walk', 'emote'].every(k => ui.includes(`'civ.${k}'`)) && !ui.includes('cv-wander'));
  console.log(results.join('\n'));
  const fails = results.filter(x => x.startsWith('FAIL')).length;
  console.log(`\n${results.length - fails}/${results.length} passed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
