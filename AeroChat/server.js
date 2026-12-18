// AeroChat server: no dependencies. Run standalone with `node server.js`,
// or require() it and call start() (the desktop app does this on the host PC).
// Listens on 127.0.0.1 and this PC's Tailscale IP only (not the home LAN).
// Friends reach it from the internet through Tailscale Funnel (https://<this PC>.ts.net),
// which forwards to 127.0.0.1. New screen names need an invite code from a member.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const civ = require('./civ');
const petLife = require('./pet'); // the virtual pet's needs, growing up and care

const PORT = Number(process.env.PORT) || 8790;
let DATA_DIR = __dirname;
const MAX_HISTORY = 150;
const ROOM_CAP = 23; // classic member-room limit
const MAX_ROOMS = 40;
const GALAXY_ROOM = 'Galaxy News'; // Star Colonies news lives here, not in the chat rooms
const DEFAULT_ROOMS = ['Lobby', 'Sky Lounge', 'Gaming', 'Music', GALAXY_ROOM];
const FONTS = ['Segoe UI', 'Comic Sans MS', 'Georgia', 'Courier New', 'Trebuchet MS', 'Verdana', 'Times New Roman', 'Impact'];
const SIZES = ['s', 'm', 'l', 'xl'];
const STATUSES = ['available', 'away', 'busy', 'invisible'];
const NAME_RE = /^[A-Za-z][A-Za-z0-9 .\-_]{1,19}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const IMAGE_RE = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/;
// pixel avatars (pixel stage 2): how many choices each part has; must match public/avatar.js PARTS
const AVATAR_PARTS = { bg: 8, skin: 6, hair: 8, hairC: 10, eyes: 6, mouth: 6, top: 6, topC: 10, acc: 9, accC: 8 };
function cleanAvatar(a) {
  if (!a || typeof a !== 'object') return null;
  const out = {};
  for (const [k, n] of Object.entries(AVATAR_PARTS)) { const v = a[k]; if (!Number.isInteger(v) || v < 0 || v >= n) return null; out[k] = v; }
  return out;
}
const STARTER_ICONS = ['😎', '🐱', '🐶', '🦊', '🐼', '🐸', '🐧', '🦄', '🌻', '🍀', '🌈', '⭐', '🎮', '🎧', '🚀', '🐢'];
const STARTER_BGS = ['#5cc6f5', '#7ed957', '#f7a8d8', '#ffd36e', '#b9a6ff', '#7fe3d6'];

// ---------- shop catalog (prices live here so they can't be changed from the page) ----------
const SHOP = {
  // pet
  'species:bubblet':   { cat: 'species', name: 'Bubblet', price: 0, desc: 'A wobbly aqua jelly. Your first friend!' },
  'species:cloudlet':  { cat: 'species', name: 'Cloudlet', price: 150, desc: 'A fluffy little cloud that floats along.' },
  'species:sproutling':{ cat: 'species', name: 'Sproutling', price: 200, desc: 'A round buddy with a fresh leaf sprout.' },
  'species:starling':  { cat: 'species', name: 'Starling', price: 300, desc: 'A tiny star who fell from your galaxy.' },
  'color:aqua':   { cat: 'color', name: 'Aqua', price: 0, desc: 'Classic glassy blue.' },
  'color:mint':   { cat: 'color', name: 'Mint', price: 60, desc: 'Fresh minty green.' },
  'color:sunset': { cat: 'color', name: 'Sunset', price: 60, desc: 'Warm peach and coral.' },
  'color:lilac':  { cat: 'color', name: 'Lilac', price: 60, desc: 'Soft dreamy purple.' },
  'color:gold':   { cat: 'color', name: 'Gold', price: 150, desc: 'Shiny and fancy.' },
  'hat:party':      { cat: 'hat', name: 'Party Hat', price: 40, desc: 'Every day is a party.' },
  'hat:bow':        { cat: 'hat', name: 'Big Bow', price: 40, desc: 'A cute bow on top.' },
  'hat:flowers':    { cat: 'hat', name: 'Flower Crown', price: 60, desc: 'Fresh from the meadow.' },
  'hat:shades':     { cat: 'hat', name: 'Cool Shades', price: 70, desc: 'Too cool for school.' },
  'hat:headphones': { cat: 'hat', name: 'Headphones', price: 80, desc: 'Vibing to chillwave.' },
  'hat:halo':       { cat: 'hat', name: 'Halo', price: 120, desc: 'A little angel.' },
  'hat:crown':      { cat: 'hat', name: 'Crown', price: 200, desc: 'Royalty of the chat.' },
  'hat:acorn':      { cat: 'hat', name: 'Acorn Cap', price: 0, find: true, desc: 'Found on an adventure. Can’t be bought.' },
  'hat:starfish':   { cat: 'hat', name: 'Starfish Clip', price: 0, find: true, desc: 'Found on an adventure. Can’t be bought.' },
  'home:sky':      { cat: 'home', name: 'Sky', price: 0, desc: 'Blue sky and soft clouds.' },
  'home:aquarium': { cat: 'home', name: 'Aquarium', price: 100, desc: 'Bubbly water home.' },
  'home:meadow':   { cat: 'home', name: 'Meadow', price: 100, desc: 'Green hills and sunshine.' },
  'home:starry':   { cat: 'home', name: 'Starry Night', price: 150, desc: 'Twinkling stars.' },
  // galaxy
  'sun:little': { cat: 'sun', name: 'Little Sun', price: 0, desc: 'A sleepy little sun.' },
  'sun:bright': { cat: 'sun', name: 'Bright Sun', price: 150, desc: 'Big, happy and glowing.' },
  'sun:twin':   { cat: 'sun', name: 'Twin Suns', price: 400, desc: 'Two suns dancing together.' },
  'planet:bubble': { cat: 'planet', name: 'Bubble Planet', price: 80, desc: 'A see-through bubble world.' },
  'planet:meadow': { cat: 'planet', name: 'Meadow Planet', price: 100, desc: 'Grassy and green.' },
  'planet:ocean':  { cat: 'planet', name: 'Ocean Planet', price: 120, desc: 'All water, all waves.' },
  'planet:candy':  { cat: 'planet', name: 'Candy Planet', price: 150, desc: 'Sweet pink swirls.' },
  'planet:ice':    { cat: 'planet', name: 'Ice Planet', price: 150, desc: 'Frosty and sparkly.' },
  'planet:ringed': { cat: 'planet', name: 'Ringed Planet', price: 220, desc: 'Fancy rings all around.' },
  'deco:stardust':  { cat: 'deco', name: 'Stardust', price: 60, desc: 'Extra twinkles everywhere.' },
  'deco:rocket':    { cat: 'deco', name: 'Rocket', price: 70, desc: 'Zooms around your galaxy.' },
  'deco:satellite': { cat: 'deco', name: 'Satellite', price: 80, desc: 'Beeps quietly in orbit.' },
  'deco:comet':     { cat: 'deco', name: 'Comet', price: 90, desc: 'Streaks by now and then.' },
  'deco:ufo':       { cat: 'deco', name: 'UFO', price: 120, desc: 'Friendly visitors.' },
  'deco:whale':     { cat: 'deco', name: 'Space Whale', price: 250, desc: 'Drifts gently through the stars.' },
  'theme:aqua':   { cat: 'theme', name: 'Aqua Space', price: 0, desc: 'Deep blue glassy space.' },
  'theme:aurora': { cat: 'theme', name: 'Aurora', price: 120, desc: 'Green and violet glow.' },
  'theme:sunset': { cat: 'theme', name: 'Sunset Nebula', price: 120, desc: 'Pink and orange clouds.' },
  'upgrade:orbits': { cat: 'orbits', name: 'More Orbits', levels: [100, 200, 300, 450], desc: 'Room for another planet.' },
};
const STARTER_ITEMS = ['species:bubblet', 'color:aqua', 'home:sky', 'sun:little', 'theme:aqua'];
const STARTER_POINTS = 100;

function eco(acc) {
  if (!acc.eco) {
    acc.eco = {
      points: STARTER_POINTS, owned: [...STARTER_ITEMS],
      pet: { name: 'Bubbles', species: 'bubblet', color: 'aqua', hat: '', home: 'sky', level: 1 },
      galaxy: { sun: 'little', theme: 'aqua', planets: [], decos: [], orbits: 1 },
      daily: { last: '', streak: 0 },
    };
  }
  const life = acc.eco.pet.life, known = life && life.pers;
  petLife.ensure(acc.eco.pet);
  if (acc.eco.pet.life.pers !== known) save('accounts'); // its personality is picked once, so keep it
  return acc.eco;
}
// The pet's look, without its life data (that goes out as `care`).
const petLook = p => ({ name: p.name, species: p.species, color: p.color, hat: p.hat, home: p.home, level: p.level, ...(petLife.on(23) && p.life && p.life.look ? { form: p.life.look } : {}) });
const ecoView = acc => {
  const e = eco(acc);
  petLife.tick(e.pet);
  const care = petLife.view(e.pet);
  if (care.v) { const k = petLife.favoriteOf(e.pet, e.pet.life.patBy.map(p => p.k).filter(x => accounts.has(x))); care.bestFriend = k ? nameOf(k) : ''; }
  if (petLife.on(23)) petFriends(acc, e.pet, care);
  return { points: e.points, owned: e.owned, pet: petLook(e.pet), care, galaxy: e.galaxy, streak: e.daily.streak };
};
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const orbitSlots = g => 1 + g.orbits; // 2 to start, up to 6

const accounts = new Map(); // lower name -> account
const rooms = new Map();    // room name -> { name, topic, private, messages }
const sessions = new Map(); // token -> session
const loginFails = new Map();
const invites = new Map();  // code -> { by, made }
// Friends + persistent DMs (separate from IMs, which stay live-only)
const dms = new Map();      // 'a|b' (lower names, sorted) -> [{ id, from, text, style, ts, file? }]
const dmFiles = new Map();  // file id -> { from, to, name, size, ts } (lower names); bytes in <data>/dmfiles/<id>
const DM_KEEP = 2000;                       // messages kept per pair of friends
const DM_FILE_MAX = 500 * 1024 * 1024;      // one file
const DM_FILE_QUOTA = 5 * 1024 * 1024 * 1024; // per sender; their oldest files go first
const FRIEND_MAX = 200;
// Admin: only this screen name (the host's). AEROCHAT_ADMIN overrides it for tests.
const ADMIN = (process.env.AEROCHAT_ADMIN || 'auroa').toLowerCase();
let removedRooms = []; // default rooms the admin deleted (so they don't come back on restart)

// ---------- invite codes ----------
const INVITE_DAYS = 7;
// Only the automated tests set this: open sign-up with 4-character passwords, like before invites.
const TEST_SIGNUP = process.env.AEROCHAT_TEST_SIGNUP === '1';
const INVITE_MAX_OPEN = 5; // unused codes one member can have at a time
const INVITE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I look-alikes
const normCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AERO/, '');
function newCode() {
  let c = '';
  for (const b of crypto.randomBytes(8)) c += INVITE_ABC[b % INVITE_ABC.length];
  return c;
}
const showCode = c => `AERO-${c.slice(0, 4)}-${c.slice(4)}`;
function pruneInvites() {
  for (const [c, v] of invites) if (now() - v.made > INVITE_DAYS * 86400000) { invites.delete(c); save('invites'); }
}

// ---------- allowed addresses (blocks DNS rebinding and other websites posting to the chat) ----------
let publicHost = (process.env.AEROCHAT_PUBLIC_HOST || '').toLowerCase(); // the Funnel name, found at start
function hostOk(host) {
  host = String(host || '').toLowerCase();
  if (!host) return false;
  const local = ['127.0.0.1', 'localhost', ...tailscaleIPs()].map(h => `${h}:${PORT}`);
  if (local.includes(host)) return true;
  if (publicHost) return host === publicHost;
  return /^[a-z0-9-]+\.[a-z0-9-]+\.ts\.net$/.test(host); // name not found yet: only Tailscale names
}
function originOk(req) {
  const o = req.headers.origin;
  if (!o) return true; // same-origin GETs and scripts send none; browsers always send it cross-site
  try { return hostOk(new URL(o).host); } catch { return false; }
}
function findPublicHost() {
  if (publicHost) return;
  const exe = process.platform === 'win32' ? 'C:\\Program Files\\Tailscale\\tailscale.exe' : 'tailscale';
  require('child_process').execFile(exe, ['status', '--json'], { timeout: 8000, windowsHide: true }, (err, out) => {
    if (err) return;
    try { const n = JSON.parse(out).Self.DNSName.replace(/\.$/, '').toLowerCase(); if (n) publicHost = n; } catch { /* keep the .ts.net rule */ }
  });
}

// ---------- persistence ----------
const file = n => path.join(DATA_DIR, n);
function load() {
  try { for (const a of JSON.parse(fs.readFileSync(file('accounts.json'), 'utf8'))) accounts.set(a.name.toLowerCase(), a); } catch { /* first run */ }
  try {
    for (const r of JSON.parse(fs.readFileSync(file('rooms.json'), 'utf8'))) {
      rooms.set(r.name, { name: r.name, topic: r.topic || '', private: !!r.private, perm: !!r.perm, messages: (r.messages || []).slice(-MAX_HISTORY) });
    }
  } catch { /* first run */ }
  try { removedRooms = JSON.parse(fs.readFileSync(file('admin.json'), 'utf8')).removedRooms || []; } catch { /* first run */ }
  for (const n of DEFAULT_ROOMS) if (!rooms.has(n) && !removedRooms.includes(n)) rooms.set(n, { name: n, topic: '', private: false, messages: [] });
  try { for (const [c, v] of Object.entries(JSON.parse(fs.readFileSync(file('invites.json'), 'utf8')))) invites.set(c, v); } catch { /* first run */ }
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(file('dms.json'), 'utf8')))) dms.set(k, v); } catch { /* first run */ }
  try { for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(file('dmfiles.json'), 'utf8')))) dmFiles.set(k, v); } catch { /* first run */ }
  try { roomPet = JSON.parse(fs.readFileSync(file('roompet.json'), 'utf8')); } catch { /* first run */ }
}
const dirty = { accounts: false, rooms: false, invites: false, dms: false, dmfiles: false, admin: false, roompet: false };
let roomPet = null; // the Lobby's own pet (stage 23), in roompet.json
let saveTimer = null;
function save(kind) { dirty[kind] = true; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 1000); }
function flush(sync) {
  const jobs = [];
  if (dirty.accounts) jobs.push(['accounts.json', [...accounts.values()]]);
  if (dirty.rooms) jobs.push(['rooms.json', [...rooms.values()]]);
  if (dirty.invites) jobs.push(['invites.json', Object.fromEntries(invites)]);
  if (dirty.dms) jobs.push(['dms.json', Object.fromEntries(dms)]);
  if (dirty.dmfiles) jobs.push(['dmfiles.json', Object.fromEntries(dmFiles)]);
  if (dirty.admin) jobs.push(['admin.json', { removedRooms }]);
  if (dirty.roompet && roomPet) jobs.push(['roompet.json', roomPet]);
  dirty.accounts = dirty.rooms = dirty.invites = dirty.dms = dirty.dmfiles = dirty.admin = dirty.roompet = false;
  for (const [name, data] of jobs) {
    const f = file(name), json = JSON.stringify(data);
    if (sync) { fs.writeFileSync(f + '.tmp', json); fs.renameSync(f + '.tmp', f); }
    else fs.writeFile(f + '.tmp', json, err => { if (!err) fs.rename(f + '.tmp', f, () => {}); });
  }
}

// ---------- helpers ----------
const now = () => Date.now();
const rand = (n = 24) => crypto.randomBytes(n).toString('hex');
const sha = s => crypto.createHash('sha256').update(String(s)).digest('hex');
const hashPw = (pw, salt) => crypto.scryptSync(String(pw), salt, 32).toString('hex');
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const cleanML = (s, max) => String(s ?? '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').slice(0, max);
const lower = s => String(s || '').toLowerCase();
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function cleanStyle(st) {
  st = st && typeof st === 'object' ? st : {};
  return {
    b: !!st.b, i: !!st.i, u: !!st.u,
    size: SIZES.includes(st.size) ? st.size : 'm',
    font: FONTS.includes(st.font) ? st.font : FONTS[0],
    color: HEX.test(st.color) ? st.color : '#0b3354',
    bg: HEX.test(st.bg) ? st.bg : '',
  };
}
function warnLevel(acc) {
  return Math.max(0, (acc.warn || 0) - Math.floor((now() - (acc.warnTs || 0)) / 120000)); // drops 1% every 2 min
}
function iconDesc(acc) {
  const i = acc.icon || {};
  if (i.type === 'image') return { type: 'image', v: i.v };
  if (i.type === 'avatar') return { type: 'avatar', a: i.a, emoji: i.emoji || '🙂', bg: i.bg || '#5cc6f5' };
  return { type: 'emoji', emoji: i.emoji || '🙂', bg: i.bg || '#5cc6f5' };
}
const blocks = (acc, otherLower) => Array.isArray(acc.settings?.blocked) && acc.settings.blocked.map(lower).includes(otherLower);

// ---------- friends + DMs ----------
const pairKey = (a, b) => [a, b].sort().join('|');
const isFriend = (acc, k) => (acc.friends || []).includes(k);
const nameOf = k => (accounts.get(k) || {}).name || k;
function friendsView(acc) {
  const live = k => accounts.has(k);
  return {
    friends: (acc.friends || []).filter(live).map(nameOf),
    incoming: (acc.freqIn || []).filter(live).map(nameOf),
    outgoing: (acc.freqOut || []).filter(live).map(nameOf),
    unread: Object.fromEntries(Object.entries(acc.dmUnread || {}).filter(([k, n]) => n > 0 && live(k)).map(([k, n]) => [nameOf(k), n])),
  };
}
function pushFriends(key, note) {
  const s = sessionOf(key), a = accounts.get(key);
  if (s && a) send(s, 'friends', { ...friendsView(a), note: note || null });
}
function dmPush(fromAcc, toKey, m) {
  const fk = lower(fromAcc.name), tacc = accounts.get(toKey), pk = pairKey(fk, toKey);
  const arr = dms.get(pk) || [];
  arr.push(m);
  if (arr.length > DM_KEEP) arr.splice(0, arr.length - DM_KEEP);
  dms.set(pk, arr);
  save('dms');
  tacc.dmUnread = tacc.dmUnread || {};
  tacc.dmUnread[fk] = (tacc.dmUnread[fk] || 0) + 1;
  save('accounts');
  const me = sessionOf(fk), them = sessionOf(toKey);
  if (me) send(me, 'dm', { with: tacc.name, ...m });
  if (them) send(them, 'dm', { with: fromAcc.name, ...m });
}
const dmFileDir = () => path.join(DATA_DIR, 'dmfiles');
function dropDmFile(id) {
  dmFiles.delete(id);
  save('dmfiles');
  fs.unlink(path.join(dmFileDir(), id), () => {});
}
const safeFileName = n => clean(n, 120).replace(/[\\/:*?"<>|]/g, '_') || 'file';

// POST /dmfile?s=<session>&to=<friend>&name=<file name>, body = the raw file
function dmUpload(req, res, url) {
  const s = sessions.get(url.searchParams.get('s') || '');
  if (!s || !s.res) return fail(res, 401, 'You are signed off.');
  const tk = lower(url.searchParams.get('to')), tacc = accounts.get(tk);
  if (!tacc || !isFriend(s.acc, tk)) return fail(res, 403, 'You can only send files to friends.');
  if (blocks(tacc, s.key)) return fail(res, 404, `${tacc.name} is not available right now.`);
  const size = Number(req.headers['content-length']);
  if (!Number.isInteger(size) || size <= 0) return fail(res, 411, 'Empty file.');
  if (size > DM_FILE_MAX) return fail(res, 413, 'Files can be up to 500 MB.');
  if ((s.uploads || 0) >= 3) return fail(res, 429, 'Wait for your other files to finish sending.');
  s.uploads = (s.uploads || 0) + 1;
  fs.mkdirSync(dmFileDir(), { recursive: true });
  const id = rand(12), part = path.join(dmFileDir(), id + '.part');
  const out = fs.createWriteStream(part);
  let got = 0, done = false;
  const finish = err => {
    if (done) return; done = true;
    s.uploads--;
    if (err) { out.destroy(); fs.unlink(part, () => {}); if (!res.headersSent) fail(res, 400, err); return; }
    fs.rename(part, path.join(dmFileDir(), id), e => {
      if (e) return fail(res, 500, 'Could not save the file.');
      const meta = { from: s.key, to: tk, name: safeFileName(url.searchParams.get('name')), size: got, ts: now() };
      dmFiles.set(id, meta);
      // keep each sender under the quota: their oldest files are removed first
      const mine = [...dmFiles.entries()].filter(([, f]) => f.from === s.key).sort((a, b) => a[1].ts - b[1].ts);
      let total = mine.reduce((n, [, f]) => n + f.size, 0);
      for (const [fid, f] of mine) { if (total <= DM_FILE_QUOTA || fid === id) break; total -= f.size; dropDmFile(fid); }
      save('dmfiles');
      dmPush(s.acc, tk, { id: rand(8), from: s.acc.name, text: '', ts: now(), file: { id, name: meta.name, size: got } });
      json(res, 200, { id });
    });
  };
  req.on('data', d => { got += d.length; if (got > size || got > DM_FILE_MAX) { finish('The file was bigger than it said.'); req.destroy(); } });
  req.on('aborted', () => finish('The upload was cancelled.'));
  req.on('error', () => finish('The upload failed.'));
  out.on('error', () => finish('Could not save the file.'));
  req.pipe(out);
  out.on('finish', () => { if (got === size) finish(); else finish('The upload stopped early.'); });
}
// GET /dmfile/<id>?s=<session>[&check=1]: only the sender and receiver can download
function dmDownload(req, res, url, id) {
  const s = sessions.get(url.searchParams.get('s') || '');
  const f = /^[0-9a-f]{24}$/.test(id) && dmFiles.get(id);
  const allowed = s && f && (f.from === s.key || f.to === s.key);
  const fp = allowed && path.join(dmFileDir(), id);
  fs.stat(fp || '', (err, st) => {
    const there = allowed && !err && st.isFile();
    if (url.searchParams.get('check')) return json(res, there ? 200 : 404, there ? { ok: true } : { error: 'That file is no longer on the server.' });
    if (!there) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('That file is no longer on the server.'); }
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream', 'Content-Length': st.size, 'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}`, 'Cache-Control': 'private, no-store',
    });
    fs.createReadStream(fp).pipe(res);
  });
}

const online = () => [...sessions.values()].filter(s => s.res);
const sessionOf = key => online().find(s => s.key === key);
const visible = s => s.status !== 'invisible';

function personInfo(s) {
  const r = rooms.get(s.room);
  return {
    name: s.acc.name, status: s.status, away: s.away, mood: s.mood, idleSince: s.idleSince,
    warn: warnLevel(s.acc), room: r && !r.private ? r.name : null, icon: iconDesc(s.acc),
  };
}
const everyoneFor = viewer => online().filter(s => visible(s) || s === viewer).map(personInfo);
const petOfPerson = s => {
  const v = petLife.chatView(petLife.tick(eco(s.acc).pet));
  if (v && petLife.on(23)) { const best = petPals(s.acc, eco(s.acc).pet).find(x => x.tier === 'best'); if (best) v.best = best.owner; } // best friends sit together
  return v;
};
const peopleIn = (room, viewer) => online().filter(s => s.room === room && (visible(s) || s === viewer)).map(s => ({ ...personInfo(s), pet: petOfPerson(s) }));
const countIn = room => online().filter(s => s.room === room).length;
function roomsFor(viewer) {
  return [...rooms.values()].filter(r => !r.private || viewer.room === r.name).map(r => ({
    name: r.name, topic: r.topic, private: r.private,
    count: online().filter(s => s.room === r.name && visible(s)).length, cap: ROOM_CAP,
  }));
}

const CALL_KINDS = ['ring', 'accept', 'decline', 'busy', 'hangup', 'offer', 'answer', 'ice'];
function send(s, event, data) { if (s.res) s.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }
function refresh() {
  for (const s of online()) {
    send(s, 'buddies', { list: everyoneFor(s) });
    send(s, 'rooms', { list: roomsFor(s) });
    if (s.room) send(s, 'people', { room: s.room, list: peopleIn(s.room, s) });
  }
}
// ---------- pet friends (stage 23 in pet.js) ----------
const petsMeetOk = (a, ka, b, kb) => a && b && a !== b && !blocks(a, kb) && !blocks(b, ka);
function petPals(acc, pet) { // this pet's friends, closest first, with who they belong to
  const me = lower(acc.name);
  return [...(pet.life.pals || [])].sort((a, b) => b.n - a.n).map(p => {
    const o = accounts.get(p.k); if (!o || !petsMeetOk(acc, me, o, p.k)) return null;
    const q = eco(o).pet, tier = petLife.palOf(pet, me, q, p.k);
    return tier === 'friend' || tier === 'best' ? { owner: o.name, pet: q.name, tier } : null;
  }).filter(Boolean);
}
const alongOk = (acc, k) => { const o = accounts.get(k), me = lower(acc.name); return petsMeetOk(acc, me, o, k) && isFriend(acc, k) && isFriend(o, me) && petLife.mayJoin(eco(acc).pet, k) && petLife.mayJoin(eco(o).pet, me); };
function petFriends(acc, pet, care) { // names for the owner's card
  care.pals = petPals(acc, pet).slice(0, 8);
  care.asks = (pet.asks || []).filter(k => accounts.has(k) && isFriend(acc, k) && !blocks(acc, k)).map(k => ({ owner: nameOf(k), pet: eco(accounts.get(k)).pet.name }));
  if (care.asks.length && care.stage !== 'egg' && !care.dead) care.alerts = ['note'];
  care.along = (pet.along || []).filter(k => alongOk(acc, k)).map(k => { const q = petLife.tick(eco(accounts.get(k)).pet); return { owner: nameOf(k), pet: q.name, why: petLife.canGo(q, now()) }; });
  if (petLife.on(24)) {
    care.eggAsks = (pet.eggAsks || []).filter(k => accounts.has(k) && petsMeetOk(acc, lower(acc.name), accounts.get(k), k)).map(k => ({ owner: nameOf(k), pet: eco(accounts.get(k)).pet.name }));
    if (care.eggAsks.length && care.stage !== 'egg' && !care.dead) care.alerts = ['note'];
  }
}
let roomTime = { day: '', min: new Map() }; // minutes two people's pets sat in one room today; memory only
function petsMeet(list) {
  const day = dayKey(new Date());
  if (roomTime.day !== day) roomTime = { day, min: new Map() };
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], id = [a.key, b.key].sort().join('|'), n = (roomTime.min.get(id) || 0) + 1;
    if (!petsMeetOk(a.acc, a.key, b.acc, b.key)) continue;
    roomTime.min.set(id, n);
    if (n !== petLife.CFG.pal.roomMin) continue;
    const pa = eco(a.acc).pet, pb = eco(b.acc).pet;
    petLife.meet(pa, a.key, pb, b.key, now());
    for (const [x, px, y, py] of [[a, pa, b, pb], [b, pb, a, pa]]) { // a friend's pet may bring something
      const g = petLife.giftFrom(px, x.key, px.name, py, y.key, { t: now() });
      if (g) { petEvent(y, { do: 'gift', by: x.acc.name, pet: px.name, icon: g.icon, sticker: g.name }, x); send(y, 'eco', ecoView(y.acc)); }
    }
    petLooks(a); petLooks(b);
  }
}

// ---------- pets in the chat (stage 22) ----------
// One small event to the room: { name: whose pet, do: 'look' | 'say' | 'greet' | 'pat' | 'snack', ... }. Never a line in the message log.
function petEvent(s, data, by = null) {
  if (!s.room) return;
  for (const x of online()) {
    if (x.room !== s.room || !(visible(s) || x === s)) continue;
    if (x !== s && blocks(x.acc, s.key)) continue;
    if (by && x !== by && (blocks(x.acc, by.key) || !(visible(by) || x === s))) continue;
    send(x, 'pet', { room: s.room, name: s.acc.name, ...data });
  }
}
function petLooks(s) { // tell the room when the pet looks different (mood, hat, name, asleep)
  if (!petLife.on(22)) return;
  const pet = petOfPerson(s), sig = JSON.stringify(pet);
  if (s.petLook !== sig) petEvent(s, { do: 'look', pet });
  s.petLook = sig;
}
const petActive = s => s.status !== 'away' && !s.idleSince;
function petGreets(s) { // someone came in: the pets they pat most say hello, and their own pet greets its best friend here
  if (!petLife.on(22) || !visible(s)) return;
  const here = online().filter(x => x !== s && x.room === s.room && visible(x));
  const hello = (x, who) => {
    const pet = eco(x.acc).pet;
    if (!petActive(x) || !petLife.canTalk(pet) || now() - (x.petGreet || 0) < 5 * 60000) return;
    x.petGreet = now();
    petEvent(x, { do: 'greet', by: who.acc.name, line: petLife.greetLine(pet, who.acc.name) }, who);
  };
  const keys = new Set([s.key, ...here.map(x => x.key)]);
  const top = x => petLife.favoriteOf(eco(x.acc).pet, [...keys].filter(k => k !== x.key && accounts.has(k) && !blocks(x.acc, k) && !blocks(accounts.get(k), x.key)));
  for (const x of here) if (top(x) === s.key) hello(x, s);
  const mine = top(s), friend = here.find(x => x.key === mine);
  if (friend) hello(s, friend);
}
function petMinute() { // once a minute: needs, the one note a day, and now and then a line from one pet per room
  const talk = new Map(), rooms22 = new Map();
  for (const s of online()) {
    const e = eco(s.acc);
    if (petActive(s)) petLife.up(e.pet, now(), 6 * 60000); // awake while its person is here, also in the evening
    petLife.tick(e.pet);
    const fresh = petLife.on(22) && petActive(s) ? petLife.notice(e.pet) : null;
    const v = petLife.view(e.pet), sig = [v.mood, v.stage, v.alerts.join(','), !!v.dead, v.poops, v.surprise, !!v.trip, v.back].join('|');
    if (fresh || (s.petSig !== undefined && s.petSig !== sig)) send(s, 'eco', ecoView(s.acc));
    s.petSig = sig;
    petLooks(s);
    if (petLife.on(23) && s.room && visible(s) && petActive(s) && !v.trip && !v.dead && v.stage !== 'egg') rooms22.set(s.room, [...(rooms22.get(s.room) || []), s]);
    if (s.room && visible(s) && petActive(s) && petLife.canTalk(e.pet)) talk.set(s.room, [...(talk.get(s.room) || []), s]);
  }
  for (const list of rooms22.values()) petsMeet(list);
  for (const list of talk.values()) if (Math.random() < 0.25) { const s = pick(list); petEvent(s, { do: 'say', line: petLife.sayLine(eco(s.acc).pet) }); }
  roomPetMinute();
  if (online().length) save('accounts');
}

// ---------- the room pet in the Lobby (stage 23): anyone can feed it and play with it, and it remembers who helped ----------
const PET_ROOM = 'Lobby';
function roomPetGet() { if (!roomPet) roomPet = petLife.roomNew(now()); return petLife.roomTick(roomPet, now()); }
function roomPetSend(extra = {}, only = null) {
  if (!petLife.on(24)) return;
  const R = roomPetGet();
  for (const x of only ? [only] : online()) if (x.room === PET_ROOM) send(x, 'roompet', { ...petLife.roomView(R, x.key), ...extra });
}
function roomPetMinute() {
  if (!petLife.on(24)) return;
  const R = roomPetGet(), here = online().filter(x => x.room === PET_ROOM && visible(x) && petActive(x)), was = [R.sick, R.food < 30, R.fun < 30, R.page.length].join();
  for (const x of here) petLife.roomSeen(R, x.key);
  const line = here.length && Math.random() < .15 ? petLife.roomLine(R, here.map(x => ({ key: x.key, name: x.acc.name }))) : '';
  if (line || was !== [R.sick, R.food < 30, R.fun < 30, R.page.length].join()) roomPetSend(line ? { say: line } : {});
  save('roompet');
}

// ---------- pet races (stage 23): /race to start or join, /cheer Name. The server decides the result before anyone sees it run. ----------
const races = new Map(); // room -> { by, until, racers: [key], cheers: Map(racer -> Set(cheerer)), cheered: Set, run }
function raceSend(room, data) { for (const x of online()) if (x.room === room) send(x, 'race', { room, ...data }); }
const raceList = R => R.racers.map(k => { const x = sessionOf(k); return { name: nameOf(k), pet: x ? petOfPerson(x) : null, cheers: (R.cheers.get(k) || new Set()).size }; });
function raceCmd(s, cmd, rest) { // returns '' or why not; nothing goes into the message log
  const room = s.room, R = races.get(room), C = petLife.CFG.race;
  if (!visible(s)) return 'Races can’t see you while you’re invisible.';
  if (cmd === 'cheer') {
    if (!R || R.run) return R ? 'The pets are already running. Watch!' : 'There’s no race to cheer for. Type /race to start one!';
    const k = R.racers.find(x => lower(nameOf(x)) === lower(clean(rest, 20)) || lower(eco(accounts.get(x)).pet.name) === lower(clean(rest, 20)));
    if (!k) return `Cheer for someone in the race: ${R.racers.map(nameOf).join(', ')}.`;
    if (k === s.key) return 'Cheer for someone else’s pet!';
    if (blocks(s.acc, k) || blocks(accounts.get(k), s.key)) return 'You can’t cheer for that pet.';
    if (R.cheered.has(s.key)) return 'You already cheered in this race.';
    R.cheered.add(s.key); if (!R.cheers.has(k)) R.cheers.set(k, new Set()); R.cheers.get(k).add(s.key);
    raceSend(room, { phase: 'open', by: nameOf(R.by), until: R.until, racers: raceList(R), cheer: { by: s.acc.name, for: nameOf(k) } });
    return '';
  }
  const why = petLife.canRace(petLife.tick(eco(s.acc).pet), now()); if (why) return why;
  if (R && R.run) return 'A race is on right now. Watch, and start the next one after it!';
  if (R) {
    if (R.racers.includes(s.key)) return 'Your pet is already at the start line.';
    if (R.racers.length >= C.max) return `The race is full (${C.max} pets).`;
    if (R.racers.some(k => !petsMeetOk(s.acc, s.key, accounts.get(k), k))) return 'You can’t join this race.';
    R.racers.push(s.key);
  } else {
    races.set(room, { by: s.key, until: now() + C.joinSec * 1000, racers: [s.key], cheers: new Map(), cheered: new Set(), run: false });
    setTimeout(() => raceStart(room), C.joinSec * 1000).unref();
  }
  const N = races.get(room);
  raceSend(room, { phase: 'open', by: nameOf(N.by), until: N.until, racers: raceList(N), joined: s.acc.name });
  return '';
}
function raceStart(room) {
  const R = races.get(room); if (!R) return;
  const C = petLife.CFG.race;
  R.racers = R.racers.filter(k => { const x = sessionOf(k); return x && x.room === room && !petLife.canRace(petLife.tick(eco(x.acc).pet), now()); });
  if (R.racers.length < C.min) { races.delete(room); return raceSend(room, { phase: 'off', text: 'Not enough pets came to the start line. Type /race to try again!' }); }
  R.run = true;
  const res = petLife.race(R.racers.map(k => ({ k, pet: eco(accounts.get(k)).pet, cheers: (R.cheers.get(k) || new Set()).size })));
  let prize = 0;
  res.forEach((r, i) => { const e = eco(accounts.get(r.k)), n = petLife.raceDone(e.pet, i, now(), b => { e.points += b; }); if (i === 0) prize = n; });
  save('accounts');
  const order = res.map(r => ({ name: nameOf(r.k), pet: (() => { const x = sessionOf(r.k); return x ? petOfPerson(x) : null; })(), ms: r.ms, cheers: (R.cheers.get(r.k) || new Set()).size }));
  raceSend(room, { phase: 'run', racers: order, ms: C.runSec * 1000, winner: order[0].name, prize });
  setTimeout(() => {
    races.delete(room);
    raceSend(room, { phase: 'done', winner: order[0].name, pet: order[0].pet ? order[0].pet.name : '', prize, order: order.map(o => o.name) });
    for (const r of res) { const x = sessionOf(r.k); if (x) { send(x, 'eco', ecoView(x.acc)); petLooks(x); } }
  }, C.runSec * 1000 + 1500).unref();
}
function pushMsg(roomName, msg) {
  const r = rooms.get(roomName);
  if (!r) return;
  if (!msg.id) msg.id = rand(6);
  r.messages.push(msg);
  if (r.messages.length > MAX_HISTORY) r.messages.splice(0, r.messages.length - MAX_HISTORY);
  save('rooms');
  for (const s of online()) if (s.room === roomName) send(s, 'msg', { room: roomName, ...msg });
}
function leaveRoom(s) {
  const old = s.room;
  if (!old) return;
  s.room = null;
  if (visible(s)) pushMsg(old, { sys: 'leave', from: s.acc.name, ts: now() });
  const or = rooms.get(old);
  if (!DEFAULT_ROOMS.includes(old) && or && !or.perm && countIn(old) === 0) { rooms.delete(old); save('rooms'); } // empty member rooms vanish
}
function enterRoom(s, name) {
  if (s.room === name) return;
  leaveRoom(s);
  s.room = name;
  const r = rooms.get(name);
  send(s, 'room', { room: name, topic: r.topic, private: r.private, history: r.messages });
  if (visible(s)) pushMsg(name, { sys: 'join', from: s.acc.name, ts: now() });
  refresh();
  s.petLook = JSON.stringify(petOfPerson(s)); // what the room has just been told
  petGreets(s);
  if (name === PET_ROOM) roomPetSend({}, s);
  const R = races.get(name); if (R && !R.run) send(s, 'race', { room: name, phase: 'open', by: nameOf(R.by), until: R.until, racers: raceList(R) });
}
function pickLobby() {
  for (let i = 1; ; i++) {
    const name = i === 1 ? 'Lobby' : `Lobby ${i}`;
    if (!rooms.has(name)) rooms.set(name, { name, topic: '', private: false, messages: [] });
    if (countIn(name) < ROOM_CAP) return name;
  }
}

// ---------- http ----------
function readBody(req, cb, limit = 4096) {
  let body = '';
  req.on('data', d => { body += d; if (body.length > limit) req.destroy(); });
  req.on('end', () => { try { cb(JSON.parse(body)); } catch { cb(null); } });
}
const json = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff' }); res.end(JSON.stringify(data)); };
const fail = (res, code, error) => json(res, code, { error });

const INDEX = path.join(__dirname, 'public', 'index.html');

function login(req, res) {
  readBody(req, body => {
    if (!body) return fail(res, 400, 'Bad request.');
    const name = clean(body.name, 20);
    if (!NAME_RE.test(name)) return fail(res, 400, 'Screen names are 2–20 letters, numbers, spaces, dots or dashes, starting with a letter.');
    const key = lower(name);
    const lock = loginFails.get(key);
    if (lock && lock.until > now()) return fail(res, 429, 'Too many tries. Wait a minute and try again.');
    let acc = accounts.get(key);

    if (body.create) {
      if (acc) return fail(res, 409, 'That screen name is already taken. Try another!');
      const pw = String(body.password || '');
      if (pw.length < (TEST_SIGNUP ? 4 : 8) || pw.length > 64) return fail(res, 400, `Passwords need ${TEST_SIGNUP ? 4 : 8}–64 characters.`);
      // The very first screen name (the host's) needs no code; everyone after needs an invite.
      let invite = null;
      if (accounts.size > 0 && !TEST_SIGNUP) {
        pruneInvites();
        const code = normCode(body.invite);
        invite = code && invites.get(code);
        if (!invite) return fail(res, 403, code ? 'That invite code isn’t valid (each code works once, for 7 days). Ask a member for a new one.' : 'You need an invite code from a member to get a screen name.');
        invites.delete(code);
        save('invites');
      }
      const salt = rand(16);
      acc = {
        name, salt, hash: hashPw(pw, salt), created: now(), lastSeen: now(),
        profile: '', icon: { type: 'emoji', emoji: pick(STARTER_ICONS), bg: pick(STARTER_BGS) },
        settings: {}, offline: [], remember: [], warn: 0, warnTs: 0,
        invitedBy: invite ? invite.by : '',
      };
      accounts.set(key, acc);
      save('accounts');
    } else {
      if (!acc) return fail(res, 404, 'No member has that screen name. Click "Get a Screen Name" to make it yours.');
      let ok = false;
      if (body.rememberToken) ok = (acc.remember || []).includes(sha(body.rememberToken));
      else {
        const a = Buffer.from(hashPw(body.password || '', acc.salt), 'hex'), b = Buffer.from(acc.hash, 'hex');
        ok = a.length === b.length && crypto.timingSafeEqual(a, b);
      }
      if (!ok) {
        const f = loginFails.get(key) || { n: 0, until: 0 };
        f.n++; if (f.n >= 5) { f.until = now() + 60000; f.n = 0; }
        loginFails.set(key, f);
        return fail(res, 401, body.rememberToken ? 'Your saved sign-on expired. Please type your password.' : 'Incorrect password.');
      }
      loginFails.delete(key);
      if (acc.banned) return fail(res, 403, `This screen name is banned${acc.banned.reason ? ': ' + acc.banned.reason : '.'}`);
    }

    const token = rand();
    sessions.set(token, {
      token, key, acc, res: null, room: null, status: 'available', away: '', mood: '', idleSince: null,
      signOnAt: 0, msgTimes: [], imFrom: new Map(), autoSent: new Map(), made: now(),
    });
    let remember = null;
    if (body.remember) {
      remember = rand();
      acc.remember = [...(acc.remember || []).slice(-9), sha(remember)];
      save('accounts');
    } else if (body.rememberToken) remember = body.rememberToken;
    json(res, 200, { session: token, name: acc.name, remember, created: !!body.create });
  });
}

function events(req, res, url) {
  const s = sessions.get(url.searchParams.get('s') || '');
  if (!s) { res.writeHead(401); return res.end('signed off'); }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });

  if (s.res) { const old = s.res; s.res = null; old.end(); } // same session reconnecting
  for (const other of online()) {                           // same screen name elsewhere: bump it off
    if (other !== s && other.key === s.key) {
      send(other, 'kicked', { reason: 'You signed on from another location.' });
      const old = other.res;
      other.kicked = true;
      other.res = null;
      old.end();
      leaveRoom(other);
      sessions.delete(other.token);
    }
  }
  s.res = res;
  if (!s.signOnAt) s.signOnAt = now();
  const acc = s.acc;
  petLife.up(petLife.tick(eco(acc).pet), now(), 6 * 60000); // its person is here
  send(s, 'hello', {
    now: now(),
    me: { name: acc.name, admin: s.key === ADMIN, created: acc.created, profile: acc.profile, icon: iconDesc(acc), settings: acc.settings || {}, warn: warnLevel(acc), eco: ecoView(acc) },
    shop: SHOP, petCat: petLife.on(22) ? petLife.CATALOG : null,
    offline: acc.offline || [],
    friends: friendsView(acc),
  });
  if ((acc.offline || []).length) { acc.offline = []; save('accounts'); }
  const target = s.room && rooms.has(s.room) && countIn(s.room) < ROOM_CAP ? s.room : pickLobby();
  s.room = null;
  enterRoom(s, target);

  const ping = setInterval(() => res.write(': ping\n\n'), 20000);
  res.on('close', () => {
    clearInterval(ping);
    if (s.res !== res) return; // replaced by a newer connection
    s.res = null;
    if (s.kicked) return;
    const room = s.room;
    leaveRoom(s);
    s.room = room; // rejoin the same room on reconnect
    acc.lastSeen = now();
    save('accounts');
    refresh();
  });
}

function api(req, res) {
  readBody(req, body => {
    const s = body && sessions.get(body.s);
    if (!s || (!s.res && body.type !== 'signoff')) return fail(res, 401, 'You are signed off.');
    const acc = s.acc;
    const ok = () => { res.writeHead(204); res.end(); };

    const rateOk = () => {
      const lvl = warnLevel(acc);
      if (lvl >= 100) return 'Your warning level is 100%. Cool down for a bit.';
      const limit = Math.max(2, Math.round(8 * (1 - lvl / 125)));
      s.msgTimes = s.msgTimes.filter(t => now() - t < 5000);
      if (s.msgTimes.length >= limit) return 'Slow down a little!';
      s.msgTimes.push(now());
      return null;
    };

    switch (body.type) {
      case 'newinvite': { // a one-use code for a friend to make a screen name
        pruneInvites();
        const mine = [...invites.entries()].filter(([, v]) => v.by === s.key);
        if (mine.length >= INVITE_MAX_OPEN) return fail(res, 429, `You already have ${INVITE_MAX_OPEN} unused invite codes. Wait until one is used or expires (7 days).`);
        let code; do code = newCode(); while (invites.has(code));
        invites.set(code, { by: s.key, made: now() });
        save('invites');
        return json(res, 200, { code: showCode(code), days: INVITE_DAYS, open: mine.length + 1 });
      }
      case 'say': {
        const text = clean(body.text, 500);
        if (!text || !s.room) return ok();
        const err = rateOk(); if (err) return fail(res, 429, err);
        const roll = /^\/\/roll\b(.*)$/i.exec(text);
        if (roll) {
          const dice = Math.min(15, Math.max(1, Number((/-dice\s*(\d+)/i.exec(roll[1]) || [])[1]) || 2));
          const sides = Math.min(999, Math.max(2, Number((/-sides\s*(\d+)/i.exec(roll[1]) || [])[1]) || 6));
          const results = Array.from({ length: dice }, () => 1 + crypto.randomInt(sides));
          pushMsg(s.room, { sys: 'roll', from: acc.name, text: `rolled ${dice} ${sides}-sided ${dice === 1 ? 'die' : 'dice'}: ${results.join(' ')}`, ts: now() });
          return ok();
        }
        const rc = petLife.on(24) && /^\/(race|cheer)\b\s*(.*)$/i.exec(text);
        if (rc) { const why = raceCmd(s, rc[1].toLowerCase(), rc[2]); return why ? fail(res, 400, why) : ok(); }
        const me = /^\/me\s+/i.test(text);
        pushMsg(s.room, { from: acc.name, text: me ? text.replace(/^\/me\s+/i, '') : text, style: cleanStyle(body.style), me: me || undefined, ts: now() });
        petLife.chatted(petLife.tick(eco(acc).pet)); // talking together counts for how it grows up
        return ok();
      }
      case 'room': {
        const name = clean(body.room, 24).replace(/[^\w .\-'!?&#]/g, '').trim();
        if (!name) return fail(res, 400, 'Pick a room name.');
        let r = rooms.get(name) || [...rooms.values()].find(x => lower(x.name) === lower(name));
        if (!r) {
          if (rooms.size >= MAX_ROOMS) return fail(res, 400, 'There are too many rooms right now.');
          r = { name, topic: '', private: !!body.private, messages: [] };
          rooms.set(name, r);
          save('rooms');
        } else if (r.name !== s.room && countIn(r.name) >= ROOM_CAP) {
          return fail(res, 409, `"${r.name}" is full (${ROOM_CAP} people). Try another room!`);
        }
        enterRoom(s, r.name);
        return ok();
      }
      case 'topic': {
        const r = rooms.get(s.room);
        if (!r) return ok();
        r.topic = clean(body.text, 80);
        pushMsg(r.name, { sys: 'topic', from: acc.name, text: r.topic, ts: now() });
        refresh();
        return ok();
      }
      case 'typing': {
        if (!visible(s)) return ok();
        for (const x of online()) if (x.room === s.room && x !== s) send(x, 'typing', { room: s.room, name: acc.name });
        return ok();
      }
      case 'im': {
        const key = lower(body.to);
        const tacc = accounts.get(key);
        const text = clean(body.text, 1000);
        if (!tacc) return fail(res, 404, `There's no member named ${clean(body.to, 20)}.`);
        if (!text) return ok();
        if (blocks(tacc, s.key)) return fail(res, 404, `${tacc.name} is not available right now.`);
        const err = rateOk(); if (err) return fail(res, 429, err);
        const m = { from: acc.name, to: tacc.name, text, style: cleanStyle(body.style), ts: now() };
        const t = sessionOf(key);
        if (!t) {
          tacc.offline = [...(tacc.offline || []), m].slice(-50);
          save('accounts');
          return json(res, 202, { offline: true });
        }
        send(t, 'im', m);
        if (t !== s) send(s, 'im', m);
        t.imFrom.set(s.key, now());
        if (t.status === 'away' && t.away && now() - (t.autoSent.get(s.key) || 0) > 5 * 60000) {
          t.autoSent.set(s.key, now());
          const auto = { from: tacc.name, to: acc.name, text: t.away, ts: now(), auto: true };
          send(s, 'im', auto);
          send(t, 'im', auto);
        }
        return ok();
      }
      case 'call': { // voice call steps, relayed between two signed-on people; the audio itself is peer-to-peer
        const kind = String(body.kind || '');
        if (!CALL_KINDS.includes(kind)) return fail(res, 400, 'Unknown call step.');
        const t = sessionOf(lower(body.to));
        const id = String(body.id || '').slice(0, 40);
        if (!id) return fail(res, 400, 'Missing call id.');
        if (!t || t === s || (kind === 'ring' && !visible(t))) return fail(res, 404, `${clean(body.to, 20)} is offline, so you can't call them right now.`);
        if (blocks(t.acc, s.key) || blocks(acc, t.key)) return fail(res, 404, `${t.acc.name} is not available right now.`);
        if (kind === 'ring') {
          s.callRings = (s.callRings || []).filter(x => now() - x < 60000);
          if (s.callRings.length >= 6) return fail(res, 429, 'Too many calls. Wait a minute.');
          s.callRings.push(now());
        }
        let data;
        if (kind === 'offer' || kind === 'answer' || kind === 'ice') {
          data = body.data;
          if (!data || typeof data !== 'object' || JSON.stringify(data).length > 20000) return fail(res, 400, 'Bad call data.');
        }
        send(t, 'call', { from: acc.name, kind, id, data });
        return ok();
      }
      case 'imtyping': {
        const t = sessionOf(lower(body.to));
        if (t && !blocks(t.acc, s.key)) send(t, 'imtyping', { from: acc.name });
        return ok();
      }
      case 'status': {
        if (body.status !== undefined) {
          if (!STATUSES.includes(body.status)) return fail(res, 400, 'Unknown status.');
          const wasVisible = visible(s);
          s.status = body.status;
          if (s.status !== 'away') s.autoSent.clear();
          if (s.room && wasVisible !== visible(s)) pushMsg(s.room, { sys: visible(s) ? 'join' : 'leave', from: acc.name, ts: now() });
        }
        if (body.away !== undefined) s.away = cleanML(body.away, 300).trim();
        if (body.mood !== undefined) s.mood = clean(body.mood, 80);
        refresh();
        return ok();
      }
      case 'idle': {
        const secs = Math.min(86400, Math.max(0, Number(body.idleSeconds) || 0));
        s.idleSince = body.idle ? now() - secs * 1000 : null;
        refresh();
        return ok();
      }
      case 'profile': {
        acc.profile = cleanML(body.profile, 2000);
        save('accounts');
        return ok();
      }
      case 'icon': {
        if (body.avatar) {
          const a = cleanAvatar(body.avatar);
          if (!a) return fail(res, 400, 'That avatar has a part I don’t know.');
          const old = acc.icon || {};
          acc.icon = { type: 'avatar', a, emoji: old.emoji, bg: old.bg, v: old.v || 0 };
        } else if (body.image) {
          if (!IMAGE_RE.test(body.image) || body.image.length > 60000) return fail(res, 400, 'That picture is too big. Try a smaller one.');
          acc.icon = { type: 'image', data: body.image, v: ((acc.icon && acc.icon.v) || 0) + 1 };
        } else {
          const emoji = clean(body.emoji, 16);
          if (!emoji || /[\w<>"'&]/.test(emoji)) return fail(res, 400, 'Pick an emoji.');
          acc.icon = { type: 'emoji', emoji, bg: HEX.test(body.bg) ? body.bg : '#5cc6f5', v: (acc.icon && acc.icon.v) || 0 };
        }
        save('accounts');
        refresh();
        return json(res, 200, { icon: iconDesc(acc) });
      }
      case 'settings': {
        const st = body.settings;
        if (!st || typeof st !== 'object' || Array.isArray(st)) return fail(res, 400, 'Bad settings.');
        acc.settings = st;
        save('accounts');
        return ok();
      }
      case 'info': {
        const t = accounts.get(lower(body.name));
        if (!t) return fail(res, 404, 'No member by that name.');
        const ts = sessionOf(lower(body.name));
        const on = ts && (visible(ts) || ts === s) && !blocks(t, s.key);
        return json(res, 200, {
          name: t.name, created: t.created, lastSeen: t.lastSeen, profile: t.profile, icon: iconDesc(t), warn: warnLevel(t),
          online: !!on, status: on ? ts.status : 'offline', away: on ? ts.away : '', mood: on ? ts.mood : '',
          idleSince: on ? ts.idleSince : null, signOnAt: on ? ts.signOnAt : null,
          pet: petLook(petLife.tick(eco(t).pet)), care: petLife.publicView(eco(t).pet), galaxy: eco(t).galaxy, colony: civ.summary(lower(t.name)),
        });
      }
      case 'directory': {
        const list = [...accounts.values()].map(t => {
          const ts = sessionOf(lower(t.name));
          const on = !!ts && (visible(ts) || ts === s);
          return { name: t.name, online: on, status: on ? ts.status : 'offline', mood: on ? ts.mood : '', icon: iconDesc(t), profile: (t.profile || '').slice(0, 160), lastSeen: t.lastSeen };
        }).sort((a, b) => (b.online - a.online) || a.name.localeCompare(b.name));
        return json(res, 200, { list });
      }
      case 'warn': {
        const key = lower(body.name);
        const t = accounts.get(key);
        if (!t || key === s.key) return fail(res, 400, 'You can’t warn that member.');
        const last = s.imFrom.get(key);
        if (!last || now() - last > 10 * 60000) return fail(res, 403, `You can only warn someone right after they IM you.`);
        s.imFrom.delete(key);
        const level = Math.min(100, warnLevel(t) + (body.anon ? 3 : 10));
        t.warn = level; t.warnTs = now();
        save('accounts');
        const ts = sessionOf(key);
        if (ts) send(ts, 'warned', { by: body.anon ? null : acc.name, level });
        refresh();
        return json(res, 200, { level });
      }
      case 'invite': {
        const r = rooms.get(s.room);
        if (!r) return ok();
        const names = (Array.isArray(body.to) ? body.to : [body.to]).slice(0, 20).map(lower);
        let sent = 0;
        for (const key of names) {
          const t = sessionOf(key);
          if (!t || t === s || blocks(t.acc, s.key)) continue;
          send(t, 'invite', { from: acc.name, room: r.name, private: r.private, message: clean(body.message, 140) });
          sent++;
        }
        return json(res, 200, { sent });
      }
      case 'daily': { // once per calendar day (host PC's clock); streaks add up to +70
        const e = eco(acc);
        const d = new Date(), today = dayKey(d);
        if (e.daily.last === today) return json(res, 200, { awarded: false, eco: ecoView(acc) });
        const y = new Date(d); y.setDate(d.getDate() - 1);
        e.daily.streak = e.daily.last === dayKey(y) ? e.daily.streak + 1 : 1;
        e.daily.last = today;
        const amount = 50 + 10 * Math.min(e.daily.streak - 1, 7);
        e.points += amount;
        save('accounts');
        return json(res, 200, { awarded: true, amount, streak: e.daily.streak, eco: ecoView(acc) });
      }
      case 'buy': {
        const e = eco(acc), id = String(body.item || ''), it = SHOP[id];
        if (!it || it.find) return fail(res, 404, 'That item isn’t in the shop.');
        let price;
        if (it.levels) {
          const cur = it.cat === 'grow' ? e.pet.level : e.galaxy.orbits;
          if (cur > it.levels.length) return fail(res, 400, 'Already fully upgraded!');
          price = it.levels[cur - 1];
        } else {
          if (e.owned.includes(id)) return fail(res, 400, 'You already own that.');
          price = it.price;
        }
        if (e.points < price) return fail(res, 400, `You need ${price - e.points} more Bubbles for that.`);
        e.points -= price;
        const key = id.split(':')[1];
        if (it.cat === 'grow') e.pet.level++;
        else if (it.cat === 'orbits') e.galaxy.orbits++;
        else {
          e.owned.push(id);
          // put new things on right away
          if (['species', 'color', 'home'].includes(it.cat)) e.pet[it.cat] = key;
          else if (it.cat === 'hat') e.pet.hat = key;
          else if (it.cat === 'sun' || it.cat === 'theme') e.galaxy[it.cat] = key;
          else if (it.cat === 'planet' && e.galaxy.planets.length < orbitSlots(e.galaxy)) e.galaxy.planets.push(key);
          else if (it.cat === 'deco') e.galaxy.decos.push(key);
        }
        save('accounts');
        petLooks(s);
        return json(res, 200, { eco: ecoView(acc), price });
      }
      case 'equip': {
        const e = eco(acc), id = String(body.item || ''), it = SHOP[id];
        if (!it || !e.owned.includes(id)) return fail(res, 400, 'You don’t own that yet.');
        const key = id.split(':')[1];
        if (['species', 'color', 'home'].includes(it.cat)) e.pet[it.cat] = key;
        else if (it.cat === 'hat') e.pet.hat = e.pet.hat === key ? '' : key;
        else if (it.cat === 'sun' || it.cat === 'theme') e.galaxy[it.cat] = key;
        else if (it.cat === 'planet') {
          const i = e.galaxy.planets.indexOf(key);
          if (i >= 0) e.galaxy.planets.splice(i, 1);
          else if (e.galaxy.planets.length >= orbitSlots(e.galaxy)) return fail(res, 400, 'All your orbits are full. Buy More Orbits, or put a planet away first.');
          else e.galaxy.planets.push(key);
        } else if (it.cat === 'deco') {
          const i = e.galaxy.decos.indexOf(key);
          if (i >= 0) e.galaxy.decos.splice(i, 1); else e.galaxy.decos.push(key);
        }
        save('accounts');
        petLooks(s);
        return json(res, 200, { eco: ecoView(acc) });
      }
      case 'care': { // feed, toys, play, clean, medicine, hatch, return… (what exists depends on the stage in pet.js)
        const e = eco(acc);
        if (body.action === 'view') return json(res, 200, { eco: ecoView(acc) });
        let friend = null, trip = {};
        if (petLife.on(23) && body.action === 'trip') {
          petLife.tick(e.pet);
          trip.planets = civ.colonyNames(s.key);
          const pk = body.arg && body.arg.pal ? lower(clean(body.arg.pal, 20)) : '';
          if (pk) {
            if (!alongOk(acc, pk)) return fail(res, 400, 'That pet can’t come along right now.');
            friend = accounts.get(pk);
            const why = petLife.canGo(petLife.tick(eco(friend).pet), now());
            if (why) return fail(res, 400, why);
            trip.pal = { k: pk, owner: friend.name, pet: eco(friend).pet.name };
          }
        }
        const r = petLife.act(e.pet, String(body.action || ''), body.arg, {
          ...trip,
          award: n => { e.points += n; },
          spend: n => { const paid = Math.min(e.points, n); e.points -= paid; return paid; },
        });
        if (friend && r.trip) { // the friend's pet is out for just as long and finds something of its own
          const fp = eco(friend).pet, T = e.pet.life.trip, fs = sessionOf(trip.pal.k);
          petLife.setOff(fp, now(), { place: T.place, h: T.h, planet: T.planet, pal: { k: s.key, owner: acc.name, pet: e.pet.name }, guest: true });
          petLife.meet(e.pet, s.key, fp, trip.pal.k, now(), true);
          if (fs) { petLooks(fs); send(fs, 'eco', ecoView(friend)); }
        }
        if (r.ok && r.find && r.find.kind === 'hat' && !e.owned.includes('hat:' + r.find.key)) e.owned.push('hat:' + r.find.key);
        save('accounts');
        petLooks(s);
        if (r.error) return json(res, 400, { error: r.error, eco: ecoView(acc) });
        return json(res, 200, { ...r, eco: ecoView(acc) });
      }
      case 'petname': {
        const name = clean(body.name, 16);
        if (!name) return fail(res, 400, 'Give your pet a name.');
        eco(acc).pet.name = name;
        save('accounts');
        petLooks(s);
        return json(res, 200, { eco: ecoView(acc) });
      }
      case 'petpal': { // "may your pet come along on adventures?": ask, then yes once (or no, or stop)
        const k = lower(clean(body.name, 20)), t = accounts.get(k), what = String(body.do || '');
        if (!petLife.on(23) || !t || !isFriend(acc, k) || !isFriend(t, s.key) || !petsMeetOk(acc, s.key, t, k)) return fail(res, 404, 'You can only ask your friends.');
        const mine = eco(acc).pet, theirs = eco(t).pet;
        let msg = '';
        if (what === 'ask') {
          if (petLife.mayJoin(mine, k) && petLife.mayJoin(theirs, s.key)) msg = `${theirs.name} may already come along. Pick it when you plan an adventure.`;
          else if ((mine.asks || []).includes(k)) { petLife.setAlong(mine, k, true); petLife.setAlong(theirs, s.key, true); msg = `${mine.name} and ${theirs.name} can travel together now!`; }
          else msg = petLife.askAlong(theirs, s.key) ? `${t.name} can say yes on the pet card.` : `You already asked. ${t.name} can say yes on the pet card.`;
        } else if (what === 'yes') {
          if (!(mine.asks || []).includes(k)) return fail(res, 400, 'They haven’t asked.');
          petLife.setAlong(mine, k, true); petLife.setAlong(theirs, s.key, true); msg = `${mine.name} and ${theirs.name} can travel together now!`;
        } else if (what === 'no') petLife.setAlong(mine, k, false);
        else if (what === 'stop') { petLife.setAlong(mine, k, false); petLife.setAlong(theirs, s.key, false); msg = `${mine.name} and ${theirs.name} travel on their own now.`; }
        else return fail(res, 400, 'Unknown action.');
        save('accounts');
        const ts = sessionOf(k); if (ts && what !== 'no') send(ts, 'eco', ecoView(t));
        return json(res, 200, { ok: true, msg, eco: ecoView(acc) });
      }
      case 'roompet': { // the Lobby's pet: view, feed, play, cure
        if (!petLife.on(24) || s.room !== PET_ROOM) return fail(res, 404, 'The room pet lives in the Lobby.');
        const what = String(body.do || 'view');
        if (what === 'view') return json(res, 200, { room: petLife.roomView(roomPetGet(), s.key) });
        const r = petLife.roomAct(roomPetGet(), { key: s.key, name: acc.name }, what, now());
        if (r.error) return json(res, 400, { error: r.error, room: petLife.roomView(roomPet, s.key) });
        save('roompet');
        roomPetSend({ did: { by: acc.name, what, cured: !!r.cured } });
        return json(res, 200, { ok: true, msg: r.msg, room: petLife.roomView(roomPet, s.key) });
      }
      case 'petegg': { // two best friends' pets have an egg: one asks, the other says yes, and each owner gets one
        const k = lower(clean(body.name, 20)), t = accounts.get(k), what = String(body.do || '');
        if (!petLife.on(24) || !t || !petsMeetOk(acc, s.key, t, k)) return fail(res, 404, 'You can only ask a best friend’s pet.');
        const mine = petLife.tick(eco(acc).pet), theirs = petLife.tick(eco(t).pet), ts = sessionOf(k);
        if (what === 'no') { petLife.eggDrop(mine, k); save('accounts'); return json(res, 200, { ok: true, msg: '', eco: ecoView(acc) }); }
        if (petLife.palOf(mine, s.key, theirs, k) !== 'best') return fail(res, 400, `${mine.name} and ${theirs.name} need to be best friends first.`);
        const why = petLife.canEgg(mine, now()) || petLife.canEgg(theirs, now()).replace(/^There is no room/, `${t.name} has no room`);
        if (what !== 'ask' && what !== 'yes') return fail(res, 400, 'Unknown action.');
        if (why) return fail(res, 400, why);
        let msg;
        if (what === 'ask' && !petLife.eggAsked(mine, k)) msg = petLife.eggAsk(theirs, s.key) ? `${t.name} can say yes on the pet card.` : `You already asked. ${t.name} can say yes on the pet card.`;
        else {
          if (!petLife.eggAsked(mine, k)) return fail(res, 400, 'They haven’t asked.');
          petLife.eggDrop(mine, k); petLife.eggDrop(theirs, s.key);
          const a = petLife.makeEgg(mine, theirs, now()), b = petLife.makeEgg(theirs, mine, now());
          msg = `An egg! ${a.name} is waiting with your other pets. Switch to it on the card when you’re ready.`;
          if (ts) send(ts, 'toast', { text: `${mine.name} and ${theirs.name} have an egg! ${b.name} is waiting on your pet card.` });
        }
        save('accounts');
        if (ts) send(ts, 'eco', ecoView(t));
        return json(res, 200, { ok: true, msg, eco: ecoView(acc) });
      }
      case 'petdo': { // pat a pet in this room, or throw it a snack
        const t = sessionOf(lower(body.to)), kind = body.do === 'snack' ? 'snack' : 'pat';
        if (!t || t === s || !s.room || t.room !== s.room || !visible(t) || blocks(t.acc, s.key) || blocks(acc, t.key)) return fail(res, 404, 'That pet isn’t here right now.');
        s.petTimes = (s.petTimes || []).filter(x => now() - x < 10000);
        if (s.petTimes.length >= 8) return fail(res, 429, 'Slow down a little!');
        s.petTimes.push(now());
        const r = petLife.friendAct(eco(t.acc).pet, kind, { key: s.key, name: acc.name });
        if (r.error) return fail(res, 400, r.error);
        if (!r.again) {
          if (petLife.on(23) && kind === 'pat') petLife.meet(petLife.tick(eco(acc).pet), s.key, eco(t.acc).pet, t.key, now());
          save('accounts');
          petEvent(t, { do: r.did, by: acc.name, food: r.food, taste: r.taste }, s);
          send(t, 'eco', ecoView(t.acc));
          petLooks(t);
        }
        return json(res, 200, { ok: true, msg: r.msg || '' });
      }
      case 'friend': { // request, accept, decline, cancel, remove
        const action = String(body.action || '');
        const tk = lower(clean(body.name, 20)), tacc = accounts.get(tk);
        if (!tacc || tk === s.key) return fail(res, 404, `There's no member named ${clean(body.name, 20)}.`);
        const add = (a, f, k) => { a[f] = a[f] || []; if (!a[f].includes(k)) a[f].push(k); };
        const del = (a, f, k) => { a[f] = (a[f] || []).filter(x => x !== k); };
        let noteThem = null;
        if (action === 'request' && (acc.freqIn || []).includes(tk)) body.action = 'accept'; // they already asked you
        switch (body.action) {
          case 'request':
            if (isFriend(acc, tk)) return fail(res, 409, `${tacc.name} is already your friend.`);
            if ((acc.freqOut || []).includes(tk)) return fail(res, 409, `You already asked ${tacc.name}.`);
            if (blocks(tacc, s.key)) return fail(res, 404, `${tacc.name} is not available right now.`);
            if ((acc.freqOut || []).length >= 50 || (acc.friends || []).length >= FRIEND_MAX) return fail(res, 429, 'You have too many friends or open requests.');
            add(acc, 'freqOut', tk); add(tacc, 'freqIn', s.key);
            noteThem = { kind: 'request', name: acc.name };
            break;
          case 'accept':
            if (!(acc.freqIn || []).includes(tk)) return fail(res, 404, `${tacc.name} hasn't asked to be your friend.`);
            del(acc, 'freqIn', tk); del(acc, 'freqOut', tk); del(tacc, 'freqIn', s.key); del(tacc, 'freqOut', s.key);
            add(acc, 'friends', tk); add(tacc, 'friends', s.key);
            noteThem = { kind: 'accepted', name: acc.name };
            break;
          case 'decline': del(acc, 'freqIn', tk); del(tacc, 'freqOut', s.key); break;
          case 'cancel': del(acc, 'freqOut', tk); del(tacc, 'freqIn', s.key); break;
          case 'remove': del(acc, 'friends', tk); del(tacc, 'friends', s.key); break;
          default: return fail(res, 400, 'Unknown friend action.');
        }
        save('accounts');
        pushFriends(tk, noteThem);
        return json(res, 200, friendsView(acc));
      }
      case 'dm': {
        const tk = lower(clean(body.to, 20)), tacc = accounts.get(tk);
        if (!tacc || !isFriend(acc, tk)) return fail(res, 403, 'You can only DM friends.');
        if (blocks(tacc, s.key)) return fail(res, 404, `${tacc.name} is not available right now.`);
        const text = cleanML(body.text, 2000).trim();
        if (!text) return ok();
        const err = rateOk(); if (err) return fail(res, 429, err);
        const m = { id: rand(8), from: acc.name, text, style: cleanStyle(body.style), ts: now() };
        dmPush(acc, tk, m);
        return json(res, 200, { id: m.id });
      }
      case 'dmhist': { // newest 100 (or 100 before an id); reading the newest marks them read
        const tk = lower(clean(body.with, 20));
        const arr = dms.get(pairKey(s.key, tk)) || [];
        if (!isFriend(acc, tk) && !arr.length) return fail(res, 403, 'You can only DM friends.');
        let end = arr.length;
        if (body.before) { const i = arr.findIndex(m => m.id === body.before); if (i >= 0) end = i; }
        const start = Math.max(0, end - 100);
        if (!body.before && acc.dmUnread && acc.dmUnread[tk]) { delete acc.dmUnread[tk]; save('accounts'); }
        return json(res, 200, { list: arr.slice(start, end), more: start > 0, friend: isFriend(acc, tk) });
      }
      case 'dmread': {
        const tk = lower(clean(body.with, 20));
        if (acc.dmUnread && acc.dmUnread[tk]) { delete acc.dmUnread[tk]; save('accounts'); }
        return ok();
      }
      case 'admin': { // host-only moderation
        if (s.key !== ADMIN) return fail(res, 403, 'Only the admin can do that.');
        const act = String(body.action || '');
        const boot = (k, reason) => {
          for (const x of [...sessions.values()]) {
            if (x.key !== k) continue;
            if (x.res) { send(x, 'kicked', { reason }); const r0 = x.res; x.kicked = true; x.res = null; r0.end(); }
            leaveRoom(x);
            sessions.delete(x.token);
          }
          refresh();
        };
        if (act === 'kick' || act === 'ban' || act === 'unban') {
          const tk = lower(clean(body.name, 20)), tacc = accounts.get(tk);
          if (!tacc) return fail(res, 404, `There's no member named ${clean(body.name, 20)}.`);
          if (tk === ADMIN) return fail(res, 400, 'You can’t do that to yourself.');
          if (act === 'kick') { boot(tk, 'You were kicked by the admin. You can sign on again.'); return json(res, 200, { done: `${tacc.name} was kicked.` }); }
          if (act === 'unban') { delete tacc.banned; save('accounts'); return json(res, 200, { done: `${tacc.name} is unbanned.` }); }
          const reason = clean(body.reason, 120);
          tacc.banned = { ts: now(), reason };
          tacc.remember = [];
          save('accounts');
          boot(tk, `You were banned by the admin${reason ? ': ' + reason : '.'}`);
          return json(res, 200, { done: `${tacc.name} is banned.` });
        }
        if (act === 'list') {
          return json(res, 200, {
            banned: [...accounts.values()].filter(a => a.banned).map(a => ({ name: a.name, reason: a.banned.reason || '', ts: a.banned.ts })),
            members: [...accounts.values()].map(a => a.name).sort((x, y) => x.localeCompare(y)),
            rooms: [...rooms.values()].map(r => ({ name: r.name, perm: !!r.perm || DEFAULT_ROOMS.includes(r.name), count: countIn(r.name) })),
          });
        }
        if (act === 'addroom') {
          const name = clean(body.room, 24).replace(/[^\w .\-'!?&#]/g, '').trim();
          if (!name) return fail(res, 400, 'Pick a room name.');
          if ([...rooms.keys()].some(n => lower(n) === lower(name))) {
            const r = [...rooms.values()].find(x => lower(x.name) === lower(name)); r.perm = true; r.private = false;
          } else rooms.set(name, { name, topic: clean(body.topic, 80), private: false, perm: true, messages: [] });
          removedRooms = removedRooms.filter(n => lower(n) !== lower(name)); save('admin');
          save('rooms'); refresh();
          return json(res, 200, { done: `"${name}" is now a permanent room.` });
        }
        const r = rooms.get(String(body.room || ''));
        if (!r) return fail(res, 404, 'No such room.');
        if (act === 'delroom') {
          if (r.name === 'Lobby' || r.name === GALAXY_ROOM) return fail(res, 400, `${r.name} can’t be deleted.`);
          rooms.delete(r.name);
          if (DEFAULT_ROOMS.includes(r.name)) { removedRooms.push(r.name); save('admin'); }
          save('rooms');
          for (const x of online()) if (x.room === r.name) { x.room = null; send(x, 'toast', { text: `The admin closed "${r.name}".` }); enterRoom(x, pickLobby()); }
          refresh();
          return json(res, 200, { done: `"${r.name}" was deleted.` });
        }
        if (act === 'delmsg') {
          const i = r.messages.findIndex(m => m.id && m.id === String(body.id || ''));
          if (i < 0) return fail(res, 404, 'That message is already gone.');
          r.messages.splice(i, 1); save('rooms');
          for (const x of online()) if (x.room === r.name) send(x, 'delmsg', { room: r.name, id: body.id });
          return json(res, 200, { done: 'Message deleted.' });
        }
        if (act === 'clearroom') {
          r.messages = []; save('rooms');
          for (const x of online()) if (x.room === r.name) send(x, 'clearroom', { room: r.name });
          return json(res, 200, { done: `Cleared the chat in "${r.name}".` });
        }
        return fail(res, 400, 'Unknown admin action.');
      }
      case 'signoff': {
        if (body.forget && body.rememberToken) {
          acc.remember = (acc.remember || []).filter(h => h !== sha(body.rememberToken));
          save('accounts');
        }
        sessions.delete(s.token);
        ok();
        if (s.res) s.res.end();
        return;
      }
      default: {
        if (/^civ\.\w+$/.test(String(body.type))) {
          const r = civ.api(s.key, acc.name, body);
          return r.error ? fail(res, r.code || 400, r.error) : json(res, 200, r);
        }
        return fail(res, 400, 'Unknown request.');
      }
    }
  }, 80000);
}

function icon(req, res, name) {
  const acc = accounts.get(lower(decodeURIComponent(name)));
  const m = acc && acc.icon && acc.icon.type === 'image' && /^data:(image\/\w+);base64,(.*)$/.exec(acc.icon.data);
  if (!m) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': m[1], 'Cache-Control': 'max-age=86400' });
  res.end(Buffer.from(m[2], 'base64'));
}

function handler(req, res) {
  if (!hostOk(req.headers.host)) { res.writeHead(421, { 'Content-Type': 'text/plain' }); return res.end('Wrong address for AeroChat.'); }
  if (req.method !== 'GET' && !originOk(req)) { res.writeHead(403, { 'Content-Type': 'text/plain' }); return res.end('Requests from other websites are not allowed.'); }
  const url = new URL(req.url, 'http://x');
  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return fs.createReadStream(INDEX).pipe(res);
  }
  if (req.method === 'GET' && url.pathname === '/civ-ui.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return fs.createReadStream(path.join(__dirname, 'public', 'civ-ui.js')).pipe(res);
  }
  // static design files: a fixed list plus art/<name>.<svg|webp|png>, nothing else
  const STATIC = { '/aero.css': 'text/css; charset=utf-8', '/chat.css': 'text/css; charset=utf-8', '/art.js': 'text/javascript; charset=utf-8', '/design.html': 'text/html; charset=utf-8', '/scene.css': 'text/css; charset=utf-8', '/scene.js': 'text/javascript; charset=utf-8', '/menu.js': 'text/javascript; charset=utf-8', '/handmade.css': 'text/css; charset=utf-8', '/handmade.js': 'text/javascript; charset=utf-8', '/pixel.css': 'text/css; charset=utf-8', '/pixel.js': 'text/javascript; charset=utf-8', '/avatar.js': 'text/javascript; charset=utf-8', '/pres.js': 'text/javascript; charset=utf-8', '/pxpet.js': 'text/javascript; charset=utf-8', '/voice.js': 'text/javascript; charset=utf-8' };
  // also img/aNN.jpg: the Stage 4 backdrop and planet photos
  const artM = /^\/art\/([a-z0-9-]{1,60})\.(svg|webp|png)$/.exec(url.pathname) || /^\/img\/(a[0-9]{1,3}|insta|wall-[a-z]{1,20})\.(jpg)$/.exec(url.pathname);
  if (req.method === 'GET' && (STATIC[url.pathname] || artM)) {
    const file = path.join(__dirname, 'public', url.pathname.slice(1));
    const type = STATIC[url.pathname] || { svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' }[artM[2]];
    return fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': artM ? 'public, max-age=86400' : 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      fs.createReadStream(file).pipe(res);
    });
  }
  if (req.method === 'GET' && url.pathname === '/events') return events(req, res, url);
  if (req.method === 'GET' && url.pathname.startsWith('/icon/')) return icon(req, res, url.pathname.slice(6));
  if (req.method === 'POST' && url.pathname === '/login') return login(req, res);
  if (req.method === 'POST' && url.pathname === '/api') return api(req, res);
  if (req.method === 'POST' && url.pathname === '/dmfile') return dmUpload(req, res, url);
  if (req.method === 'GET' && url.pathname.startsWith('/dmfile/')) return dmDownload(req, res, url, url.pathname.slice(8));
  res.writeHead(404); res.end('not found');
}

// ---------- start ----------
function tailscaleIPs() {
  const out = [];
  for (const addrs of Object.values(os.networkInterfaces())) {
    for (const a of addrs || []) {
      if (a.family !== 'IPv4') continue;
      const [x, y] = a.address.split('.').map(Number);
      if (x === 100 && y >= 64 && y <= 127) out.push(a.address); // 100.64.0.0/10 = Tailscale
    }
  }
  return out;
}

// Starts listening. Resolves with the addresses it bound; a host that is already
// in use (say, another copy of the server) is reported in `failed` instead.
function start({ dataDir, log = console.log } = {}) {
  if (dataDir) { fs.mkdirSync(dataDir, { recursive: true }); DATA_DIR = dataDir; }
  load();
  findPublicHost();
  civ.init({
    dataDir: DATA_DIR,
    notify: (key, event, data) => { const s = sessionOf(key); if (s) send(s, event, data); },
    // game news goes only to its own room (Joey: it was spam in the normal rooms), tagged with the player it's about
    broadcast: (text, who) => pushMsg(GALAXY_ROOM, { sys: 'galaxy', who: who || 'Galaxy', text, ts: now() }),
    award: (key, n) => {
      const acc = accounts.get(key);
      if (!acc) return;
      eco(acc).points += n;
      save('accounts');
      const s = sessionOf(key);
      if (s) send(s, 'eco', ecoView(acc));
    },
    spend: (key, n) => {
      const acc = accounts.get(key);
      if (!acc || eco(acc).points < n) return false;
      eco(acc).points -= n;
      save('accounts');
      const s = sessionOf(key);
      if (s) send(s, 'eco', ecoView(acc));
      return eco(acc).points;
    },
    petOf: key => { // the pet helps at one colony: civ.js only gets this snapshot
      const acc = accounts.get(key);
      if (!acc) return null;
      const L = eco(acc).pet.life, v = petLife.publicView(eco(acc).pet);
      return v.dead || v.daycare ? null : { stage: v.stage, form: v.stage === 'adult' ? L.form || 'cheery' : '', sick: v.sick };
    },
  });
  setInterval(petMinute, 60000).unref();
  // Forget sessions that have been disconnected for an hour.
  setInterval(() => { for (const [t, s] of sessions) if (!s.res && now() - s.made > 3600000) sessions.delete(t); }, 600000).unref();
  const hosts = ['127.0.0.1', ...tailscaleIPs()];
  const servers = [];
  return Promise.all(hosts.map(host => new Promise(resolve => {
    const srv = http.createServer(handler);
    srv.once('error', err => resolve({ host, error: err.code || String(err) }));
    srv.listen(PORT, host, () => { servers.push(srv); log(`AeroChat listening on http://${host}:${PORT}`); resolve({ host }); });
  }))).then(results => ({
    port: PORT,
    bound: results.filter(r => !r.error).map(r => r.host),
    failed: results.filter(r => r.error),
    online: () => online().length,
    stop: () => { flush(true); civ.flush(true); servers.forEach(srv => srv.close()); },
  }));
}

module.exports = { start, tailscaleIPs, PORT, _accounts: accounts, _invites: invites, _sessions: sessions, _dms: dms, _dmFiles: dmFiles, _petMinute: petMinute, _rooms: rooms, _roomPet: () => roomPetGet() }; // _accounts, _sessions: for tests

if (require.main === module) {
  start().then(r => {
    r.failed.forEach(f => console.log(`Could not listen on ${f.host}: ${f.error}`));
    if (!r.bound.some(h => h !== '127.0.0.1')) console.log('(Tailscale not connected: only this PC can join right now)');
  });
  const bye = () => { flush(true); civ.flush(true); process.exit(0); };
  process.on('SIGINT', bye);
  process.on('SIGTERM', bye);
}
