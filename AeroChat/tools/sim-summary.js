// Sums up hybrid-sim --json files, one line each: raids won days 1-14 / 15-28, elite won (all, careless), buildings, people, ships, metal and Money on the last day, week-2 and week-4 heroic goals.
// node tools/sim-summary.js label=out.json [label2=out2.json ...]   (used for the strategy research, see STRATEGY-DEPTH-RESEARCH.md on claude/aero-month1)
const T0 = new Date(2026, 11, 21, 8, 0, 0).getTime(), D = 864e5;
const pct = (a, b) => b ? (100 * a / b).toFixed(1) : '-';
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
console.log(['label', 'raids d1-14', 'd15-28', 'elite won', 'elite careless', 'dev d28', 'people', 'ships', 'metal', 'money', 'h2 heroic', 'h4 heroic'].join(' | '));
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  const R = require(require('path').resolve(file));
  const raids = R.flatMap(r => r.S.raids), el = R.flatMap(r => r.S.elites || []);
  const early = raids.filter(v => v.t < T0 + 14 * D), late = raids.filter(v => v.t >= T0 + 14 * D);
  const last = R.flatMap(r => (r.daily[r.daily.length - 1] || []).filter(Boolean));
  const w = x => pct(x.filter(v => v.won).length, x.length);
  console.log([label, w(early), w(late), w(el), w(el.filter(v => v.how === 'careless')),
    Math.round(mean(last.map(v => v.dev))), Math.round(mean(last.map(v => v.pop))), mean(last.map(v => v.ships)).toFixed(1),
    Math.round(mean(last.map(v => v.metal)) / 1000) + 'k', Math.round(mean(last.map(v => v.money)) / 1000) + 'k',
    pct(last.filter(v => (v.goals2 || []).includes('heroic')).length, last.length),
    pct(last.filter(v => (v.goals4 || []).includes('heroic')).length, last.length)].join(' | '));
}
