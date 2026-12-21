// ChrisChat UI mod: the whole program scales with its window, like a picture being resized.
// At the app's normal window size (1120×700 inside) it's 100%; maximized it grows, and a smaller window
// shrinks everything evenly instead of squeezing the panels. Only in the desktop app.
(() => {
  if (window.__ccScale || !window.aero || !window.aero.zoom) return;
  window.__ccScale = true;
  const BASE_W = 1120, BASE_H = 700;
  let z = (window.aero.zoomNow && window.aero.zoomNow()) || 1;
  function fit() {
    const w = innerWidth * z, h = innerHeight * z; // the window's real size inside, whatever the zoom is now
    const nz = Math.max(0.5, Math.min(2.5, Math.min(w / BASE_W, h / BASE_H)));
    if (Math.abs(nz - z) < 0.01) return;
    z = nz; window.aero.zoom(z);
  }
  let raf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
  fit();
})();
