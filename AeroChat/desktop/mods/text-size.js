// ChrisChat UI mod: text size for this PC only. "A− 100% A+" at the top of the chat panel makes the text and icons
// inside every panel and window bigger or smaller. The panels and windows keep their size (what no longer fits
// scrolls). Click the percentage to go back to 100%. Nobody else sees it.
(() => {
  if (window.__ccTextSize) return;
  window.__ccTextSize = true;
  const KEY = 'ccTextSize', STEPS = [0.75, 0.85, 0.9, 1, 1.1, 1.25, 1.4, 1.6, 1.8];
  let f = Number(localStorage[KEY]) || 1;
  const set = v => {
    f = Math.max(STEPS[0], Math.min(STEPS[STEPS.length - 1], v));
    try { localStorage[KEY] = String(f); } catch { /* private mode */ }
    document.documentElement.style.setProperty('--cc-text', String(f));
    document.documentElement.classList.toggle('cc-text', f !== 1);
    paint();
  };
  const step = d => { const i = STEPS.findIndex(x => x >= f - 1e-6); set(STEPS[Math.max(0, Math.min(STEPS.length - 1, (i < 0 ? 3 : i) + d))]); };
  const css = document.createElement('style');
  css.textContent = `
  html.cc-text #app .win > *, html.cc-text .win.float > *, html.cc-text #ccDesk .ic { zoom: var(--cc-text); }
  #ccText { display: inline-flex; align-items: center; gap: 1px; margin: 0 4px; flex: none; }
  #ccText button { all: unset; cursor: pointer; padding: 0 5px; height: 18px; line-height: 18px; border-radius: 3px; font: bold 11px Tahoma, Verdana, sans-serif; color: inherit; }
  #ccText button:hover { background: #ffffff33; }
  #app > .col.win > .titlebar > .grow { min-width: 70px; }
  #ccText .pc { font-weight: normal; min-width: 34px; text-align: center; }`;
  document.head.appendChild(css);
  const box = document.createElement('span');
  box.id = 'ccText'; box.className = 'emo-ok';
  const b = (t, tip, fn, cls) => { const x = document.createElement('button'); x.textContent = t; x.title = tip; x.className = cls || ''; x.onclick = e => { e.stopPropagation(); fn(); }; return x; };
  const pc = b('100%', 'Text size on this PC. Click for 100%.', () => set(1), 'pc');
  box.append(b('A−', 'Smaller text', () => step(-1)), pc, b('A+', 'Bigger text', () => step(1)));
  function paint() { pc.textContent = Math.round(f * 100) + '%'; }
  set(f); // put back the saved size
  setInterval(() => { // at the top of the chat panel, after the room name
    const t = document.querySelectorAll('#app > .col.win')[1]; const tb = t && t.querySelector(':scope > .titlebar'), g = tb && tb.querySelector('.grow');
    if (g && box.previousElementSibling !== g) g.after(box);
  }, 1000);
})();
