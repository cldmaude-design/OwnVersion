// scene.js: Stage 4 photo scenes (window.AeroScene). Visual only: no server calls, no saved values.
// Photo backdrops with a slow drift and rising bubbles, the wandering pet, and small effects
// (bubble pops, zaps, floating +numbers) that civ-ui.js uses for the Star Colonies animations.
(function () {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = n => '/img/' + n + '.jpg';
  const mk = (tag, cls, style) => { const e = document.createElement(tag); if (cls) e.className = cls; if (style) Object.assign(e.style, style); return e; };

  // A photo backdrop inside `box` (first child). opts: { space, bubbles, abs, pos }
  function photo(box, name, opts = {}) {
    if (!box) return null;
    const old = box.querySelector(':scope > .ph-scene'); if (old) old.remove();
    const sc = mk('div', 'ph-scene' + (opts.space ? ' space' : '') + (opts.abs ? ' abs' : ''));
    sc.setAttribute('aria-hidden', 'true');
    const img = mk('img', 'kb'); img.alt = ''; img.decoding = 'async'; img.src = IMG(name);
    if (opts.pos) img.style.objectPosition = opts.pos;
    sc.appendChild(img);
    if (opts.space) sc.append(mk('div', 'neb'), mk('div', 'stars'), mk('div', 'stars s2'));
    else sc.append(mk('div', 'sheen'), mk('div', 'shade'));
    const n = RM ? 0 : (opts.bubbles == null ? 8 : opts.bubbles);
    for (let i = 0; i < n; i++) {
      const s = 14 + Math.random() * 46;
      sc.appendChild(mk('span', 'ph-bub', { left: Math.random() * 100 + '%', width: s + 'px', height: s + 'px',
        animationDuration: (16 + Math.random() * 18) + 's, ' + (2.5 + Math.random() * 2) + 's', animationDelay: (-Math.random() * 30) + 's, ' + (-Math.random() * 3) + 's' }));
    }
    box.insertBefore(sc, box.firstChild);
    return sc;
  }

  // Effects in a positioned layer, coordinates in that layer's own pixels.
  function pop(layer, x, y, delay = 0) {
    setTimeout(() => { const d = mk('div', 'ph-pop', { left: x + 'px', top: y + 'px' }); layer.appendChild(d); setTimeout(() => d.remove(), 600); }, RM ? 0 : delay);
  }
  function zap(layer, a, b) {
    const z = mk('div', 'ph-zap', { left: a.x + 'px', top: a.y + 'px', width: Math.hypot(b.x - a.x, b.y - a.y) + 'px', transform: `rotate(${Math.atan2(b.y - a.y, b.x - a.x)}rad)` });
    layer.appendChild(z); setTimeout(() => z.remove(), 320);
  }
  // Floating text at a screen point (or above an element).
  function float(text, at, color) {
    let x = at.x, y = at.y;
    if (at.getBoundingClientRect) { const r = at.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top - 6; }
    const d = mk('div', 'ph-float', { left: x + 'px', top: y + 'px' }); d.textContent = text;
    if (color) d.style.color = color;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1450);
  }

  // The pet strolls around its habitat now and then, facing where it walks.
  function petWalk() {
    if (RM || document.hidden) return;
    const st = document.querySelector('#habitat .pet-stage'); if (!st) return;
    const app = document.getElementById('app'); if (app && getComputedStyle(app).display === 'none') return;
    const cur = parseFloat(st.style.left) || 50, next = 24 + Math.random() * 52;
    st.classList.toggle('flip', next < cur);
    st.style.left = next + '%';
  }

  function init() {
    const sky = document.getElementById('sky');
    if (sky) { photo(sky, 'a15', { bubbles: 9, pos: '50% 60%' }); sky.classList.add('ph'); document.body.classList.add('ph'); }
    const so = document.getElementById('signonScene');
    if (so) { photo(so, 'a61', { bubbles: 10 }); so.classList.add('ph'); }
    setInterval(petWalk, 4200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.AeroScene = { RM, IMG, photo, pop, zap, float };
})();
