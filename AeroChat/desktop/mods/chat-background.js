// ChrisChat UI mod: right-click the scene behind a room's messages to change it, like the desktop background.
// Each room can have its own (or one for every room). Saved on this PC only; nobody else sees it.
(() => {
  if (window.__ccChatBg) return;
  window.__ccChatBg = true;
  const KEY = 'ccRoomBg';
  let B = {}; try { B = JSON.parse(localStorage[KEY] || '{}') || {}; } catch { B = {}; }
  B.rooms = B.rooms && typeof B.rooms === 'object' ? B.rooms : {};
  const save = () => { try { localStorage[KEY] = JSON.stringify(B); return true; } catch { return false; } };
  const PIXEL = [['px-lagoon', 'Lagoon'], ['px-sky-day', 'Blue Sky'], ['px-sky-dawn', 'Dawn'], ['px-sky-sunset', 'Sunset'], ['px-sky-sakura', 'Sakura'],
    ['px-sky-candy', 'Candy Sky'], ['px-sky-aurora', 'Aurora'], ['px-sky-starry', 'Starry Night'], ['px-sky-starfall', 'Starfall'],
    ['px-sky-galaxy', 'Galaxy'], ['px-sky-ion', 'Ion Storm'], ['px-sky-forge', 'Forge'], ['px-sky-museum', 'Museum'], ['px-space', 'Space']];
  const room = () => { const t = document.getElementById('roomTitle'); return (t && t.textContent.trim()) || 'Lobby'; };
  const current = () => B.rooms[room()] || B.all || '';
  const css = document.createElement('style');
  document.head.appendChild(css);
  function paint() {
    const v = current();
    if (!v) { css.textContent = ''; return; }
    const url = v.startsWith('data:') ? v : v.startsWith('px-') ? `/art/${v}.png` : `/img/${v}.jpg`;
    // three ids: stronger than every theme's own rule for the room scene
    css.textContent = `html #app #log#log { background: #9cc url("${url}") 50% 100% / cover no-repeat !important; image-rendering: ${v.startsWith('px-') ? 'pixelated' : 'auto'}; }`;
  }
  function set(v) {
    const old = JSON.stringify(B);
    if (B.same) B.all = v; else if (v) B.rooms[room()] = v; else delete B.rooms[room()];
    if (B.same) B.rooms = {};
    if (!save()) { B = JSON.parse(old); return false; }
    paint(); return true;
  }
  const pick = (id, name) => ({ label: name, dot: current() === id, click: () => set(id) });
  function menu(x, y) {
    const M = window.__ccDesk; if (!M) return false;
    const mine = current();
    M.showMenu([{ label: B.same ? 'Room Background (every room)' : `Room Background (${room()})`, sub: () => [
      { label: "The room's own scene", dot: !mine, click: () => set('') },
      '-', { label: 'Pixel Scenes', sub: () => PIXEL.map(([i, n]) => pick(i, n)) },
      { label: 'Photos', sub: () => M.WALLS.map(([i, n]) => pick(i, n)) },
      '-', { label: 'Picture from this PC…', dot: mine.startsWith('data:'), click: () => M.pickPicture(set) },
      '-', { label: 'Same background in every room', check: !!B.same, click: () => {
        if (B.same) { B.same = false; if (B.all) B.rooms[room()] = B.all; B.all = ''; }
        else { B.same = true; B.all = current(); B.rooms = {}; }
        save(); paint(); } }] }], x, y);
    return true;
  }
  // right-click the scene (not a message: those have their own menus)
  document.addEventListener('contextmenu', e => {
    const log = document.getElementById('log');
    if (!log || !log.contains(e.target) || e.target.closest('.line, a, img, button, input, textarea')) return;
    if (menu(e.clientX, e.clientY)) e.preventDefault();
  });
  // repaint when the room changes
  let last = '';
  setInterval(() => { const r = room(); if (r !== last) { last = r; paint(); } }, 500);
  paint();
})();
