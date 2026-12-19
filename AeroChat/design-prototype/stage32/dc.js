// Stage 32 prototype: moves the real page's parts into the Discord-style places. Mockup only.
(function () {
  const $ = (s) => document.querySelector(s);
  const html = document.documentElement;
  html.classList.add('dc', 'dc-room');
  const app = $('#app');
  const col1 = app.children[0];
  // left rail
  const rail = document.createElement('nav');
  rail.id = 'dcRail'; rail.className = 'col win'; rail.setAttribute('aria-label', 'Spaces');
  const orb = (title, img, on, txt) => `<button class="btn dc-orb${on ? ' on' : ''}${txt ? ' big' : ''}" title="${title}" aria-label="${title}">${img ? `<img src="/art/${img}" alt="">` : txt}</button>`;
  rail.innerHTML = orb('Friends and direct messages', 'px-i-chat.png') + '<div class="dc-sep"></div>' + orb('AeroChat', 'px-i-r-lobby.png', true) +
    orb('My Pet', 'px-i-heart.png') + orb('Pet Shop', 'px-i-shop.png') + orb('My Little Galaxy', 'px-i-galaxy.png') + orb('Star Colonies', 'px-i-rocket.png') +
    '<div class="dc-sep"></div>' + orb('Create a room', 'px-i-add.png');
  app.insertBefore(rail, col1);
  // channel column title, categories, voice, user panel at the bottom
  col1.querySelector('.titlebar .grow').textContent = 'AeroChat';
  const rooms = $('#rooms');
  const cat = (label) => { const li = document.createElement('li'); li.className = 'group-h'; li.innerHTML = `<span class="arrow">▼</span>${label}`; return li; };
  const byName = (n) => rooms.querySelector(`li[data-room="${n}"]`);
  const order = [['Text rooms', ['Lobby', 'Sky Lounge', 'Gaming', 'Music']], ['Star Colonies', ['Galaxy News']], ['Help', ['Requests']]];
  for (const [label, names] of order) { rooms.appendChild(cat(label)); for (const n of names) { const li = byName(n); if (li) rooms.appendChild(li); } }
  rooms.appendChild(cat('Voice'));
  const v = document.createElement('li'); v.className = 'dc-voice';
  v.innerHTML = '<img class="room-av" src="/art/px-i-sound.png" alt=""><span class="who-text"><span class="nm">Lobby voice</span></span>';
  rooms.appendChild(v);
  for (const n of ['Coralie']) { const p = document.createElement('li'); p.className = 'dc-vp'; p.textContent = n; rooms.appendChild(p); }
  col1.appendChild($('.me-panel'));
  // member list: People Here, grouped
  const people = $('#people');
  $('#app > .stack > .win .titlebar .grow').textContent = 'Members';
  const lis = [...people.querySelectorAll('li[data-name]')];
  people.prepend(cat('Online — ' + lis.length));
  const moods = { coralie: 'Playing Star Colonies', marina: 'Building stage 32' };
  for (const li of lis) { const t = li.querySelector('.who-text') || li; const s = document.createElement('span'); s.className = 'dc-sub'; s.textContent = moods[li.dataset.name] || ''; (li.querySelector('.who-text') || li).appendChild(s); }
  // messages: drop the colon after names, group a person's messages, add reactions and a thread to two lines
  const lines = [...document.querySelectorAll('#log .line')];
  let prev = '';
  for (const l of lines) {
    const w = l.querySelector('.who'); if (!w || /AeroHost/.test(w.textContent)) { prev = ''; continue; }
    w.textContent = w.textContent.replace(/:\s*$/, ''); l.classList.add('dc-msg');
    if (w.textContent === prev) l.classList.add('dc-cont');
    prev = w.textContent;
  }
  const real = lines.filter((l) => l.querySelector('.who') && !l.classList.contains('dc-cont') && !/AeroHost/.test(l.textContent));
  if (real[0]) real[0].insertAdjacentHTML('beforeend', '<div class="dc-rx"><span class="mine">★ 2</span><span>♥ 1</span></div>');
  if (real[2]) real[2].insertAdjacentHTML('beforeend', '<div class="dc-th"><b>3 replies</b> Marina: Here she is, meet Pebble!</div>');
  window.dcHome = (on) => { html.classList.toggle('dc-home', on); html.classList.toggle('dc-room', !on);
    const bl = $('#app > .stack > .win:last-child'); if (on) { col1.insertBefore(bl.querySelector('#buddies'), col1.querySelector('.pet-pod')); col1.querySelector('.titlebar .grow').textContent = 'Friends'; } };
})();
// ---- Direct Messages, Discord style: list on the left, the conversation in the middle, their profile on the right ----
(function () {
  const $ = (s) => document.querySelector(s);
  const html = document.documentElement;
  const app = $('#app'), col1 = app.children[1], chat = app.children[2], stack = app.children[3];
  const avatarOf = (name) => { const li = document.querySelector(`#people li[data-name="${name.toLowerCase()}"] .bicon, #buddies li .bicon`); return li ? li.cloneNode(true) : document.createElement('span'); };
  function dmList(sel) {
    const ul = document.createElement('ul'); ul.className = 'list'; ul.id = 'dcDms';
    const row = (cls, inner) => { const li = document.createElement('li'); li.className = cls; li.innerHTML = inner; return li; };
    ul.appendChild(row('dc-friends' + (sel ? '' : ' on'), '<img class="room-av" src="/art/px-i-dir.png" alt=""><span class="who-text"><span class="nm">Friends</span></span>'));
    ul.appendChild(row('group-h', '<span class="arrow">▼</span>Direct Messages<span class="dc-plus" title="New group chat">＋</span>'));
    for (const [n, mood, unread, st] of [['Coralie', 'Playing Star Colonies', 0, 'available'], ['Tavi', 'Listening to lo-fi', 2, 'away']]) {
      const li = row('dc-dm' + (sel === n ? ' on' : ''), `<span class="st ${st}"></span><span class="who-text"><span class="nm">${n}</span><span class="sub">${mood}</span></span>${unread ? `<span class="dc-badge">${unread}</span>` : ''}`);
      li.insertBefore(avatarOf(n), li.children[1]); ul.appendChild(li);
    }
    const g = row('dc-dm', '<img class="room-av dc-grp" src="/art/px-i-chat.png" alt=""><span class="who-text"><span class="nm">Coralie, Tavi</span><span class="sub">3 members</span></span>'); ul.appendChild(g);
    return ul;
  }
  window.dcDM = (who) => {
    html.classList.add('dc-home', 'dc-dmview'); html.classList.remove('dc-room');
    col1.querySelector('.titlebar .grow').textContent = 'Direct Messages';
    const old = $('#dcDms'); if (old) old.remove();
    col1.insertBefore(dmList(who), col1.querySelector('.pet-pod'));
    // the DM window's own parts move into the chat column
    const w = document.querySelector('.float.dm'); if (!w) return 'no dm window';
    const keep = [...chat.children].slice(1); keep.forEach((c) => c.classList.add('dc-hide'));
    for (const part of [...w.children].slice(1)) { part.classList.add('dc-dmpart'); chat.appendChild(part); }
    w.style.display = 'none';
    let prev = '';
    for (const l of chat.querySelectorAll('.dc-dmpart .line')) {
      const wn = l.querySelector('.who'); if (!wn) { prev = ''; continue; }
      const n = wn.textContent.replace(/:\s*$/, ''); wn.textContent = n; l.classList.add('dc-msg');
      l.insertBefore(avatarOf(n), l.children[1]);
      if (n === prev) l.classList.add('dc-cont'); prev = n;
    }
    chat.querySelector('.titlebar .grow').innerHTML = `<span id="dcAt">@ ${who}</span><span class="sub">Your DMs are saved, so you can read them later.</span>`;
    chat.querySelectorAll('.titlebar .tb-btn').forEach((b) => { b.style.display = /voice|pin|search/i.test(b.id) ? '' : 'none'; });
    // right: their profile
    const win = stack.querySelector('.win'); win.querySelector('.titlebar .grow').textContent = who;
    const p = document.createElement('div'); p.id = 'dcProf';
    p.innerHTML = '<div class="dc-pbanner"></div><div class="dc-pav"></div><div class="dc-pname"></div><div class="dc-pst">Available · Playing Star Colonies</div><div class="dc-plab">About me</div><div class="dc-ptx">Trader on the outer ring. Always looking for Titanium deals.</div><div class="dc-plab">Friends since</div><div class="dc-ptx">December 2025</div><div class="dc-plab">Rooms in common</div><div class="dc-ptx"># Lobby, # Gaming</div>';
    p.querySelector('.dc-pav').appendChild(avatarOf(who)); p.querySelector('.dc-pname').textContent = who;
    $('#people').style.display = 'none'; win.appendChild(p);
    return 'ok';
  };
})();
