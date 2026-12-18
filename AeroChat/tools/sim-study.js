// Which choices are real ones? Reads a --json file of a STUDY=1 run of hybrid-sim.js (every player has one random option of each choice) and
// compares the options. A difference smaller than twice the ± is chance.
//   STUDY=1 node tools/hybrid-sim.js --runs 300 --days 28 --players casual:3 --json out.json && node tools/sim-study.js out.json
//   node tools/sim-study.js --use out.json         how much of each resource gets used, and the main numbers of a style
'use strict';
const fs = require('fs'), a = process.argv.slice(2), use = a.includes('--use'), files = a.filter(x => !x.startsWith('--'));
const mean = L => L.reduce((x, y) => x + y, 0) / (L.length || 1), se = L => { const m = mean(L); return Math.sqrt(mean(L.map(v => (v - m) ** 2)) / Math.max(1, L.length - 1)); };
const WORTH = { food: 1, energy: 1, metal: 1.2, minerals: 1, science: 3, crystal: 8, titanium: 8, quantum: 30, alientech: 40 }, DAY = 864e5;
const table = rows => { const w = rows[0].map((_, i) => Math.max(...rows.map(r => String(r[i]).length))); for (const r of rows) console.log('  ' + r.map((c, i) => i ? String(c).padStart(w[i]) : String(c).padEnd(w[i])).join('  ')); };
function players(file) {
  const P = [];
  for (const g of JSON.parse(fs.readFileSync(file, 'utf8'))) g.names.forEach((name, i) => {
    const e = g.daily[g.daily.length - 1][i]; if (!e) return; const paid = g.paid[i], R = g.S.raids.filter(r => r.name === name), t0 = new Date(2026, 11, 21, 8).getTime(), late = R.filter(r => r.t >= t0 + 14 * DAY), E = g.S.elites.filter(x => x.name === name), L = g.life[i];
    let goods = 0; for (const k in WORTH) goods += WORTH[k] * ((paid[k] || 0) + (e.res[k] || 0));
    P.push({ pick: g.picks[i], tech: g.techs[i] || [], deep: g.deep[i], levels: e.dev, colonies: e.colonies, pop: e.pop, goods: goods / 1000, money: ((paid.money || 0) + (e.res.money || 0) - (L.got || 0)) / 1000, raids: late.length, held: late.filter(r => r.won).length, lost: R.reduce((s, r) => s + (r.won ? 0 : r.levels), 0), wiped: R.filter(r => r.wiped).length, elite: E.filter(x => x.won).length, eliteTried: E.length, bubbles: e.bubbles, paid, res: e.res, deepN: Object.values(g.deep[i]).reduce((x, y) => x + y, 0) });
  });
  return P;
}
const cols = [['levels', 0], ['goods', 0], ['money', 0], ['lost', 1], ['wiped', 2], ['elite', 1], ['bubbles', 0]], won = L => 100 * L.reduce((s, p) => s + p.held, 0) / Math.max(1, L.reduce((s, p) => s + p.raids, 0));
const wonSe = L => { const w = won(L) / 100, n = L.reduce((s, p) => s + p.raids, 0); return 100 * Math.sqrt(w * (1 - w) / Math.max(1, n)); };
if (use) for (const f of files) {
  const P = players(f), part = k => { const u = P.reduce((s, p) => s + (p.paid[k] || 0), 0), left = P.reduce((s, p) => s + (p.res[k] || 0), 0); return Math.round(100 * u / Math.max(1, u + left)) + '%'; }, med = L => [...L].sort((x, y) => x - y)[L.length >> 1];
  console.log(`\n${f}: ${P.length} players`); table([['', ...cols.map(c => c[0]), 'raids won wk 3-4', 'colonies', 'deep'], ['mean', ...cols.map(([c, d]) => mean(P.map(p => p[c])).toFixed(d) + '±' + se(P.map(p => p[c])).toFixed(Math.max(d, 1))), won(P).toFixed(1) + '%±' + wonSe(P).toFixed(1), mean(P.map(p => p.colonies)).toFixed(1), mean(P.map(p => p.deepN)).toFixed(1)]]);
  const K = [...Object.keys(WORTH), 'money']; table([['resource', ...K], ['used', ...K.map(part)], ['left (median)', ...K.map(k => Math.round(med(P.map(p => p.res[k] || 0))))], ['left (top 10%)', ...K.map(k => Math.round([...P.map(p => p.res[k] || 0)].sort((x, y) => y - x)[Math.floor(P.length / 10)]))]]);
} else {
  const P = files.flatMap(players), F = [...new Set(P.flatMap(p => Object.keys(p.pick)))];
  for (const f of F) {
    let Q = P.filter(p => p.pick[f]); if (/^f\d$/.test(f)) Q = Q.filter(p => p.pick[f] === 'neither' ? p.tech.length > 24 : p.tech.includes(p.pick[f])); // only those who got that far
    console.log('\n' + f); const rows = [['option', 'players', ...cols.map(c => c[0]), 'raids won wk 3-4']];
    for (const o of [...new Set(Q.map(p => p.pick[f]))].sort()) { const L = Q.filter(p => p.pick[f] === o); rows.push([o, L.length, ...cols.map(([c, d]) => mean(L.map(p => p[c])).toFixed(d) + '±' + se(L.map(p => p[c])).toFixed(Math.max(d, 1))), won(L).toFixed(1) + '%±' + wonSe(L).toFixed(1)]); }
    table(rows);
  }
}
