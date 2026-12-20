// ChrisChat UI mod: the new-room button says "Create" instead of "Go".
(() => {
  const fix = () => {
    const b = document.querySelector('#newRoom button:not(#lockBtn)');
    if (b && b.textContent !== 'Create') b.textContent = 'Create';
  };
  fix();
  if (!window.__ccCreateMod) {
    window.__ccCreateMod = new MutationObserver(fix);
    window.__ccCreateMod.observe(document.body, { childList: true, subtree: true });
  }
})();
