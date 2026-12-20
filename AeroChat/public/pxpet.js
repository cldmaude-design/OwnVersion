// Pixel pet (pixel stage 3): draws the virtual pet as chunky pixel art on a canvas, client-side.
// window.AeroPxPet.draw(pet, size, pal) -> <canvas>; pal = [light, mid, dark] from PET_COLORS in index.html.
// Same inputs as petSVG: species (bubblet/cloudlet/sproutling/starling), color, level 1-5, mood, hat; mood 'egg' = egg.
(function () {
  'use strict';
  const W = 40, NAVY = '#10304f';
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

  function Grid() {
    const px = new Array(W * W).fill(null);
    const g = {
      set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < W && c) px[y * W + x] = c; },
      rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.set(x + i, y + j, c); },
      line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) g.set(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c); },
      // fill a mask with outline, top-left light, bottom-right shade
      shade(on, P) {
        for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
          if (!on(x, y)) continue;
          const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
          g.set(x, y, edge ? P.o : (!on(x - 1, y - 1) || !on(x, y - 2)) ? P.hi : (!on(x + 1, y + 1) || !on(x, y + 2)) ? P.sh : P.b);
        }
      },
      px,
    };
    return g;
  }
  const discs = list => (x, y) => list.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * .5);

  const BODY = {
    bubblet: { top: 12, ey: 23, on: (x, y) => y <= 35 && ((x - 19.5) / 12.5) ** 2 + ((y - 24) / (y < 24 ? 12 : 11.5)) ** 2 <= 1 && (y > 14 || Math.abs(x - 19.5) < (y - 10) * 2.2) },
    cloudlet: { top: 12, ey: 24, on: discs([[12, 27, 7], [19.5, 20, 8.5], [27, 26, 7.5], [19.5, 28, 8]]) },
    sproutling: { top: 15, ey: 25, on: discs([[19.5, 25, 10.5]]) },
    starling: { top: 11, ey: 25, on: (x, y) => { const a = Math.atan2(y - 25, x - 19.5) + Math.PI / 2, r = Math.hypot(x - 19.5, y - 25); return r <= 8.5 + 5.5 * Math.max(0, Math.cos(5 * a)) ** .8 + 1; } },
  };

  function face(g, md, ey) {
    const L = 15, R = 23;
    if (md === 'sleep' || md === 'gone') { for (const x of [L, R]) { g.set(x - 1, ey, NAVY); g.set(x, ey + 1, NAVY); g.set(x + 1, ey + 1, NAVY); g.set(x + 2, ey, NAVY); } }
    else if (md === 'sick') { for (const x of [L, R]) { g.line(x - 1, ey - 1, x + 2, ey + 2, NAVY); g.line(x + 2, ey - 1, x - 1, ey + 2, NAVY); } }
    else {
      const h = md === 'sad' ? 2 : 3;
      for (const x of [L, R]) { g.rect(x, ey, 2, h, NAVY); g.set(x, ey, '#ffffff'); }
      if (md === 'sad') { g.line(L - 2, ey - 3, L + 1, ey - 2, NAVY); g.line(R + 3, ey - 3, R, ey - 2, NAVY); }
      if (md === 'naughty') { g.line(L - 1, ey - 2, L + 2, ey - 3, NAVY); g.line(R + 2, ey - 2, R - 1, ey - 3, NAVY); }
    }
    if (md !== 'sick') { g.rect(L - 3, ey + 3, 2, 1, '#ff8fb1'); g.rect(R + 3, ey + 3, 2, 1, '#ff8fb1'); }
    const m = ey + 5, c = 19;
    if (md === 'sad') { g.set(c - 1, m + 1, NAVY); g.set(c, m, NAVY); g.set(c + 1, m, NAVY); g.set(c + 2, m + 1, NAVY); }
    else if (md === 'ok' || md === 'sleep' || md === 'gone') g.rect(c, m, 2, 1, NAVY);
    else if (md === 'sick') { g.set(c - 1, m, NAVY); g.set(c, m + 1, NAVY); g.set(c + 1, m, NAVY); g.set(c + 2, m + 1, NAVY); }
    else if (md === 'naughty') { g.set(c - 1, m, NAVY); g.set(c, m + 1, NAVY); g.set(c + 1, m + 1, NAVY); g.set(c + 2, m, NAVY); g.set(c + 3, m - 1, NAVY); }
    else { g.set(c - 1, m, NAVY); g.set(c, m + 1, NAVY); g.set(c + 1, m + 1, NAVY); g.set(c + 2, m, NAVY); }
  }

  function hat(g, kind, t, ey) {
    if (kind === 'party') { for (let y = 0; y < 9; y++) g.rect(19.5 - (y >> 1) - .5, t - 9 + y, 1 + (y >> 1) * 2, 1, y % 3 === 2 ? '#ffe066' : '#ff8fb1'); g.rect(19, t - 11, 2, 2, '#ffe066'); }
    if (kind === 'acorn') { if (t === BODY.starling.top) t += 3; g.rect(19, t - 8, 2, 4, '#6e431c'); dome(g, t + 1, tone('#5a3414', '#a8703a', '#d9a066', '#8a5828'), 8, 11); for (const [x, y] of [[13, 1], [17, 2], [22, 2], [26, 1], [15, -2], [19, -1], [24, -2], [20, -4]]) { g.set(x, t + y, '#6e431c'); g.set(x + 1, t + y - 1, '#6e431c'); } }
    if (kind === 'starfish') { const x = t === BODY.starling.top ? 24 : 26, y = t === BODY.starling.top ? t + 5 : t + 2; ['...o...', '..oco..', 'oocccoo', 'ocwcwco', '.occco.', '.occco.', 'oco.oco', '.o...o.'].forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') g.set(x - 3 + i, y - 3 + j, k === 'o' ? '#b5501c' : k === 'w' ? '#ffe0c2' : '#ff9a5c'); })); }
    if (kind === 'bow') { g.rect(25, t - 1, 3, 4, '#ff6fa8'); g.rect(30, t - 1, 3, 4, '#ff6fa8'); g.rect(28, t, 2, 2, '#d83a7a'); g.set(25, t - 1, '#ffd0e4'); }
    if (kind === 'flowers') for (const [x, c] of [[12, '#ff8fb1'], [16, '#ffe066'], [20, '#ffffff'], [24, '#ffe066'], [28, '#ff8fb1']]) { g.rect(x, t - 1, 2, 2, c); g.set(x + 1, t + 1, '#4cbf3c'); }
    if (kind === 'crown') { g.rect(14, t - 4, 12, 4, '#ffcf3f'); for (const x of [14, 19, 25]) g.rect(x, t - 6, 1, 2, '#ffcf3f'); g.set(19, t - 3, '#ff4d6a'); g.set(16, t - 2, '#5fb0f0'); g.set(23, t - 2, '#5fb0f0'); g.line(14, t, 25, t, '#c98a10'); }
    if (kind === 'halo') for (let a = 0; a < 6.28; a += .15) g.set(19.5 + Math.cos(a) * 8, t - 5 + Math.sin(a) * 2, '#ffd75e');
    if (kind === 'shades') { g.rect(12, ey - 1, 7, 4, '#173a5e'); g.rect(21, ey - 1, 7, 4, '#173a5e'); g.rect(19, ey, 2, 1, '#173a5e'); g.rect(13, ey, 2, 1, '#8fb8e0'); g.rect(22, ey, 2, 1, '#8fb8e0'); }
    if (kind === 'headphones') { for (let a = Math.PI; a <= 2 * Math.PI; a += .08) g.set(19.5 + Math.cos(a) * 12, ey - 2 + Math.sin(a) * (ey - t + 6), '#4a5a6e'); g.rect(5, ey - 4, 4, 7, '#ff6f61'); g.rect(31, ey - 4, 4, 7, '#ff6f61'); g.set(5, ey - 4, '#ffb0a8'); g.set(31, ey - 4, '#ffb0a8'); }
  }

  // Adult forms (stage 22b): the same outfits as OUTFIT in index.html. BAG = right edge of the bag per species.
  const BAG = { bubblet: 37, cloudlet: 38, sproutling: 36, starling: 36 };
  const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const tone = (o, b, hi, sh) => ({ o, b, hi, sh });
  const RED = tone('#8c1f1a', '#e8443a', '#ff8a7d', '#b82e26'), GOLD = '#ffe14d', STEEL = tone('#3f4d63', '#c9d5e4', '#ffffff', '#93a5bd');
  const band = (g, on, ey, c, dark, rows = 3) => { for (let y = ey + 7; y < ey + 7 + rows; y++) for (let x = 0; x < W; x++) if (on(x, y)) g.set(x, y, !on(x - 1, y) || !on(x + 1, y) || y === ey + 6 + rows ? dark : c); };
  const star = (g, x, y, c = GOLD, o = '#b98310') => ['..o..', '.oco.', 'occco', '.ccc.', 'oo.oo'].forEach((r, j) => [...r].forEach((k, i) => { if (k !== '.') g.set(x - 2 + i, y - 2 + j, k === 'c' ? c : o); }));
  const dome = (g, t, P, h = 7, hw = 11) => g.shade((x, y) => y <= t + 2 && y >= t + 2 - h && ((x - 19.5) / hw) ** 2 + ((y - (t + 3)) / (h + 1)) ** 2 <= 1, P);
  const OUTFIT = {
    racer: {
      back(g, sp, t, ey) { const r = 33; g.rect(r, ey - 13, 1, 25, '#5b6678'); for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) g.set(r + 1 + i, ey - 13 + j, ((i >> 1) + (j >> 1)) % 2 ? '#ffffff' : '#1d2a44'); },
      front(g, sp, t, ey, on) { band(g, on, ey, '#ffffff', '#8a97ab', 2); g.rect(17, ey + 6, 6, 7, '#b98310'); g.rect(16, ey + 7, 8, 5, '#b98310'); g.rect(17, ey + 7, 6, 5, GOLD); g.rect(18, ey + 7, 4, 1, '#1d2a44'); g.rect(21, ey + 8, 1, 1, '#1d2a44'); g.rect(20, ey + 9, 1, 3, '#1d2a44'); },
      head(g, sp, t) { if (sp === 'starling') t += 3; dome(g, t + 1, RED, 10, 11); g.rect(18, t - 6, 4, 8, '#ffffff'); g.rect(8, t + 2, 24, 2, '#1d2a44'); g.rect(10, t + 2, 4, 1, '#6f8fd0'); },
    },
    stargazer: {
      back(g, sp, t, ey) { const r = BAG[sp]; g.line(r - 5, ey + 3, r - 9, ey + 12, '#6e431c'); g.line(r - 5, ey + 3, r - 1, ey + 12, '#6e431c'); g.shade((x, y) => { const u = (x - (r - 5)) * .75 - (y - ey) * .66, v = (x - (r - 5)) * .66 + (y - ey) * .75; return x <= 39 && u >= -7 && u <= 9 && Math.abs(v) <= (u > 3 ? 3.4 : 2.4); }, tone('#5a3414', '#d9a03e', '#ffe08a', '#a8703a')); },
      front(g, sp, t, ey, on) { band(g, on, ey, '#6d58dc', '#2f2280', 3); g.rect(17, ey + 7, 6, 5, '#2f2280'); g.rect(18, ey + 7, 3, 1, '#ffe89a'); g.rect(18, ey + 8, 2, 3, '#ffe89a'); g.rect(18, ey + 11, 3, 1, '#ffe89a'); g.set(21, ey + 8, '#ffffff'); },
      head(g, sp, t) { if (sp === 'starling') t += 4; g.shade((x, y) => { const k = t - y; return k >= 0 && k <= 11 && x >= 13 + k * .6 + (k > 8 ? 1 : 0) && x <= 26 - k * .42 + (k > 8 ? 3 : 0); }, tone('#241a66', '#4a38b0', '#7f6cf0', '#382a90')); star(g, 18, t - 2); g.set(22, t - 5, '#ffffff'); g.set(21, t - 8, '#ffffff'); g.rect(9, t, 22, 2, '#6d58dc'); g.rect(10, t + 2, 20, 1, '#241a66'); g.rect(8, t + 1, 1, 1, '#241a66'); g.rect(31, t + 1, 1, 1, '#241a66'); },
    },
    gamer: {
      front(g, sp, t, ey, on) { const y = ey + 8; band(g, on, ey, '#39434f', '#171d26', 2); g.shade((x, j) => (x >= 13 && x <= 26 && j >= y && j <= y + 4) || (((x >= 12 && x <= 16) || (x >= 23 && x <= 27)) && j >= y + 1 && j <= y + 6), tone('#4a5870', '#f2f5fa', '#ffffff', '#c9d5e4')); g.rect(15, y + 1, 1, 3, '#39434f'); g.rect(14, y + 2, 3, 1, '#39434f'); g.set(23, y + 3, '#4cbf3c'); g.set(25, y + 2, '#ff5f5a'); g.set(19, y + 2, '#5cc6f5'); g.set(20, y + 2, '#5cc6f5'); },
      head(g, sp, t) { if (sp === 'starling') t += 3; dome(g, t, tone('#176b36', '#3fbf6a', '#a8f0c0', '#2c9a50'), 8, 10.5); g.rect(27, t - 1, 8, 2, '#2c9a50'); g.rect(27, t + 1, 8, 1, '#176b36'); g.set(35, t, '#176b36'); g.rect(27, t - 2, 7, 1, '#176b36'); g.rect(14, t - 3, 5, 3, '#17321f'); g.set(15, t - 2, '#8ff05c'); g.set(17, t - 2, '#8ff05c'); g.rect(19, t - 6, 2, 1, '#c9ffd9'); },
    },
    popstar: {
      front(g, sp, t, ey, on) { band(g, on, ey, '#ff5fa8', '#a81f63', 3); for (const x of [12, 15, 24, 27]) if (on(x, ey + 8)) g.set(x, ey + 8, x % 2 ? '#ffffff' : GOLD); star(g, 19, ey + 9); const r = BAG[sp] - 3; g.line(r - 2, ey + 12, r, ey + 6, '#171d26'); g.line(r - 1, ey + 12, r + 1, ey + 6, '#39434f'); g.shade(discs([[r + 1, ey + 3, 3]]), STEEL); },
      head(g, sp, t) { if (sp === 'starling') t += 3; for (let x = 11; x <= 28; x++) { const y = t + 2 - Math.round(3 * (1 - ((x - 19.5) / 9) ** 2)); g.set(x, y - 1, '#ff8fc4'); g.set(x, y, '#ff5fa8'); g.set(x, y + 1, '#a81f63'); } g.line(15, t - 2, 13, t - 6, '#a81f63'); g.line(24, t - 2, 26, t - 6, '#a81f63'); star(g, 12, t - 7); star(g, 27, t - 7); },
    },
    partypet: {
      back(g, sp, t, ey) { const r = Math.min(34, BAG[sp] - 2); g.line(r - 4, ey + 8, r, ey - 4, '#8a97ab'); g.line(r - 4, ey + 8, r + 3, ey - 1, '#8a97ab'); g.shade(discs([[r - .5, ey - 12, 3], [r - .5, ey - 10, 2.6]]), tone('#b02a4c', '#ff6f8f', '#ffc2cf', '#e04a6c')); g.shade(discs([[r + 2, ey - 4, 2.6], [r + 2, ey - 3, 2.2]]), tone('#1b6fa8', '#5cc6f5', '#d6f4ff', '#2f9ad8')); },
      front(g, sp, t, ey) { const y = ey + 9, P = tone('#4f2390', '#9b5cf0', '#cfaaff', '#7a3fd0'); g.shade((x, j) => x >= 13 && x <= 18 && Math.abs(j - y) <= (18 - x) * .6 + 1, P); g.shade((x, j) => x >= 21 && x <= 26 && Math.abs(j - y) <= (x - 21) * .6 + 1, P); g.set(15, y, GOLD); g.set(24, y, GOLD); g.rect(18, y - 1, 4, 3, GOLD); g.rect(18, y + 2, 4, 1, '#b98310'); },
      head(g, sp, t) { if (sp === 'starling') t += 4; g.shade(box(14, t - 8, 25, t), tone('#1b5f94', '#5cc6f5', '#d6f4ff', '#2f9ad8')); g.rect(15, t - 5, 10, 3, '#ff8fb1'); star(g, 19, t - 3); g.rect(10, t, 20, 1, '#8adcff'); g.rect(9, t + 1, 22, 1, '#5cc6f5'); g.rect(10, t + 2, 20, 1, '#1b5f94'); g.set(15, t - 10, '#ff8fb1'); g.set(24, t - 10, '#8ff05c'); g.set(19, t - 11, '#ffd75e'); },
    },
    guardian: {
      back(g, sp, t, ey) { const r = Math.min(37, BAG[sp] - 1), l = 39 - r; g.shade((x, y) => y >= ey - 2 && y <= ey + 12 && x >= l + Math.max(0, 5 - (y - ey + 2)) && x <= r - Math.max(0, 5 - (y - ey + 2)), RED); },
      front(g, sp, t, ey, on) { band(g, on, ey, '#c9d5e4', '#56657c', 2); const x0 = BAG[sp] - 8, y0 = ey + 3; g.shade((x, y) => { const j = y - y0; return j >= 0 && j <= 11 && Math.abs(x - x0) <= (j < 6 ? 5 : 5 - (j - 5) * .85); }, tone('#1a3a78', '#5c97f0', '#b8d4ff', '#3f7fe0')); star(g, x0, y0 + 5); },
      head(g, sp, t) { if (sp === 'starling') t += 3; g.shade((x, y) => y <= t - 5 && y >= t - 11 && x >= 18 + (y < t - 9 ? 1 : 0) && x <= 21 + (t - 5 - y) * .7, RED); dome(g, t + 1, STEEL, 9, 10.5); g.rect(19, t - 6, 2, 8, '#93a5bd'); g.rect(9, t + 2, 22, 1, '#ffd75e'); g.rect(9, t + 3, 22, 1, '#b98310'); },
    },
    chef: {
      back(g, sp, t, ey) { const r = Math.min(36, BAG[sp] - 1); g.rect(r - 1, ey - 3, 2, 14, '#b8743a'); g.rect(r + 1, ey - 3, 1, 14, '#6e431c'); g.shade(box(r - 4, ey - 12, r + 3, ey - 3), STEEL); for (const x of [r - 2, r, r + 2]) g.rect(x - (x === r + 2 ? 1 : 0), ey - 10, 1, 5, '#56657c'); },
      front(g, sp, t, ey, on) { for (let y = ey + 8; y <= ey + 12; y++) for (let x = 13; x <= 26; x++) g.set(x, y, x === 13 || x === 26 || y === ey + 12 ? '#93a5bd' : '#ffffff'); g.rect(17, ey + 10, 6, 1, '#e8443a'); band(g, on, ey, '#e8443a', '#8c1f1a', 2); },
      head(g, sp, t) { if (sp === 'starling') t += 4; const P = tone('#7386a0', '#ffffff', '#ffffff', '#dbe4ee'); g.shade((x, y) => y <= t - 2 && discs([[14, t - 6, 4], [19.5, t - 8, 4.5], [25, t - 6, 4]])(x, y), P); g.shade(box(13, t - 3, 26, t + 1), P); g.line(17, t - 7, 17, t - 4, '#c9d5e4'); g.line(22, t - 7, 22, t - 4, '#c9d5e4'); },
    },
    explorer: {
      back(g, sp, t, ey) {
        const r = BAG[sp], y = ey - 2;
        g.shade((x, j) => x >= r - 11 && x <= r && j >= y && j <= y + 12, { o: '#5a3414', b: '#a8703a', hi: '#c48a4e', sh: '#8a5828' });
        g.rect(r - 4, y + 6, 3, 1, '#5a3414'); g.set(r - 3, y + 7, '#ffd75e');
        g.shade((x, j) => x >= r - 12 && x <= r + 1 && j >= y - 4 && j <= y, { o: '#2c5a32', b: '#6fae6a', hi: '#9ad08f', sh: '#4f8c50' });
      },
      front(g, sp, t, ey, on) {
        for (let y = ey + 7; y <= ey + 9; y++) for (let x = 0; x < W; x++) if (on(x, y)) g.set(x, y, !on(x - 1, y) || !on(x + 1, y) ? '#8c231e' : y === ey + 9 ? '#b83a30' : '#e8503f');
        for (let k = 0; k < 4; k++) { g.rect(16 + k, ey + 9 + k, 8 - k * 2, 1, '#f46a55'); g.set(15 + k, ey + 9 + k, '#8c231e'); g.set(24 - k, ey + 9 + k, '#8c231e'); }
        g.rect(19, ey + 8, 2, 2, '#ffd75e');
      },
      head(g, sp, t) {
        if (sp === 'starling') t += 4; // over the thin tip
        g.shade((x, y) => y >= t - 6 && y <= t + 1 && x >= (y < t - 5 ? 14 : 13) && x <= (y < t - 5 ? 25 : 26) && !(y === t - 6 && (x === 19 || x === 20)), { o: '#7a5a28', b: '#e3c68c', hi: '#f7e7be', sh: '#c9a766' });
        g.rect(14, t - 2, 12, 2, '#8a5a2c');
        g.rect(9, t, 22, 1, '#f0d9a6'); g.rect(8, t + 1, 24, 1, '#e3c68c'); g.rect(9, t + 2, 22, 1, '#7a5a28'); g.set(8, t, '#7a5a28'); g.set(31, t, '#7a5a28'); g.set(7, t + 1, '#7a5a28'); g.set(32, t + 1, '#7a5a28');
      },
    },
  };

  function render(g, scale, cls) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = W;
    const x = cv.getContext('2d');
    g.px.forEach((c, i) => { if (c) { x.fillStyle = c; x.fillRect(i % W, Math.floor(i / W), 1, 1); } });
    cv.className = 'pxpet ' + (cls || '');
    cv.style.width = cv.style.height = scale + 'px';
    cv.style.imageRendering = 'pixelated'; cv.style.display = 'block';
    return cv;
  }

  function draw(pet, size = 76, pal = ['#e9fbff', '#7fdcff', '#2aa2e0']) {
    const g = Grid(), P = { o: mix(pal[2], '#0a1430', .45), b: pal[1], hi: pal[0], sh: pal[2] };
    // soft shadow
    for (let x = 10; x < 30; x++) { g.set(x, 37, '#b8cce0'); if (x > 12 && x < 27) g.set(x, 38, '#d4e0ec'); }
    if (pet.mood === 'egg') {
      g.shade((x, y) => y >= 8 && y <= 36 && ((x - 19.5) / (y < 22 ? 9 + (y - 8) * .2 : 11.8)) ** 2 + ((y - 23) / 13.5) ** 2 <= 1, P);
      for (const [x, y] of [[15, 20], [23, 27], [20, 14], [14, 30]]) g.rect(x, y, 2, 2, pal[2]);
      g.rect(15, 12, 2, 3, '#ffffff');
      return render(g, Math.round(size * .8), 'egg');
    }
    const sp = BODY[pet.species] ? pet.species : 'bubblet', B = BODY[sp], lvl = Math.max(1, Math.min(5, pet.level || 1));
    const fit = OUTFIT[pet.form];
    if (fit && fit.back) fit.back(g, sp, B.top, B.ey);
    if (sp === 'sproutling') { g.line(19, 15, 19, 9, '#3f9c2a'); g.shade(discs([[15, 9, 3]]), { o: '#2f7a1a', b: '#7fdc52', hi: '#d6ffb8', sh: '#5fc23a' }); g.shade(discs([[24, 8, 3]]), { o: '#2f7a1a', b: '#5fc23a', hi: '#b8f090', sh: '#3fa82a' }); }
    g.shade(B.on, P);
    const t = B.top;
    g.rect(13, t + 3, 3, 2, '#ffffff'); g.set(12, t + 5, '#ffffff');
    face(g, pet.mood || 'happy', B.ey);
    if (fit && fit.front) fit.front(g, sp, t, B.ey, B.on);
    if (fit && fit.head && (!pet.hat || pet.hat === 'shades')) fit.head(g, sp, t);
    if (pet.hat) hat(g, pet.hat, t, B.ey);
    if (lvl >= 3) [[3, 10], [36, 14], [4, 32], [35, 31], [20, 1], [1, 21]].slice(0, lvl === 3 ? 3 : 6).forEach(([x, y]) => { if ([0, 1, 2].some(d => [0, 1, 2].some(e => g.px[(y - 1 + d) * W + x - 1 + e]))) return; g.set(x, y, '#fff7b0'); g.set(x - 1, y, '#ffe066'); g.set(x + 1, y, '#ffe066'); g.set(x, y - 1, '#ffe066'); g.set(x, y + 1, '#ffe066'); });
    return render(g, Math.round(size * (0.8 + lvl * 0.05) * 1.15), 'lv' + lvl);
  }

  // little pixel icons for the habitat (poop)
  function poop(size = 18) {
    const g = Grid();
    const P = { o: '#4a2a10', b: '#9a6a3a', hi: '#c89a6a', sh: '#7a4a20' };
    g.shade(discs([[20, 30, 9], [20, 22, 6.5], [20, 15, 4]]), P);
    g.rect(16, 21, 2, 2, NAVY); g.rect(22, 21, 2, 2, NAVY);
    return render(g, size, 'poop');
  }
  window.AeroPxPet = { draw, poop };
})();
