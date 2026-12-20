// Stage 35: Edible's My Little Galaxy refund and the note only Edible sees. Run: node tests/gxrefund-test.js (own port 8841, throwaway data dir)
process.env.PORT = '8841';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const http = require('http'), fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'testdata-gxrefund');
fs.rmSync(DATA, { recursive: true, force: true });
fs.mkdirSync(DATA, { recursive: true }); fs.writeFileSync(path.join(DATA, 'admin.json'), JSON.stringify({ shelf: { galaxy: false } })); // buying galaxy items needs My Galaxy unshelved
require('../whatsnew')[0].at = Date.now() + 864e5; // the note counts as newer than these test accounts
const chat = require('../server.js');
const P = 8841;
let failN = 0;
const check = (name, cond, extra = '') => { if (!cond) failN++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + extra)); };
function req(method, p, body, raw) {
  return new Promise(res => {
    const data = raw || (body ? JSON.stringify(body) : null);
    const r = http.request({ host: '127.0.0.1', port: P, method, path: p, headers: { Host: `127.0.0.1:${P}`, 'Content-Type': 'application/json', ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}) } }, x => {
      const ch = []; x.on('data', d => ch.push(d)); x.on('end', () => { const b = Buffer.concat(ch); let j = null; try { j = JSON.parse(b); } catch {} res({ code: x.statusCode, body: j, buf: b, headers: x.headers }); });
    });
    r.on('error', e => res({ code: 0, text: String(e) }));
    if (data) r.write(data); r.end();
  });
}
function events(token) {
  const got = [];
  return new Promise(res => {
    const r = http.get({ host: '127.0.0.1', port: P, path: '/events?s=' + token, headers: { Host: `127.0.0.1:${P}` } }, x => {
      x.setEncoding('utf8');
      x.on('data', d => { for (const m of d.matchAll(/event: (\w+)\ndata: (.*)\n/g)) got.push([m[1], JSON.parse(m[2])]); });
      setTimeout(() => res({ r, got }), 150);
    });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const mk = async n => (await req('POST', '/login', { name: n, password: 'pass1234', create: true })).body.session;
  const ed = await mk('Edible'), ot = await mk('Other');
  const accE = chat._accounts.get('edible'), accO = chat._accounts.get('other');
  let e1 = await events(ed), o1 = await events(ot);
  for (const s of [ed, ot]) { const r = await req('POST', '/api', { s, type: 'buy', item: 'planet:bubble' }); check('bought a planet (80)', r.code === 200 && r.body.eco.points === 20, JSON.stringify(r.body)); }
  let r = await req('POST', '/api', { s: ed, type: 'buy', item: 'deco:stardust' }); // 60 more would be too much: 20 left
  accE.eco.points = 500; await req('POST', '/api', { s: ed, type: 'buy', item: 'upgrade:orbits' }); accE.eco.points = 20; // + a 100 More Orbits level
  // as on live: the refund runs at the first sign-in after the update, for an account that already bought things
  delete accE.eco.refunds; delete accE.eco.gxRefund; delete accO.eco.refunds; accE.created = accO.created = Date.parse('2026-12-01T00:00:00Z'); // older accounts, like on live: a note is only for accounts made before it
  e1.r.destroy(); o1.r.destroy(); await wait(100);
  e1 = await events(ed); o1 = await events(ot);
  const h = e1.got.find(e => e[0] === 'hello')[1], ho = o1.got.find(e => e[0] === 'hello')[1];
  const note = (h.whatsNew || []).find(n => n.id === 'gxrefund35-1');
  check('Edible gets back 80 + 100 = 180 Bubbles', accE.eco.points === 200 && accE.eco.gxRefund === 180, accE.eco.points + ' ' + accE.eco.gxRefund);
  check('Edible keeps the items for now', accE.eco.owned.includes('planet:bubble') && accE.eco.galaxy.orbits === 2);
  check('Edible gets the note with the amount', note && /180 Bubbles/.test(note.points[0]), JSON.stringify(note));
  check('Other gets no note and no refund', !(ho.whatsNew || []).some(n => n.id === 'gxrefund35-1') && accO.eco.points === 20 && !accO.eco.gxRefund);
  e1.r.destroy(); await wait(100);
  await events(ed);
  check('no second refund on the next sign-in', accE.eco.points === 200, accE.eco.points);
  console.log(failN ? `${failN} FAILED` : 'ALL PASS');
  process.exit(failN ? 1 : 0);
})();
