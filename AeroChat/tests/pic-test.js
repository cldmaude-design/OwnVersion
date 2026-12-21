// ChrisChat: pictures in rooms, DMs and groups (POST /pic, GET /pic/<id>). Run: node tests/pic-test.js (own port 8817, throwaway data dir)
process.env.PORT = '8817';
process.env.AEROCHAT_TEST_SIGNUP = '1';
const http = require('http'), fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'testdata-pic');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require('../server.js');
const P = 8817;
let failN = 0;
const check = (name, cond, extra = '') => { if (!cond) failN++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + extra)); };
function req(method, p, body, raw, type) {
  return new Promise(res => {
    const data = raw || (body ? JSON.stringify(body) : null);
    const r = http.request({ host: '127.0.0.1', port: P, method, path: p, headers: { Host: `127.0.0.1:${P}`, 'Content-Type': type || 'application/json', ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}) } }, x => {
      const ch = []; x.on('data', d => ch.push(d)); x.on('end', () => { const b = Buffer.concat(ch); let j = null; try { j = JSON.parse(b); } catch {} res({ code: x.statusCode, body: j, buf: b, headers: x.headers }); });
    });
    r.on('error', e => res({ code: 0, text: String(e) }));
    if (data) r.write(data); r.end();
  });
}
function events(token) {
  const got = [];
  return new Promise(res => {
    http.get({ host: '127.0.0.1', port: P, path: '/events?s=' + token, headers: { Host: `127.0.0.1:${P}` } }, x => {
      x.setEncoding('utf8');
      x.on('data', d => { for (const m of d.matchAll(/event: (\w+)\ndata: (.*)\n/g)) got.push([m[1], JSON.parse(m[2])]); });
      setTimeout(() => res({ got }), 150);
    });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
// a real 1x1 PNG
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const api = (s, type, d) => req('POST', '/api', { s, type, ...d });
const up = (s, q, buf = PNG) => req('POST', `/pic?s=${s}&${q}`, null, buf, 'image/png');
const picFile = id => path.join(DATA, 'pics', id);

(async () => {
  const srv = await chat.start({ dataDir: DATA, log: () => {} });
  const mk = async n => (await req('POST', '/login', { name: n, password: 'pass1234', create: true })).body.session;
  const a = await mk('Alpha'), b = await mk('Bravo'), c = await mk('Charlie');
  const ea = await events(a), eb = await events(b), ec = await events(c);
  await wait(100);
  const roomOf = s => [...chat._sessions.values()].find(x => x.res && chat._sessions.get(s) === x).room;
  const lobby = roomOf(a);
  check('everyone starts in a room', !!lobby && roomOf(b) === lobby, lobby);

  // ---- room ----
  let r = await up(a, 'room=' + encodeURIComponent(lobby) + '&w=640&h=480');
  check('room picture sent', r.code === 200 && /^[0-9a-f]{24}$/.test(r.body.id), r.code + ' ' + r.buf);
  const rid = r.body && r.body.id;
  await wait(100);
  const msg = eb.got.find(e => e[0] === 'msg' && e[1].pic);
  check('room hears it with size', msg && msg[1].pic.id === rid && msg[1].pic.w === 640 && msg[1].pic.h === 480 && msg[1].from === 'Alpha', JSON.stringify(msg));
  check('saved on disk', fs.existsSync(picFile(rid)));
  r = await req('GET', `/pic/${rid}?s=${b}`);
  check('room member can see it', r.code === 200 && r.headers['content-type'] === 'image/png' && r.buf.equals(PNG), r.code);
  check('served safely', r.headers['x-content-type-options'] === 'nosniff' && /sandbox/.test(r.headers['content-security-policy'] || ''));
  r = await req('GET', `/pic/${rid}`);
  check('signed-off cannot see it', r.code === 404);
  r = await up(a, 'room=NoSuchRoom');
  check('room you are not in refused', r.code === 403, r.code);
  r = await up(a, 'room=Requests');
  check('Requests room refused', r.code === 403 || r.code === 400, r.code);
  r = await up(a, 'room=' + encodeURIComponent(lobby), Buffer.from('<html><script>alert(1)</script></html>'.padEnd(200)));
  check('not a picture refused', r.code === 415, r.code);
  r = await req('POST', `/pic?s=${a}&room=${encodeURIComponent(lobby)}`, null, Buffer.alloc(11 * 1024 * 1024), 'image/png');
  check('over 10 MB refused', r.code === 413, r.code);
  r = await api(a, 'msgact', { act: 'edit', id: msg && msg[1].id, text: 'x' });
  check('picture cannot be edited', r.code === 403, r.code);
  r = await api(a, 'msgact', { act: 'del', id: msg && msg[1].id });
  check('delete ok', r.code === 200 || r.code === 204, r.code);
  await wait(50);
  check('deleting removes the picture', !chat._pics.has(rid) && !fs.existsSync(picFile(rid)));

  // ---- private room: only people in it ----
  await api(a, 'room', { room: 'Secret Den', private: true });
  r = await up(a, 'room=' + encodeURIComponent('Secret Den'));
  check('private room picture sent', r.code === 200, r.code + ' ' + r.buf);
  const pid = r.body && r.body.id;
  r = await req('GET', `/pic/${pid}?s=${c}`);
  check('outsider cannot see private room picture', r.code === 404, r.code);
  r = await req('GET', `/pic/${pid}?s=${a}`);
  check('sender can see it', r.code === 200);

  // ---- DMs ----
  r = await up(a, 'to=Bravo');
  check('DM to non-friend refused', r.code === 403, r.code);
  await api(a, 'friend', { action: 'request', name: 'bravo' });
  await api(b, 'friend', { action: 'accept', name: 'Alpha' });
  await api(a, 'dm', { to: 'Bravo', text: 'look' });
  r = await up(a, 'to=Bravo&w=10&h=20');
  check('DM picture sent', r.code === 200, r.code + ' ' + r.buf);
  const did = r.body && r.body.id;
  await wait(100);
  const dm = eb.got.find(e => e[0] === 'dm' && e[1].pic);
  check('friend gets it live', dm && dm[1].pic.id === did && dm[1].with === 'Alpha', JSON.stringify(dm));
  r = await req('GET', `/pic/${did}?s=${b}`);
  check('friend can see it', r.code === 200);
  r = await req('GET', `/pic/${did}?s=${c}`);
  check('stranger cannot see DM picture', r.code === 404, r.code);
  r = await api(b, 'dmhist', { with: 'Alpha' });
  check('history keeps the picture', r.code === 200 && r.body.list.some(m => m.pic && m.pic.id === did));
  const dmMsg = r.body.list.find(m => m.pic);
  r = await up(b, 'to=Alpha&reply=' + dmMsg.id);
  await wait(100);
  const rep = ea.got.find(e => e[0] === 'dm' && e[1].pic && e[1].reply);
  check('reply quotes it as a picture', rep && rep[1].reply.text === '🖼 Picture', JSON.stringify(rep && rep[1].reply));
  r = await api(a, 'msgact', { with: 'Bravo', act: 'del', id: dmMsg.id });
  await wait(50);
  check('deleting a DM picture removes it', !chat._pics.has(did) && !fs.existsSync(picFile(did)));

  // ---- saved across restarts ----
  check('pics.json written', await (async () => { await wait(1300); try { return Object.keys(JSON.parse(fs.readFileSync(path.join(DATA, 'pics.json')))).includes(pid); } catch { return false; } })());

  console.log(failN ? `\n${failN} FAILED` : '\nALL PASS');
  srv.stop && srv.stop();
  fs.rmSync(DATA, { recursive: true, force: true });
  process.exit(failN ? 1 : 0);
})();
