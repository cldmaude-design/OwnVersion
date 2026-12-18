// One click: builds an AeroChat installer with the Hybrid stages from a git branch, in a folder of its own, and stops there.
// It NEVER installs, never stops or starts AeroChat, never touches %APPDATA%\AeroChat, and never changes the working copy or the repo's checkout.
// Nothing goes live until the owner says so and Claude Code follows HYBRID-INSTALLER.md, part 4.
//   node hybrid-build.js                      -> fetch, checks, copy of the branch, all tests, installer (the usual click)
//   node hybrid-build.js --check              -> fetch and the checks only, builds nothing
//   --branch claude/aero-month1   which branch to build (default)   --ref <commit or local branch>   build that instead (e.g. a local merge)       --tests all|quick|none   which tests (default all; none = no installer)
//   --repo <folder>   the git clone (default: the clone this file is in, else C:\Users\Fekre\Downloads\OutThereSharedWrecks)
//   --work <folder>   the working copy (default C:\Users\Fekre\aero-chat): only read, for its build tools and to check it has nothing that isn't on GitHub
//   --out <folder>    where builds go (default C:\Users\Fekre\aero-hybrid-builds)     --live <ref>   the live branch (default origin/aerochat)
// STOP lines mean nothing was built. Show them to the owner; don't force it.
const { execFileSync, spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const WIN = process.platform === 'win32', argv = process.argv.slice(2), flag = n => argv.includes('--' + n);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const PC = 'C:/Users/Fekre/aero-chat', DIR = 'AeroChat/';
const here = path.join(__dirname, '..', '..'), REPO = path.resolve(opt('repo', fs.existsSync(path.join(here, '.git')) ? here : 'C:\\Users\\Fekre\\Downloads\\OutThereSharedWrecks'));
const WORK = path.resolve(opt('work', 'C:\\Users\\Fekre\\aero-chat')), OUT = path.resolve(opt('out', WIN ? 'C:\\Users\\Fekre\\aero-hybrid-builds' : path.join(os.tmpdir(), 'aero-hybrid-builds')));
const BRANCH = opt('branch', 'claude/aero-month1'), REF = opt('ref', 'origin/' + BRANCH), LIVE = opt('live', 'origin/aerochat'), TESTS = opt('tests', WIN ? 'all' : 'quick');
const stop = msg => { console.log('\nSTOP: ' + msg + '\nNothing was built.'); process.exit(1); };
const git = (...a) => execFileSync('git', ['-C', REPO, ...a], { maxBuffer: 1 << 28 });
const list = (cmd, ...a) => git(cmd, '-z', ...a).toString('utf8').split('\0').filter(Boolean);
const bare = b => Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1'); // line endings don't count
if (!['all', 'quick', 'none'].includes(TESTS)) stop('--tests takes all, quick or none.');
if (!WIN && TESTS === 'all') stop('the screen tests only run on the PC. Use --tests quick here.');

// 1. fetch, and what will be built
console.log(`Repo ${REPO}\nFetching...`);
try { git('fetch', 'origin'); } catch (e) { stop('git fetch failed: ' + String(e.message).split('\n')[0]); }
let sha; try { sha = git('rev-parse', REF + '^{commit}').toString().trim(); } catch { stop(`there is no ${REF}.`); }
const show = f => git('show', `${sha}:${f}`), civ = show(DIR + 'civ.js').toString('utf8');
const stage = +((/lightStage:\s*Number\(process\.env\.AEROCHAT_LIGHT_STAGE\)\s*\|\|\s*(\d+)/.exec(civ) || [])[1] || 0);
const off = ((/stagesOff:\s*\[([\d,\s]*)\]/.exec(civ) || [])[1] || '').split(',').map(Number).filter(Boolean);
console.log(`${opt('ref') ? 'Ref ' + REF : 'Branch ' + BRANCH} at ${sha.slice(0, 7)}: "${git('log', '-1', '--format=%s', sha).toString().trim()}"`);

// 2. checks: each one stops the build
if (!stage) stop('could not read CFG.lightStage in civ.js.');
if ((civ.match(/galaxy2\(\)/g) || []).length !== 2 || !/case 'galaxy2': \{[^\n]*\n\s*if \(!isAdmin\(key\)\)/.test(civ)) stop('Galaxy 2.0 (the full reset) must only run from the admin\'s request (case \'galaxy2\' in civ.js, checked with isAdmin), never by itself.');
let behind = []; try { behind = git('log', '--format=%h %ad %s', '--date=short', `${sha}..${LIVE}`).toString().trim().split('\n').filter(Boolean); } catch { stop(`there is no ${LIVE}.`); }
if (behind.length) stop(`the live branch ${LIVE} has ${behind.length} commit(s) that ${sha.slice(0, 7)} doesn't. An installer without them would take those features away.\n  ${behind.join('\n  ')}\nMerge them in first: INSTALLER-BUILD.md, step 2.`);
if (fs.existsSync(path.join(WORK, 'civ.js'))) { // work on the PC that never reached GitHub would be missing from the installer
  const newer = list('ls-tree', '-r', '--name-only', LIVE, '--', DIR).filter(f => { const p = path.join(WORK, f.slice(DIR.length)); return !fs.existsSync(p) || !bare(fs.readFileSync(p)).equals(bare(git('show', `${LIVE}:${f}`))); });
  if (newer.length) stop(`the working copy ${WORK} differs from ${LIVE} in ${newer.length} file(s): work that may not be on GitHub. Ask the owner.\n  ${newer.slice(0, 40).join('\n  ')}${newer.length > 40 ? '\n  ...' : ''}`);
  console.log(`Working copy: nothing newer than ${LIVE}.`);
} else console.log(`No working copy at ${WORK}: skipped that check.`);
const mods = path.join(WORK, 'desktop', 'node_modules'), lock = path.join(WORK, 'desktop', 'package-lock.json');
const needMods = TESTS !== 'none';
if (needMods && !fs.existsSync(path.join(mods, 'electron-builder')) && WIN) stop(`no build tools in ${mods}. Run npm install in the working copy's desktop folder first (owner's yes).`);
if (needMods && fs.existsSync(lock) && !bare(fs.readFileSync(lock)).equals(bare(show(DIR + 'desktop/package-lock.json')))) stop(`the branch wants other build tools than the working copy has (desktop/package-lock.json differs). Ask the owner.`);
console.log(`Stage ${stage}: stages 1 to ${stage} on${off.length ? `, except ${off.join(' and ')} (never on)` : ''}. Galaxy 2.0: admin button only.`);
if (flag('check')) { console.log('\nAll checks passed. --check builds nothing.'); process.exit(0); }

// 3. a copy of the branch in a folder of its own
const stamp = new Date().toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-'), BUILD = path.join(OUT, `${stamp}-${sha.slice(0, 7)}`), APP = path.join(BUILD, 'AeroChat');
if (fs.existsSync(BUILD)) stop(`${BUILD} already exists.`);
fs.mkdirSync(BUILD, { recursive: true });
const tar = path.join(BUILD, 'src.tar');
git('archive', '--format=tar', '-o', tar, sha, DIR);
execFileSync('tar', ['-xf', tar, '-C', BUILD]); fs.unlinkSync(tar);
const info = [`AeroChat Hybrid build: NOT LIVE. Don't run the installer until the owner says go (HYBRID-INSTALLER.md, part 4).`, `${opt('ref') ? 'Ref ' + REF : 'Branch ' + BRANCH} at ${sha}`, `Stage ${stage}, never on: ${off.join(', ') || 'none'}; Galaxy 2.0: admin button only`, `Built ${new Date().toString()}`];
const note = () => fs.writeFileSync(path.join(BUILD, 'BUILD-INFO.txt'), info.join('\r\n') + '\r\n');
note(); console.log(`Copied the branch to ${BUILD}`);
if (needMods && fs.existsSync(mods)) fs.symlinkSync(mods, path.join(APP, 'desktop', 'node_modules'), WIN ? 'junction' : 'dir'); // read only: nothing is installed

// 4. tests, against this copy: the tests ask for C:/Users/Fekre/aero-chat, so a hook points that at the copy
if (TESTS !== 'none') {
  const hook = path.join(BUILD, 'map.js');
  fs.writeFileSync(hook, `const M = require('module'), old = M._resolveFilename;\nM._resolveFilename = function (r, ...a) { return old.call(this, typeof r === 'string' && r.startsWith(${JSON.stringify(PC)}) ? ${JSON.stringify(APP.replace(/\\/g, '/'))} + r.slice(${PC.length}) : r, ...a); };\n`);
  const env = { ...process.env, NODE_OPTIONS: `-r "${hook.replace(/\\/g, '/')}"` }; delete env.AEROCHAT_LIGHT_STAGE; delete env.AEROCHAT_GALAXY2;
  const where = spawnSync(process.execPath, ['-p', `require.resolve(${JSON.stringify(PC + '/civ.js')})`], { env, encoding: 'utf8' }).stdout.trim();
  if (path.resolve(where) !== path.join(APP, 'civ.js')) stop(`the tests would not test this copy (they found ${where}).`);
  console.log(`\nTests (${TESTS}) on the copy. All of them take 6 to 9 minutes...`);
  const t = spawnSync(process.execPath, ['tests/run.js', TESTS], { cwd: APP, env, stdio: 'inherit' });
  if (t.status !== 0) { info.push('TESTS FAILED: no installer'); note(); stop(`tests failed. Logs: ${path.join(APP, 'tests', '.runlogs')}`); }
  info.push(`Tests passed: ${TESTS}`); note();
}

// 5. the installer. Only on the PC, and only after the full test run
if (!WIN || TESTS !== 'all') { console.log(`\nDone without an installer (${!WIN ? 'not on the PC' : `tests: ${TESTS}`}). The copy is in ${BUILD}`); process.exit(0); }
console.log('\nBuilding the installer (about 2 minutes)...');
const b = spawnSync(process.execPath, [path.join(APP, 'desktop', 'node_modules', 'electron-builder', 'cli.js'), '--win', 'nsis'], { cwd: path.join(APP, 'desktop'), stdio: 'inherit', env: { ...process.env, NODE_OPTIONS: '' } });
const made = path.join(APP, 'desktop', 'dist', 'AeroChat-Setup.exe');
if (b.status !== 0 || !fs.existsSync(made)) stop('electron-builder failed.');
const exe = path.join(BUILD, `AeroChat-Hybrid-${sha.slice(0, 7)}-NOT-LIVE.exe`);
fs.copyFileSync(made, exe);
info.push(`Installer: ${path.basename(exe)}, sha256 ${require('crypto').createHash('sha256').update(fs.readFileSync(exe)).digest('hex')}`); note();
console.log(`\nReady, NOT live: ${exe}\nNothing was installed. Going live is HYBRID-INSTALLER.md, part 4, one step at a time with the owner's yes.`);
