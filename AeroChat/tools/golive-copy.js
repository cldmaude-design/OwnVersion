// Copies Hybrid (stages 1 to 8) from git into the working copy on the PC, without touching the repo folder's own checkout.
//   node golive-copy.js <repo folder> <working copy>          -> check only, changes nothing
//   node golive-copy.js <repo folder> <working copy> --copy   -> the same check, then copy
// It stops if the working copy differs from origin/aerochat: that is work that is not on GitHub yet. Line endings don't count.
// Run `git fetch origin` in the repo folder first. Files it replaces are kept in <working copy>/data-backup-before-hybrid/.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [repo, work] = process.argv.slice(2).filter(a => !a.startsWith('--')), COPY = process.argv.includes('--copy');
const LIVE = 'origin/aerochat', NEXT = 'origin/claude/aero-balance-fixes', DIR = 'AeroChat/';
if (!repo || !work || !fs.existsSync(path.join(work, 'civ.js'))) { console.log('Usage: node golive-copy.js <repo folder> <working copy> [--copy]'); process.exit(2); }
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 << 28 });
const list = (cmd, ...a) => git(cmd, '-z', ...a).toString('utf8').split('\0').filter(Boolean);
const bare = b => Buffer.from(b.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
const at = f => path.join(work, f.slice(DIR.length));
try { git('merge-base', '--is-ancestor', LIVE, NEXT); } catch { console.log(`STOP: ${LIVE} has commits that ${NEXT} doesn't. Merge them first.`); process.exit(1); }

const changed = list('diff', '--name-only', '--no-renames', LIVE, NEXT, '--', DIR), inNext = new Set(list('ls-tree', '-r', '--name-only', NEXT, '--', DIR)), inLive = list('ls-tree', '-r', '--name-only', LIVE, '--', DIR);
const same = (f, ref) => { const p = at(f); return fs.existsSync(p) && bare(fs.readFileSync(p)).equals(bare(git('show', `${ref}:${f}`))); };
const newer = [];
for (const f of inLive) if (!same(f, LIVE) && !(changed.includes(f) && inNext.has(f) && same(f, NEXT))) newer.push(f); // already copied is fine
for (const f of changed) if (!inLive.includes(f) && fs.existsSync(at(f)) && !same(f, NEXT)) newer.push(f);
if (newer.length) { console.log(`STOP: the working copy differs from ${LIVE} in ${newer.length} file(s). Nothing was copied. Ask the owner.\n  ` + newer.join('\n  ')); process.exit(1); }
const gone = changed.filter(f => !inNext.has(f)), todo = changed.filter(f => inNext.has(f) && !same(f, NEXT));
console.log(`The working copy has nothing newer than ${LIVE}. ${todo.length} file(s) to copy from ${NEXT} (${git('rev-parse', '--short', NEXT).toString().trim()}).`);
if (gone.length) console.log('Deleted in Hybrid, left alone here: ' + gone.join(', '));
if (!COPY) { console.log(todo.map(f => '  ' + f).join('\n') + '\nNothing copied. Add --copy to do it.'); process.exit(0); }
for (const f of todo) {
  const p = at(f), keep = path.join(work, 'data-backup-before-hybrid', f.slice(DIR.length));
  if (fs.existsSync(p) && !fs.existsSync(keep)) { fs.mkdirSync(path.dirname(keep), { recursive: true }); fs.copyFileSync(p, keep); }
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, git('show', `${NEXT}:${f}`));
}
const bad = changed.filter(f => inNext.has(f) && !same(f, NEXT));
console.log(bad.length ? 'FAILED: ' + bad.join(', ') : `Copied ${todo.length} file(s). The old ones are in data-backup-before-hybrid.`); process.exit(bad.length ? 1 : 0);
