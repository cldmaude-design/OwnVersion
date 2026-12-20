// ChrisChat UI mod: an on/off button for the background music in the room titlebar, next to 🎧 Voice.
// Uses the page's own player (window.AeroMusic), so the choice is saved the same way and kept after a restart.
(() => {
  if (window.__ccMusicMod) return;
  window.__ccMusicMod = true;
  const btn = document.createElement('button');
  btn.className = 'tb-btn';
  btn.id = 'ccMusicToggle';
  const isOn = () => { const m = window.AeroMusic; if (!m) return false; const s = m.state(); return !!s.on && !s.failed; };
  const paint = () => {
    const on = isOn();
    btn.textContent = on ? '♪ On' : '♪ Off';
    btn.title = on ? 'Background music is on: click to turn it off' : 'Background music is off: click to turn it on';
    btn.style.opacity = on ? '' : '.6';
  };
  btn.onclick = () => { const m = window.AeroMusic; if (!m) return; isOn() ? m.pause() : m.play(); paint(); };
  const place = () => {
    const v = document.getElementById('voiceBtn');
    if (v && btn.previousElementSibling !== v) v.after(btn);
    paint();
  };
  place();
  setInterval(place, 1000); // keeps it in place and in step if the music is changed from the player itself
})();
