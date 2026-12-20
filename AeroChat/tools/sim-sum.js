// Day-28 averages per player from hybrid-sim --json files: node tools/sim-sum.js a.json b.json (Money, Money a day, building levels, levels above 5, raids, share lost)
for (const f of process.argv.slice(2)) {
  const R = require(f), L = R.flatMap(r => r.daily[r.daily.length - 1].filter(Boolean)), m = g => L.reduce((a, v) => a + g(v), 0) / L.length;
  const raids = R.flatMap(r => r.S.raids), lost = raids.filter(x => !x.won && !x.part).length / raids.length;
  console.log(f.split('/').pop().padEnd(13), 'money', Math.round(m(v => v.money)), '| money/day', Math.round(m(v => (v.rates && v.rates.money || 0))), '| levels', m(v => v.lvAll ?? v.dev).toFixed(1), '| above5', m(v => v.lvTop || 0).toFixed(1), '| raids/player', (raids.length / L.length).toFixed(1), '| lost', (100 * lost).toFixed(1) + '%');
}
