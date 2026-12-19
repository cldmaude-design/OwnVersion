// Stage 33: the new chat layout (server and channel style), a layer on top of the Aero Classic Layout.
// The admin's switch turns it on or off for everyone (AeroDC.set). It moves the page's own parts into new places
// and keeps every id, so turning it off puts each part back exactly where it was. Light, Dark or Auto: AeroDC.theme.
(function () {
  const $ = id => document.getElementById(id);
  const html = document.documentElement;
  let on = false, mode = 'auto', home = false, rail = null, obs = null, timer = null;
  const moved = []; // [element, parent, next sibling] to put back
  const titles = []; // [element, old text]

  const move = (node, parent, before = null) => { if (!node) return; moved.push([node, node.parentNode, node.nextSibling]); parent.insertBefore(node, before); };
  const retitle = (node, text) => { if (!node) return; titles.push([node, node.textContent]); node.textContent = text; };
  const cols = () => { const app = $('app'); return { app, rooms: app.querySelector(':scope > .col:not(#dcRail)'), stack: app.querySelector(':scope > .stack') }; };

  // ---- messages: picture on the left, name and time on top, a person's lines run together ----
  function plate(line, prev) {
    const who = line.querySelector(':scope > .who');
    if (!who || line.classList.contains('sys')) return '';
    const from = line.dataset.from || '';
    line.classList.add('dc-msg');
    line.classList.toggle('dc-cont', !!from && from === prev);
    return from;
  }
  function plateAll() { let prev = ''; for (const l of $('log').children) prev = l.classList.contains('line') ? plate(l, prev) : ''; }
  function unplate() { for (const l of document.querySelectorAll('#log .line')) l.classList.remove('dc-msg', 'dc-cont'); }

  // ---- the rail on the far left ----
  function orb(id, title, img, onclick) {
    const b = document.createElement('button');
    b.className = 'btn dc-orb'; b.id = id; b.title = title; b.setAttribute('aria-label', title);
    b.innerHTML = `<img src="/art/${img}" alt="">`;
    b.onclick = onclick;
    return b;
  }
  const sep = () => { const d = document.createElement('div'); d.className = 'dc-sep'; return d; };
  const click = id => () => { const b = $(id); if (b) b.click(); };
  function markRail() { if (!rail) return; $('dcFriends').classList.toggle('on', home); $('dcRooms').classList.toggle('on', !home); }

  // ---- Home: the Buddy List in the left column (Stage 33 step 2 makes this the full Direct Messages view) ----
  const homeParts = [];
  function setHome(v) {
    if (!on || v === home) return;
    home = v;
    const { rooms, stack } = cols();
    const t = rooms.querySelector('.titlebar .grow');
    if (home) {
      const bar = stack.querySelector('#buddies').parentNode.querySelector('.titlebar');
      homeParts.length = 0;
      for (const b of [...bar.querySelectorAll('.tb-btn')]) { homeParts.push([b, b.parentNode, b.nextSibling]); rooms.querySelector('.titlebar').appendChild(b); }
      const bl = $('buddies'); homeParts.push([bl, bl.parentNode, bl.nextSibling]); rooms.insertBefore(bl, rooms.querySelector('.pet-pod'));
      t.textContent = 'Friends';
    } else {
      for (const [n, p, nx] of homeParts.reverse()) p.insertBefore(n, nx && nx.parentNode === p ? nx : null);
      homeParts.length = 0;
      t.textContent = 'AeroChat';
    }
    html.classList.toggle('dc-home', home); html.classList.toggle('dc-room', !home);
    markRail();
  }

  function enable() {
    const { app, rooms, stack } = cols();
    html.classList.add('dc', 'dc-room');
    rail = document.createElement('nav');
    rail.id = 'dcRail'; rail.className = 'col win'; rail.setAttribute('aria-label', 'Places');
    rail.append(
      orb('dcFriends', 'Friends and messages', 'px-i-chat.png', () => setHome(true)), sep(),
      orb('dcRooms', 'AeroChat chat rooms', 'px-i-r-lobby.png', () => setHome(false)),
      orb('dcPet', 'My Pet', 'px-i-heart.png', click('habitat')),
      orb('dcShop', 'Pet Shop', 'px-i-shop.png', click('petShopBtn')),
      orb('dcGalaxy', 'My Little Galaxy', 'px-i-galaxy.png', click('galaxyBtn')),
      orb('dcColonies', 'Star Colonies', 'px-i-rocket.png', click('coloniesBtn')), sep(),
      orb('dcNewRoom', 'Create a room', 'px-i-add.png', () => { setHome(false); const i = $('newRoomIn'); if (i) i.focus(); }));
    app.insertBefore(rail, rooms);
    retitle(rooms.querySelector('.titlebar .grow'), 'AeroChat');
    retitle(stack.querySelector('#people').parentNode.querySelector('.titlebar .grow'), 'Members');
    // the me-panel sits at the bottom of the left column, with Preferences and Admin next to the name
    const me = document.querySelector('.me-panel');
    move(me, rooms);
    const row = me.querySelectorAll('.me-row')[1]; // next to the status, so the name keeps its room
    move($('adminBtn'), row);
    move($('prefsBtn'), row);
    plateAll();
    obs = new MutationObserver(plateAll);
    obs.observe($('log'), { childList: true });
    markRail();
    applyTheme();
  }

  function disable() {
    setHome(false);
    if (obs) { obs.disconnect(); obs = null; }
    unplate();
    for (const [n, p, nx] of moved.reverse()) p.insertBefore(n, nx && nx.parentNode === p ? nx : null);
    moved.length = 0;
    for (const [n, t] of titles) n.textContent = t;
    titles.length = 0;
    if (rail) { rail.remove(); rail = null; }
    html.classList.remove('dc', 'dc-room', 'dc-home', 'dcdark');
  }

  // ---- Light, Dark or Auto (Auto: dark from 7 PM to 7 AM on this computer's clock) ----
  const isNight = (d = new Date()) => d.getHours() >= 19 || d.getHours() < 7;
  function applyTheme() { html.classList.toggle('dcdark', on && (mode === 'dark' || (mode === 'auto' && isNight()))); }

  window.AeroDC = {
    set(v) { v = !!v; if (v === on) return; on = v; if (on) enable(); else disable(); },
    theme(t) { mode = ['light', 'dark', 'auto'].includes(t) ? t : 'auto'; applyTheme(); if (!timer) timer = setInterval(applyTheme, 60000); },
    home: setHome,
    get on() { return on; }, get mode() { return mode; }, isNight,
  };
})();
