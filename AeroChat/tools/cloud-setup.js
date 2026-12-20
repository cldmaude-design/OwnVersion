// Makes the test suite work in a Linux cloud session (claude.ai). The tests are written for the PC: they ask for C:/Users/Fekre/aero-chat and for
// electron.exe. This installs Electron outside the repo and puts a stand-in electron.exe in desktop/node_modules (not committed). Not for the PC.
//   node tools/cloud-setup.js       -> once per session, then run the tests with the line it prints
const fs = require('fs'), path = require('path'), os = require('os');
const { execSync } = require('child_process');
if (process.platform === 'win32') { console.log('Not needed on the PC.'); process.exit(0); }
const ROOT = path.join(__dirname, '..'), DIR = path.join(os.homedir(), '.aerochat-tests'), BIN = path.join(DIR, 'node_modules', 'electron', 'dist', 'electron');
fs.mkdirSync(DIR, { recursive: true });
const HOOK = path.join(DIR, 'map.js');
fs.writeFileSync(HOOK, `const M = require('module'), old = M._resolveFilename, PC = 'C:/Users/Fekre/aero-chat';
M._resolveFilename = function (r, ...a) { return old.call(this, r.startsWith(PC) ? ${JSON.stringify(ROOT)} + r.slice(PC.length) : r, ...a); };\n`);
if (!fs.existsSync(BIN)) {
  fs.writeFileSync(path.join(DIR, 'package.json'), '{"private":true}');
  execSync('npm i electron@45 && node node_modules/electron/install.js', { cwd: DIR, stdio: 'inherit' });
}
const exe = path.join(ROOT, 'desktop', 'node_modules', 'electron', 'dist', 'electron.exe');
fs.mkdirSync(path.dirname(exe), { recursive: true });
fs.writeFileSync(exe, `#!/bin/bash\nunset NODE_OPTIONS\nexec xvfb-run -a "${BIN}" --no-sandbox -r "${HOOK}" "$@"\n`, { mode: 0o755 });
console.log(`\nReady. Run the tests like this:\n  NODE_OPTIONS="-r ${HOOK}" node tests/run.js quick`);
