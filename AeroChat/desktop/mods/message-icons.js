// ChrisChat UI mod: older messages show everyone's current buddy icon.
// When the chat opens, the page draws the room's history before it has heard anyone's icon, so those lines
// get a stand-in picked from the name, and keep it. People Here and the Buddy List always draw the right
// icon, so this copies it from there onto every message by that person.
(() => {
  if (window.__ccMsgIcons) return;
  window.__ccMsgIcons = true;
  function fixAll() {
    const known = new Map();
    for (const li of document.querySelectorAll('#people li[data-name], #buddies li[data-name]')) {
      const b = li.querySelector(':scope > .bicon'), img = b && b.querySelector('img');
      if (img && img.getAttribute('src')) known.set(li.dataset.name, b);
    }
    if (!known.size) return;
    for (const div of document.querySelectorAll('#log .line[data-from]')) {
      const src = known.get(String(div.dataset.from).toLowerCase()), b = div.querySelector(':scope > .bicon');
      if (!src || !b) continue;
      const want = src.querySelector('img').getAttribute('src'), img = b.querySelector('img');
      if (img && img.getAttribute('src') === want) continue;
      b.textContent = '';
      for (const c of ['pxav', 'ph']) b.classList.toggle(c, src.classList.contains(c));
      b.classList.toggle('sm', src.classList.contains('pxav'));
      b.style.background = src.style.background;
      const n = document.createElement('img'); n.alt = ''; n.src = want; b.appendChild(n);
    }
  }
  let t = 0;
  const soon = () => { clearTimeout(t); t = setTimeout(fixAll, 80); };
  const watch = () => {
    const ids = ['log', 'people', 'buddies'].map(i => document.getElementById(i));
    if (ids.some(x => !x)) return setTimeout(watch, 500);
    const mo = new MutationObserver(soon);
    mo.observe(ids[0], { childList: true });
    for (const x of ids.slice(1)) mo.observe(x, { childList: true, subtree: true });
    soon();
  };
  watch();
})();
