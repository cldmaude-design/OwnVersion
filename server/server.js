// Shared Wrecks relay for Out There: Omega Edition.
// No dependencies: `node server.js`. Env: PORT (default 8787), WRECKS_FILE,
// KEY (optional: when set, every request must start with /KEY, e.g. https://host/KEY/wrecks.txt;
// players then use https://host/KEY as their server address).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 8787;
const FILE = process.env.WRECKS_FILE || path.join(__dirname, 'wrecks.json');
// One wreck per player: a new upload replaces that player's older one, so everyone sees each other pilot's last run.
// (Players are told apart by playerId, which each install makes once.) MAX_WRECKS caps how many players are kept.
const MAX_WRECKS = Math.max(1, Number(process.env.WRECKS_KEEP) || 50);
const who = (x) => x.playerId || x.player;
const MAX_XML = 64 * 1024;        // one wreck's XML
const ID_RE = /^[0-9a-fA-F-]{36}$/;

let wrecks = [];
try { wrecks = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { /* first run */ }
{
  const n = wrecks.length;
  wrecks = wrecks.filter((x, i) => !wrecks.slice(i + 1).some((y) => who(y) === who(x))); // newest per player
  if (wrecks.length > MAX_WRECKS) wrecks.splice(0, wrecks.length - MAX_WRECKS);
  if (wrecks.length !== n) save();
}

function save() {
  fs.writeFileSync(FILE + '.tmp', JSON.stringify(wrecks));
  fs.renameSync(FILE + '.tmp', FILE);
}

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

const KEY = process.env.KEY || '';

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (KEY) {
    if (!url.pathname.startsWith('/' + KEY + '/')) return send(res, 404, { error: 'not found' });
    url.pathname = url.pathname.slice(KEY.length + 1);
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    return send(res, 200, { ok: true, count: wrecks.length });
  }

  if (req.method === 'GET' && url.pathname === '/wrecks') {
    return send(res, 200, { wrecks });
  }

  // Line format for the game client: id \t playerId \t b64(player) \t starIndex \t time \t b64(xml)
  if (req.method === 'GET' && url.pathname === '/wrecks.txt') {
    const b64 = (s) => Buffer.from(String(s), 'utf8').toString('base64');
    const body = wrecks
      .map((w) => [w.id, w.playerId, b64(w.player), w.starIndex, w.time, b64(w.xml)].join('\t'))
      .join('\n');
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end(body);
  }

  if (req.method === 'POST' && url.pathname === '/wrecks') {
    let body = '';
    let tooBig = false;
    req.on('data', (chunk) => {
      if (tooBig) return;
      body += chunk;
      if (body.length > MAX_XML * 2) { tooBig = true; send(res, 413, { error: 'too large' }); }
    });
    req.on('end', () => {
      if (tooBig) return;
      let w;
      try { w = JSON.parse(body); } catch (e) { return send(res, 400, { error: 'bad json' }); }
      if (!w || !Number.isInteger(w.starIndex) || w.starIndex < 1 || w.starIndex > 100000)
        return send(res, 400, { error: 'bad starIndex' });
      if (typeof w.xml !== 'string' || w.xml.length === 0 || w.xml.length > MAX_XML)
        return send(res, 400, { error: 'bad xml' });

      const id = typeof w.id === 'string' && ID_RE.test(w.id) ? w.id.toLowerCase() : crypto.randomUUID();
      if (wrecks.some((x) => x.id === id)) return send(res, 200, { id, duplicate: true });

      const rec = {
        id,
        playerId: String(w.playerId || '').slice(0, 64),
        player: String(w.player || 'Unknown pilot').slice(0, 32),
        starIndex: w.starIndex,
        xml: w.xml,
        time: Date.now(),
      };
      wrecks = wrecks.filter((x) => who(x) !== who(rec));
      wrecks.push(rec);
      if (wrecks.length > MAX_WRECKS) wrecks.splice(0, wrecks.length - MAX_WRECKS);
      save();
      console.log(`wreck ${id} from ${rec.player} at star ${rec.starIndex}`);
      send(res, 201, { id });
    });
    return;
  }

  send(res, 404, { error: 'not found' });
});

// Listen only on this PC and on Tailscale (100.64.0.0/10), never on Wi-Fi/LAN.
// Override with HOSTS=0.0.0.0 (or a comma list) if you really want that.
function tailscaleIPs() {
  const ips = [];
  for (const list of Object.values(require('os').networkInterfaces())) {
    for (const a of list || []) {
      if (a.family !== 'IPv4' && a.family !== 4) continue;
      const [o1, o2] = a.address.split('.').map(Number);
      if (o1 === 100 && o2 >= 64 && o2 <= 127) ips.push(a.address);
    }
  }
  return ips;
}
const hosts = process.env.HOSTS ? process.env.HOSTS.split(',') : ['127.0.0.1', ...tailscaleIPs()];
console.log(`Shared Wrecks server, ${wrecks.length} wrecks loaded from ${FILE}`);
if (hosts.length === 1) console.log('Tailscale not connected: only this PC can reach the server. Restart after connecting.');
for (const h of hosts) {
  const s = h === hosts[0] ? server : http.createServer(server.listeners('request')[0]);
  s.listen(PORT, h, () => console.log(`  listening on http://${h}:${PORT}`));
}
