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
  check('visit gives an encounter', v && v.aliens.length === C.aliens && v.aliens.every(a => a.f && !a.done), JSON.stringify(v));
  check('host gets a tourist tip', pa.res.money === aMoney0 + C.hostMoney, `${aMoney0} -> ${pa.res.money}`);
  check('host gets a log line', pa.log[0] && /Bolt/.test(pa.log[0].text) && pa.log[0].icon === '🎩', JSON.stringify(pa.log[0]));
  r = await B.api('civ.visit', { planet: home });
  check('second visit same day: same encounter, no new tip', JSON.stringify(r.body.visit.aliens) === JSON.stringify(v.aliens) && pa.res.money === aMoney0 + C.hostMoney);
  r = await B.api('civ.encounter', { planet: home, alien: 0, action: 'greet' });
  check('greet pays Money', r.body && r.body.got.money === C.greetMoney && pb.res.money === bMoney0 + C.greetMoney, JSON.stringify(r.body && r.body.got));
  check('greeted alien is done', r.body.visit.aliens[0].done && !r.body.visit.aliens[1].done);
  r = await B.api('civ.encounter', { planet: home, alien: 0, action: 'greet' });
  check('same alien twice refused', r.status === 400);
  const food0 = pb.res.food;
  r = await B.api('civ.encounter', { planet: home, alien: 1, action: 'shoo' });
  check('shoo pays Money + food', r.body.got.money === C.shooMoney && r.body.got.food === C.shooFood && pb.res.food === food0 + C.shooFood, JSON.stringify(r.body.got));
  r = await B.api('civ.encounter', { planet: home, alien: 2, action: 'zap' });
  check('unknown action refused', r.status === 400);
  r = await B.api('civ.encounter', { planet: home, alien: 9, action: 'greet' });
  check('bad alien refused', r.status === 404);
  r = await Cc.api('civ.encounter', { planet: home, alien: 2, action: 'greet' });
  check('encounter without a visit refused', r.status === 400);
  check('host colony unharmed', JSON.stringify(W.planets[home].colony.buildings) === colBefore && W.planets[home].colony.pop >= popBefore);
  // daily cap
  pb.visitPay.got = C.dailyCap - 1;
  r = await B.api('civ.encounter', { planet: home, alien: 2, action: 'greet' });
  check('daily cap trims the tip', r.body.got.money === 1 && r.body.visit.paidToday === C.dailyCap, JSON.stringify(r.body.got));
  // tomorrow: a fresh encounter
  pb.visits[home].day = 'yesterday';
  r = await B.api('civ.visit', { planet: home });
  check('next day brings new aliens', r.body.visit.aliens.every(a => !a.done) && pa.res.money === aMoney0 + 2 * C.hostMoney);
  r = await B.api('civ.visit', { planet: 'nope' });
  check('unknown planet refused', r.status === 404);
  // the page has the walk layer
  const ui = fs.readFileSync(path.join(__dirname, '..', 'public', 'civ-ui.js'), 'utf8');
  check('page calls civ.visit + civ.encounter', /'civ\.visit'/.test(ui) && /'civ\.encounter'/.test(ui));
  console.log(results.join('\n'));
  const fails = results.filter(x => x.startsWith('FAIL')).length;
  console.log(`\n${results.length - fails}/${results.length} passed`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
