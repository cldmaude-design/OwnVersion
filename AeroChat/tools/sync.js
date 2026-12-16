// Shows (and copies) what differs between the working copy, the git repo folder and the installed app.
//   node tools/sync.js          -> list differences only
//   node tools/sync.js repo     -> copy changed files into the repo folder (then commit there)
//   node tools/sync.js hot      -> copy changed page files into the installed app (live, no restart); warns if server files differ
// The working copy (this folder) is the source of truth.
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..');
const REPO = 'C:/Users/Fekre/Downloads/TestBuild-legacy/AeroChat'; // LEGACY TEST COPY: worktree on branch aerochat-legacy
const LIVE = path.join(process.env.LOCALAPPDATA || '', 'Programs', 'aerochat', 'resources', 'server');
const SERVER_FILES = ['server.js', 'civ.js', 'pet.js']; // changing these needs a restart (reinstall)
const SKIP = /^(node_modules|dist|data-backup|uidata-|testdata-|\.runlogs|.*\.png$|.*\.json$|.*\.exe$)/;

function walk(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (SKIP.test(e.name) || e.name.startsWith('.')) continue;
    if (e.isDirectory()) { if (['public', 'tests', 'tools', 'desktop'].includes(r.split('/')[0]) && !/desktop\/(node_modules|dist)/.test(r)) out.push(...walk(dir, r)); }
    else out.push(r);
  }
  return out;
}
const same = (a, b) => fs.existsSync(b) && fs.readFileSync(a).equals(fs.readFileSync(b));
const files = walk(SRC).filter(f => /\.(js|html|css|md|nsh|ps1)$/.test(f) || f === 'desktop/package.json');
const mode = process.argv[2];
if (mode === 'hot') { console.log('REFUSED: this is the Legacy test copy (aero-legacy). It must never touch the installed live app.'); process.exit(1); }

const repoDiff = files.filter(f => fs.existsSync(path.join(SRC, f)) && !same(path.join(SRC, f), path.join(REPO, f)));
console.log(`repo folder: ${repoDiff.length ? repoDiff.length + ' changed: ' + repoDiff.join(', ') : 'in sync'}`);
const liveFiles = files.filter(f => f.startsWith('public/') || SERVER_FILES.includes(f));
const liveDiff = liveFiles.filter(f => !same(path.join(SRC, f), path.join(LIVE, f)));
const serverDiff = liveDiff.filter(f => SERVER_FILES.includes(f));
console.log(`installed app: ${liveDiff.length ? liveDiff.length + ' changed: ' + liveDiff.join(', ') : 'in sync'}`);
if (serverDiff.length) console.log(`  ⚠ server files differ (${serverDiff.join(', ')}): needs a rebuild + reinstall (restart). Ask Joey to quit from the tray first.`);

if (mode === 'repo') {
  for (const f of repoDiff) { fs.mkdirSync(path.dirname(path.join(REPO, f)), { recursive: true }); fs.copyFileSync(path.join(SRC, f), path.join(REPO, f)); }
  console.log(`copied ${repoDiff.length} file(s) into the repo folder`);
}
if (mode === 'hot') {
  const page = liveDiff.filter(f => f.startsWith('public/'));
  for (const f of page) { fs.mkdirSync(path.dirname(path.join(LIVE, f)), { recursive: true }); fs.copyFileSync(path.join(SRC, f), path.join(LIVE, f)); }
  console.log(`hot-copied ${page.length} page file(s) into the installed app (live now, no restart)`);
}
