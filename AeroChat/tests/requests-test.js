// Requests room: members' posts wait for the admin (approve / deny / withdraw); the admin posts freely. Run: node tests/requests-test.js (port 8816)
process.env.PORT = '8816';
process.env.AEROCHAT_TEST_SIGNUP = '1';
process.env.AEROCHAT_ADMIN = 'zed';
const http = require('http'), fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'testdata-requests');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require('../server.js');
const P = 8816;
let failN = 0;
const check = (name, cond, extra = '') => { if (!cond) failN++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + extra)); };
function req(method, p, body) {
  return new Promise(res => {
    const data = body ? JSON.stringify(body) : null;
    const r = http.request({ host: '127.0.0.1', port: P, method, path: p, headers: { Host: `127.0.0.1:${P}`, 'Content-Type': 'application/json', ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}) } }, x => {
      const ch = []; x.on('data', d => ch.push(d)); x.on('end', () => { let j = null; try { j = JSON.parse(Buffer.concat(ch)); } catch {} res({ code: x.statusCode, body: j }); });
    });
    r.on('error', e => res({ code: 0, text: String(e) }));
    if (data) r.write(data); r.end();
  });
}
function events(token) {
  const got = [];
  return new Promise(res => {
    const r = http.get({ host: '127.0.0.1', port: P, path: '/events?s=' + token, headers: { Host: `127.0.0.1:${P}` } }, x => {
      x.setEncoding('utf8'); let buf = '';
      x.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\n\n')) >= 0) { const blk = buf.slice(0, i); buf = buf.slice(i + 2); const m = blk.match(/event: (\w+)\ndata: (.*)/); if (m) got.push([m[1], JSON.parse(m[2])]); } });
      setTimeout(() => res({ r, got }), 150);
    });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const last = (es, ev, f = () => true) => es.got.filter(e => e[0] === ev && f(e[1])).pop();
(async () => {
  await chat.start({ dataDir: DATA, log: () => {} });
  const mk = async n => (await req('POST', '/login', { name: n, password: 'pass1234', create: true })).body.session;
  const z = await mk('Zed'), u = await mk('Ulla'), v = await mk('Vik');
  const ez = await events(z), eu = await events(u), ev = await events(v);
  const api = (s, type, x) => req('POST', '/api', { s, type, ...x });
  await wait(150);
  const rq = es => ((last(es, 'rooms') || [0, { list: [] }])[1].list.find(r => r.name === 'Requests')) || null;
  check('Requests room is built in', !!rq(eu));
  check('it can’t be deleted', (await api(z, 'admin', { action: 'delroom', room: 'Requests' })).code === 400);
  await api(u, 'room', { room: 'Requests' }); await api(v, 'room', { room: 'Requests' });
  await wait(150);
  check('room has its topic', /approves/.test(last(eu, 'room')[1].topic));
  const p1 = await api(u, 'say', { text: 'please add a dark mode' });
  check('member post is held', p1.code === 200 && p1.body.pending === true);
  await wait(200);
  check('author sees it as waiting', !!last(eu, 'msg', d => d.pending && d.text === 'please add a dark mode'));
  check('others don’t see it', !last(ev, 'msg', d => d.text === 'please add a dark mode'));
  check('admin (elsewhere) gets a heads-up', !!last(ez, 'toast', d => /New request from Ulla/.test(d.text)));
  check('admin sees ⏳1 on the room', rq(ez).pending === 1 && !rq(eu).pending);
  await api(z, 'room', { room: 'Requests' });
  await wait(150);
  const zr = last(ez, 'room', d => d.room === 'Requests')[1];
  check('admin entering sees the waiting post', zr.pending.length === 1);
  check('a member entering sees only their own', (await api(v, 'room', { room: 'Lobby' }), await api(v, 'room', { room: 'Requests' }), await wait(150), last(ev, 'room', d => d.room === 'Requests')[1].pending.length === 0));
  const id1 = zr.pending[0].id;
  check('members can’t approve', (await api(v, 'request', { id: id1, act: 'approve' })).code === 403);
  check('others can’t withdraw it', (await api(v, 'request', { id: id1, act: 'withdraw' })).code === 403);
  check('members can’t start polls here', (await api(u, 'poll', { text: 'Q | a | b' })).code === 403);
  check('admin approves', (await api(z, 'request', { id: id1, act: 'approve' })).code === 200);
  await wait(200);
  check('approved post reaches everyone', !!last(ev, 'msg', d => !d.pending && d.approved && d.text === 'please add a dark mode'));
  check('author is told + waiting line dropped', !!last(eu, 'toast', d => /approved your request/.test(d.text)) && !!last(eu, 'reqdone', d => d.id === id1));
  check('can’t handle it twice', (await api(z, 'request', { id: id1, act: 'deny' })).code === 404);
  await api(u, 'say', { text: 'give me 1 million bubbles' });
  await wait(150);
  const id2 = last(eu, 'msg', d => d.pending && /million/.test(d.text))[1].id;
  check('admin denies', (await api(z, 'request', { id: id2, act: 'deny' })).code === 200);
  await wait(150);
  check('denied post never shows to others', !last(ev, 'msg', d => /million/.test(d.text)));
  check('author is told it was turned down', !!last(eu, 'toast', d => /turned down/.test(d.text)));
  await api(u, 'say', { text: 'never mind this' });
  await wait(150);
  const id3 = last(eu, 'msg', d => d.pending && /never mind/.test(d.text))[1].id;
  check('author withdraws their own', (await api(u, 'request', { id: id3, act: 'withdraw' })).code === 200);
  const free = await api(z, 'say', { text: 'admin note: dark mode is coming' });
  await wait(150);
  check('admin posts straight away', free.code < 300 && !!last(ev, 'msg', d => /dark mode is coming/.test(d.text) && !d.pending));
  for (let i = 0; i < 5; i++) await api(v, 'say', { text: 'req ' + i });
  check('max 5 waiting per person', (await api(v, 'say', { text: 'req 6' })).code === 429);
  console.log(failN ? `${failN} FAILED` : 'all requests checks passed');
  process.exit(failN ? 1 : 0);
})();
