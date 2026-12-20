// Stage 33: the admin's layout switch. Off (Aero Classic Layout) by default, one switch for everyone,
// the What's new note goes out the first time it is turned on, and the choice survives a restart. node tests/layout-test.js
process.env.PORT = '8848';
process.env.AEROCHAT_TEST_SIGNUP = '1';
process.env.AEROCHAT_ADMIN = 'Boss';
const http = require('http'), fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'testdata-layout');
fs.rmSync(DATA, { recursive: true, force: true });
const chat = require('../server.js');
const P = 8848;
let failN = 0;
const check = (name, cond, extra = '') => { if (!cond) failN++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + extra)); };
function req(p, body) {
  return new Promise(res => {
    const d = JSON.stringify(body);
    const r = http.request({ host: '127.0.0.1', port: P, method: 'POST', path: p, headers: { Host: `127.0.0.1:${P}`, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(d) } }, x => { let b = ''; x.on('data', c => b += c); x.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch {} res({ code: x.statusCode, body: j }); }); });
    r.write(d); r.end();
  });
}
const streams = [];
function events(token) {
  const got = [];
  return new Promise(res => {
    http.get({ host: '127.0.0.1', port: P, path: '/events?s=' + token, headers: { Host: `127.0.0.1:${P}` } }, x => {
      streams.push(x);
      x.setEncoding('utf8');
      x.on('data', d => { for (const m of d.matchAll(/event: (\w+)\ndata: (.*)\n/g)) got.push([m[1], JSON.parse(m[2])]); });
      setTimeout(() => res(got), 150);
    });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const hello = ev => (ev.find(e => e[0] === 'hello') || [])[1] || {};
const ids = list => (list || []).map(e => e.id);
const login = async (n, create) => (await req('/login', { name: n, password: 'pass1234', create })).body.session;
(async () => {
  let srv = await chat.start({ dataDir: DATA, log: () => {} });
  const boss = await login('Boss', true), joe = await login('Joe', true);
  const eb = await events(boss), ej = await events(joe);
  check('starts on the Aero Classic Layout', hello(eb).layout === false && hello(ej).layout === false);
  check('no layout note while it is off', !ids(hello(ej).whatsNew).includes('layout33-1'));
  let r = await req('/api', { s: joe, type: 'admin', action: 'layout', on: true });
  check('only the admin can switch', r.code === 403);
  r = await req('/api', { s: boss, type: 'admin', action: 'list' });
  check('admin list shows the switch off', r.body.layout === false);

  await wait(1100); // Joe's account must be older than the moment the switch goes on (ms clock)
  r = await req('/api', { s: boss, type: 'admin', action: 'layout', on: true });
  await wait(150);
  check('turning it on works', r.code === 200 && r.body.layout === true, JSON.stringify(r.body));
  const lj = ej.filter(e => e[0] === 'layout').pop();
  check('everyone online switches at once', lj && lj[1].on === true && eb.some(e => e[0] === 'layout' && e[1].on === true));
  check('the note goes out to people online', lj && ids(lj[1].news).includes('layout33-1'));
  const note = lj && lj[1].news[0];
  check('the note is written for players', note && note.title && note.points.length >= 5 && note.points.every(t => /[.!?]$/.test(t)));
  r = await req('/api', { s: boss, type: 'admin', action: 'layout', on: true });
  check('turning it on twice changes nothing', r.code === 200 && /already/.test(r.body.done));

  let s2 = await login('Joe');
  let e2 = await events(s2);
  check('signing on gets the new layout', hello(e2).layout === true);
  check('the note waits until it is read', ids(hello(e2).whatsNew).includes('layout33-1'));
  await req('/api', { s: s2, type: 'whatsnew.seen' });
  s2 = await login('Joe'); e2 = await events(s2);
  check('the note is shown only once', !ids(hello(e2).whatsNew).includes('layout33-1'));

  const kim = await login('Kim', true), ek = await events(kim);
  check('new players get the new layout and no note', hello(ek).layout === true && !ids(hello(ek).whatsNew).includes('layout33-1'));

  r = await req('/api', { s: boss, type: 'admin', action: 'layout', on: false });
  await wait(150);
  check('switching back works for everyone', r.body.layout === false && ek.some(e => e[0] === 'layout' && e[1].on === false));
  r = await req('/api', { s: boss, type: 'admin', action: 'layout', on: true });
  await wait(150);
  const again = ek.filter(e => e[0] === 'layout').pop();
  check('turning it on again sends no second note', again && again[1].on === true && !(again[1].news || []).length);

  // channel categories
  const names = cs => (cs || []).map(c => c.name).join(',');
  check('default categories', names(hello(eb).cats) === 'Text rooms,Star Colonies,Help' && hello(eb).cats[0].rooms.includes('Lobby'), names(hello(eb).cats));
  r = await req('/api', { s: s2, type: 'admin', action: 'catadd', name: 'Hangout' });
  check('only the admin can change categories', r.code === 403);
  r = await req('/api', { s: boss, type: 'admin', action: 'catadd', name: 'Hangout' });
  const hang = (r.body.cats || []).find(c => c.name === 'Hangout');
  check('add a category', r.code === 200 && hang);
  await wait(150);
  check('everyone online gets the new categories', ek.some(e => e[0] === 'cats' && names(e[1].cats).includes('Hangout')));
  r = await req('/api', { s: boss, type: 'admin', action: 'catroom', room: 'Music', id: hang.id });
  check('a room moves to one category only', r.body.cats.find(c => c.id === hang.id).rooms.includes('Music') && !r.body.cats.find(c => c.name === 'Text rooms').rooms.includes('Music'));
  r = await req('/api', { s: boss, type: 'admin', action: 'catmove', id: hang.id, dir: -1 });
  check('move a category up', names(r.body.cats) === 'Text rooms,Star Colonies,Hangout,Help', names(r.body.cats));
  r = await req('/api', { s: boss, type: 'admin', action: 'catrename', id: hang.id, name: 'Chill' });
  check('rename a category', names(r.body.cats).includes('Chill'));
  r = await req('/api', { s: boss, type: 'admin', action: 'catroom', room: 'Gaming', id: '' });
  check('a room can be in no category', !r.body.cats.some(c => c.rooms.includes('Gaming')));
  r = await req('/api', { s: boss, type: 'admin', action: 'catadd', name: '   ' });
  check('a category needs a name', r.code === 400);
  r = await req('/api', { s: boss, type: 'admin', action: 'catdel', id: 'c2' });
  check('delete a category', !names(r.body.cats).includes('Star Colonies'));

  // threads
  await req('/api', { s: kim, type: 'say', text: 'who wants to start a thread?' });
  await wait(150);
  const parent = (ek.filter(e => e[0] === 'msg' && e[1].text === 'who wants to start a thread?').pop() || [])[1];
  check('room messages have ids for threads', parent && parent.id);
  r = await req('/api', { s: boss, type: 'thread', action: 'say', id: parent.id, text: 'me! here is the first reply' });
  await wait(150);
  check('reply in a thread', r.code === 200 && r.body.id);
  const tev = ek.find(e => e[0] === 'thread' && e[1].id === parent.id);
  check('everyone in the room gets the reply', tev && tev[1].msg.text === 'me! here is the first reply' && tev[1].msg.from === 'Boss');
  const sum = ek.filter(e => e[0] === 'msgupd' && e[1].id === parent.id).pop();
  check('the message shows how many replies it has', sum && sum[1].thread.n === 1 && sum[1].thread.last.from === 'Boss');
  await req('/api', { s: kim, type: 'thread', action: 'say', id: parent.id, text: 'second reply' });
  r = await req('/api', { s: kim, type: 'thread', action: 'get', id: parent.id });
  check('open a thread: the message and its replies', r.code === 200 && r.body.parent.id === parent.id && r.body.list.map(x => x.text).join('|') === 'me! here is the first reply|second reply' && r.body.parent.thread.n === 2);
  r = await req('/api', { s: kim, type: 'thread', action: 'get', id: 'nope' });
  check('a thread needs a real message', r.code === 404);

  for (const x of streams) x.destroy();
  srv.stop();
  await wait(300);
  const saved = JSON.parse(fs.readFileSync(path.join(DATA, 'admin.json'), 'utf8')).layout || {};
  check('the switch is saved with the admin settings', saved.on === true && saved.onAt > 0, JSON.stringify(saved));
  srv = await chat.start({ dataDir: DATA, log: () => {} });
  const s3 = await login('Joe'), e3 = await events(s3);
  check('the switch survives a restart', hello(e3).layout === true);
  r = await req('/api', { s: s3, type: 'thread', action: 'get', id: parent.id });
  check('threads survive a restart', r.code === 200 && r.body.list.length === 2 && r.body.parent.thread.n === 2, JSON.stringify(r.body).slice(0, 200));
  check('categories survive a restart', names(hello(e3).cats) === 'Text rooms,Chill,Help' && hello(e3).cats[1].rooms.includes('Music'), names(hello(e3).cats));
  for (const x of streams) x.destroy();
  srv.stop();
  console.log(failN ? `${failN} failed` : 'all layout checks passed');
  process.exit(failN ? 1 : 0);
})();
