// ChrisChat UI mod: the four main panels (Chat Rooms, the chat, People Here, Buddy List) work like Windows XP windows.
// Default: the normal layout. Drag a title bar or an edge and every panel becomes a free window you can move, resize,
// minimize (_), maximize (□) and close (×). Closed or minimized panels come back from the desktop icons behind them
// (double-click, as in XP). The "Default Layout" icon puts everything back. The layout is saved in this window only.
(() => {
  if (window.__ccWM) return;
  window.__ccWM = true;
  const KEY = 'ccWindows', MINW = 170, MINH = 120;
  const PANELS = [
    { id: 'rooms', icon: '💬', name: 'Chat Rooms', find: () => document.querySelectorAll('#app > .col.win')[0] },
    { id: 'chat', icon: '🗨', name: 'Chat', find: () => document.querySelectorAll('#app > .col.win')[1] },
    { id: 'people', icon: '👥', name: 'People Here', find: () => document.querySelectorAll('#app > .col.stack > .win')[0] },
    { id: 'buddies', icon: '📇', name: 'Buddy List', find: () => document.querySelectorAll('#app > .col.stack > .win')[1] },
  ];
  let L = (() => { try { return JSON.parse(localStorage[KEY] || 'null'); } catch { return null; } })(); // null = the default layout
  const save = () => { try { if (L) localStorage[KEY] = JSON.stringify(L); else delete localStorage[KEY]; } catch { /* private mode */ } };
  const app = () => document.getElementById('app');

  const css = document.createElement('style');
  css.textContent = `
  html.cc-wm #app { pointer-events: none; background: transparent !important; border-color: transparent !important; box-shadow: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
  html.cc-wm #app .cc-panel { pointer-events: auto; }
  html.cc-wm #app .col { position: static !important; background: transparent !important; border-color: transparent !important; box-shadow: none !important; }
  html.cc-wm #app .cc-panel { position: absolute !important; margin: 0 !important; flex: none !important; max-width: none !important; max-height: none !important; }
  html.cc-wm #app .cc-panel.cc-closed { display: none !important; }
  html.cc-wm #app .cc-panel > .titlebar { cursor: move; }
  .cc-panel .cc-tb { display: flex; gap: 2px; margin-left: 4px; flex: none; }
  .cc-panel .cc-tb button { all: unset; box-sizing: border-box; width: 19px; height: 19px; border-radius: 3px; cursor: pointer; text-align: center;
    font: bold 11px/16px Tahoma, Verdana, sans-serif; color: #fff; border: 1px solid #fff; text-shadow: none;
    background: linear-gradient(#5d9cf5, #2662d8); box-shadow: inset 0 0 2px #fff8; }
  .cc-panel .cc-tb button:hover { filter: brightness(1.15); }
  .cc-panel .cc-tb button.x { background: linear-gradient(#e98b6c, #c8401f); }
  #ccDesk { position: fixed; inset: 0; z-index: 1; display: none; pointer-events: none; }
  #ccDesk.on { display: block; }
  #ccDesk .ic { position: absolute; width: 76px; padding: 4px 2px; text-align: center; cursor: default; pointer-events: auto; user-select: none;
    font: 11px/1.2 Tahoma, Verdana, sans-serif; color: #fff; text-shadow: 1px 1px 2px #000, 0 0 3px #000; border-radius: 3px; }
  #ccDesk .ic .big { font-size: 30px; line-height: 36px; display: block; text-shadow: 1px 2px 3px #0008; }
  #ccDesk .ic.sel span:last-child { background: #316ac5; text-shadow: none; outline: 1px dotted #fff; }
  #ccDesk .ic.sel .big { filter: sepia(1) hue-rotate(180deg) saturate(3) brightness(.8); }`;
  document.head.appendChild(css);

  // ---------- the desktop: icons behind the panels ----------
  const desk = document.createElement('div');
  desk.id = 'ccDesk';
  desk.className = 'emo-ok';
  const icons = [...PANELS.map(p => ({ id: p.id, icon: p.icon, name: p.name, open: () => openPanel(p) })), { id: 'reset', icon: '🖥', name: 'Default Layout', open: resetLayout }];
  icons.forEach((ic, i) => {
    const d = document.createElement('div');
    d.className = 'ic'; d.tabIndex = 0; d.title = ic.id === 'reset' ? 'Put every panel back where it started' : `Open ${ic.name}`;
    d.style.left = '14px'; d.style.top = 14 + i * 74 + 'px';
    d.innerHTML = `<span class="big"></span><span></span>`;
    d.firstChild.textContent = ic.icon; d.lastChild.textContent = ic.name;
    d.onclick = () => { desk.querySelectorAll('.ic').forEach(x => x.classList.toggle('sel', x === d)); };
    d.ondblclick = () => { d.classList.remove('sel'); ic.open(); };
    d.onkeydown = e => { if (e.key === 'Enter') d.ondblclick(); };
    desk.appendChild(d);
  });

  // ---------- free windows ----------
  let topZ = 10;
  const rectOf = el => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
  function freeze() { // switch from the grid to free windows, each staying exactly where it is now
    if (L) return;
    const rects = PANELS.map(p => { const el = p.find(); return el ? rectOf(el) : null; });
    L = { panels: {} };
    PANELS.forEach((p, i) => { if (rects[i]) L.panels[p.id] = { ...rects[i], z: ++topZ, closed: false }; });
    apply(); save();
  }
  function apply() {
    const on = !!L;
    document.documentElement.classList.toggle('cc-wm', on);
    desk.classList.toggle('on', on && !!app() && app().classList.contains('on'));
    for (const p of PANELS) {
      const el = p.find(); if (!el) continue;
      const s = on && L.panels[p.id];
      if (!s) { el.style.left = el.style.top = el.style.width = el.style.height = el.style.zIndex = ''; el.classList.remove('cc-closed'); continue; }
      const A = app(), maxW = A.clientWidth, maxH = A.clientHeight;
      s.w = Math.max(MINW, Math.min(s.w, maxW)); s.h = Math.max(MINH, Math.min(s.h, maxH));
      s.x = Math.max(-s.w + 60, Math.min(s.x, maxW - 60)); s.y = Math.max(0, Math.min(s.y, maxH - 30)); // the title bar always stays reachable
      Object.assign(el.style, { left: s.x + 'px', top: s.y + 'px', width: s.w + 'px', height: s.h + 'px', zIndex: s.z });
      el.classList.toggle('cc-closed', !!s.closed);
      topZ = Math.max(topZ, s.z || 0);
    }
  }
  function focus(p) { if (!L || !L.panels[p.id]) return; L.panels[p.id].z = ++topZ; apply(); save(); }
  function openPanel(p) {
    freeze();
    const s = L.panels[p.id]; if (!s) return;
    s.closed = false; s.z = ++topZ; apply(); save();
  }
  function closePanel(p) { freeze(); L.panels[p.id].closed = true; apply(); save(); }
  function maxPanel(p) {
    freeze();
    const s = L.panels[p.id], A = app();
    if (s.max) { Object.assign(s, s.max); s.max = null; }
    else { s.max = { x: s.x, y: s.y, w: s.w, h: s.h }; Object.assign(s, { x: 0, y: 0, w: A.clientWidth, h: A.clientHeight }); }
    s.z = ++topZ; apply(); save();
  }
  function resetLayout() {
    L = null; save();
    for (const p of PANELS) { const el = p.find(); if (el) { el.style.left = el.style.top = el.style.width = el.style.height = el.style.zIndex = ''; el.classList.remove('cc-closed'); } }
    apply();
  }

  // dragging a title bar moves a panel; dragging an edge or corner resizes it (the first drag frees the layout)
  function drag(e, p, dir) {
    if (e.button !== 0) return;
    const el = p.find(), x0 = e.clientX, y0 = e.clientY;
    let start = null;
    const mv = ev => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      if (!start) {
        if (Math.abs(dx) + Math.abs(dy) < 4) return;
        freeze(); focus(p); start = { ...L.panels[p.id] }; L.panels[p.id].max = null;
        document.body.style.userSelect = 'none';
      }
      const s = L.panels[p.id];
      if (!dir) { s.x = start.x + dx; s.y = start.y + dy; }
      else {
        if (dir.includes('e')) s.w = Math.max(MINW, start.w + dx);
        if (dir.includes('s')) s.h = Math.max(MINH, start.h + dy);
        if (dir.includes('w')) { const w = Math.max(MINW, start.w - dx); s.x = start.x + start.w - w; s.w = w; }
        if (dir.includes('n')) { const h = Math.max(MINH, start.h - dy); s.y = start.y + start.h - h; s.h = h; }
      }
      apply();
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); document.body.style.userSelect = ''; if (start) save(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
    if (el) e.preventDefault();
  }
  function wire(p) {
    const el = p.find(); if (!el || el.dataset.ccWin) return;
    el.dataset.ccWin = p.id; el.classList.add('cc-panel');
    const tb = el.querySelector(':scope > .titlebar');
    if (tb) {
      const ctl = document.createElement('span');
      ctl.className = 'cc-tb emo-ok';
      const b = (t, cls, title, fn) => { const x = document.createElement('button'); x.textContent = t; x.className = cls; x.title = title; x.onclick = e => { e.stopPropagation(); fn(); }; return x; };
      ctl.append(b('_', '', 'Minimize (open it again from its desktop icon)', () => closePanel(p)), b('□', '', 'Maximize / restore', () => maxPanel(p)), b('×', 'x', 'Close (open it again from its desktop icon)', () => closePanel(p)));
      tb.appendChild(ctl);
      tb.addEventListener('pointerdown', e => { if (e.target.closest('button, input, select, a, textarea')) return; drag(e, p, ''); });
      tb.addEventListener('dblclick', e => { if (!e.target.closest('button, input, select')) maxPanel(p); }); // as in XP
    }
    // resizing from any edge or corner, as in XP: within 8 pixels of the border the cursor changes and a drag resizes
    const edge = e => {
      const r = el.getBoundingClientRect(), k = 8;
      let d = '';
      if (e.clientY - r.top < k) d += 'n'; else if (r.bottom - e.clientY < k) d += 's';
      if (e.clientX - r.left < k) d += 'w'; else if (r.right - e.clientX < k) d += 'e';
      return d;
    };
    const CUR = { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize' };
    el.addEventListener('pointermove', e => { if (e.buttons) return; const d = edge(e); el.style.cursor = d ? CUR[d] : ''; });
    el.addEventListener('pointerleave', () => { el.style.cursor = ''; });
    el.addEventListener('pointerdown', e => { const d = edge(e); if (!d) return; e.stopPropagation(); drag(e, p, d); }, true);
    el.addEventListener('pointerdown', () => { if (L) focus(p); }, true);
    el.addEventListener('lostpointercapture', () => { el.style.cursor = ''; });
  }

  // set up once the chat screen exists, and keep the desktop shown only while signed in
  setInterval(() => {
    const A = app(); if (!A) return;
    if (!desk.isConnected) A.parentNode.insertBefore(desk, A);
    PANELS.forEach(wire);
    const shown = A.classList.contains('on');
    if (L && shown && !A.dataset.ccApplied) { A.dataset.ccApplied = '1'; apply(); }
    if (!shown) delete A.dataset.ccApplied;
    desk.classList.toggle('on', !!L && shown);
  }, 500);
  addEventListener('resize', () => { if (L) apply(); });
})();
