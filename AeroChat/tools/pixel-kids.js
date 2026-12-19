// Stage 27: kids and babies for citizen lives, in the same style as the colonists in pixel-civ.js.
// Kids (10x14): a big round helmet on a short body, a bobble antenna and a star on the chest. Same suit colours and walk frames.
// Babies (12x12): wrapped in a blanket of the family suit colour, inside a little floating bubble pod.
// Run: node tools/pixel-kids.js  -> writes public/art/px-kid-N(-a|-b).png and px-baby-N.png
'use strict';
const { C, M, shade, hex, PAL, NAVY } = require('./pixel-art.js');
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
const dark = (c, t) => mix(c, '#0a1430', t), light = (c, t) => mix(c, '#ffffff', t);
const pal = c => ({ o: dark(c, .6), b: c, hi: light(c, .55), sh: dark(c, .22) });
const mask = (w, h, fn) => { const m = new M(w, h); fn(m); return m; };
const SUITS = ['#4fc3f7', '#ff8fc8', '#ffd34d', '#6fd24a', '#b39bff', '#ff9a3c'];
function kid(i) {
  const draw = lift => {
    const cv = new C(11, 14), P = pal(SUITS[i]), u = lift ? 1 : 0;
    const leg = (m, x, up) => m.rect(x, 12 - u, 2, up ? 1 : 2 + u), arm = (m, x, fwd) => m.rect(x, 8 - u - fwd, 1, 3);
    shade(cv, mask(11, 14, m => { m.rect(2, 8 - u, 7, 4); m.rect(3, 7 - u, 5, 1); leg(m, 3, lift === 1); leg(m, 6, lift === 2); arm(m, 1, lift === 2 ? 1 : 0); arm(m, 9, lift === 1 ? 1 : 0); }), P);
    cv.set(5, 9 - u, '#ffe066'); cv.set(4, 10 - u, '#ffe066'); cv.set(6, 10 - u, '#ffe066'); cv.set(5, 10 - u, '#ffffff'); // a star badge
    shade(cv, mask(11, 14, m => m.disc(5.2, 4.6 - u, 4)), PAL.white);
    cv.rect(3, 3 - u, 5, 4, '#2a4a8a'); cv.rect(4, 4 - u, 3, 2, '#f2c9a0'); cv.set(4, 4 - u, NAVY); cv.set(6, 4 - u, NAVY); cv.set(3, 3 - u, '#8fd6ff');
    cv.set(8, 1 - u, '#ffffff'); cv.set(9, 0, '#ffe066'); cv.set(9, 1 - u, '#ffe066'); cv.set(10, 1 - u, '#ffe066'); // bobble antenna
    return cv;
  };
  draw(0).save('px-kid-' + i); draw(1).save('px-kid-' + i + '-a'); draw(2).save('px-kid-' + i + '-b');
}
function baby(i) {
  const cv = new C(14, 14), P = pal(SUITS[i]);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 6.5, y - 6.5); if (d <= 6.6) cv.set(x, y, d > 5.8 ? '#2f7f9e' : '#d6f7ff', d > 5.8 ? 255 : 150); }
  shade(cv, mask(14, 14, m => { m.disc(6.5, 9, 3.4); m.rect(3, 9, 8, 2); }), P); // blanket
  for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) { const d = Math.hypot(x - 6.5, y - 5.6); if (d <= 2.9) cv.set(x, y, d > 2.3 ? '#e0a983' : '#f7d6b4'); } // face
  cv.set(5, 5, NAVY); cv.set(8, 5, NAVY); cv.set(6, 7, '#e08a8a'); cv.set(7, 7, '#e08a8a');
  cv.set(6, 2, '#a0662e'); cv.set(7, 3, '#a0662e'); // a curl of hair
  cv.set(3, 3, '#ffffff'); cv.set(2, 4, '#ffffff'); cv.set(4, 2, '#ffffff'); // glass shine
  cv.save('px-baby-' + i);
}
for (let i = 0; i < 6; i++) { kid(i); baby(i); }
