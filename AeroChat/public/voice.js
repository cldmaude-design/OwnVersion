// AeroChat voice calls: 1-on-1, peer-to-peer audio (WebRTC), open mic with a mute button.
// The chat server only relays the call steps (api type 'call', live event 'call');
// the sound itself goes straight between the two PCs. There is no relay (TURN) server,
// so a few strict networks can't connect: the call then ends with a clear note.
window.AeroVoice = function AeroVoice({ api, el, S, toast, tone, makeWindow, openIM, ims, iconEl, lower }) {
  const ICE = [{ urls: 'stun:stun.l.google.com:19302' }];
  const RING_MS = 40000;        // give up on an unanswered call
  const DROP_MS = 8000;         // a dropped connection gets this long to come back
  let call = null;              // the one call at a time

  // ---------- look ----------
  document.head.appendChild(el('style', {}, `
    .vc { display: flex; flex-direction: column; }
    .vc .vc-body { flex: 1; display: flex; align-items: center; gap: 12px; padding: 12px 14px 6px; }
    .vc .vc-who { display: flex; flex-direction: column; min-width: 0; }
    .vc .vc-name { font-weight: 700; font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .vc .vc-state { font-size: 12px; opacity: .85; font-variant-numeric: tabular-nums; }
    .vc .vc-bars { display: flex; gap: 2px; align-items: flex-end; height: 16px; margin-left: auto; }
    .vc .vc-bars i { width: 4px; background: #2e9e4f; image-rendering: pixelated; height: 3px; transition: height .08s steps(3); }
    .vc.off .vc-bars i { background: #8a96a3; }
    .vc .vc-btns { display: flex; gap: 8px; justify-content: center; padding: 6px 10px 12px; }
    .vc .vc-btns .btn { min-width: 84px; }
    .vc.ringing .vc-body .ico { animation: vcshake .5s steps(2) infinite; }
    @keyframes vcshake { 0% { transform: translateX(-1px) } 100% { transform: translateX(1px) } }
    .vc .btn.red { background: linear-gradient(#ff8a80, #d32f2f); color: #fff; border-color: #9a1c1c; }
    .vc .btn.on { filter: saturate(.3) brightness(.92); }
    html.px.hm .vc .btn.red { border-color: #6e1a0e !important; color: #fff !important; text-shadow: 1px 1px 0 #6e1a0e !important;
      background: linear-gradient(#ffc4b8 0 3px, #f58a74 3px 50%, #df5a40 50% 75%, #c4422a 75%) !important; }
    html.px.hm .vc .btn.red:hover { background: linear-gradient(#ffd6cc 0 3px, #f89c88 3px 50%, #e66c52 50% 75%, #cf5038 75%) !important; }
    .vc .vc-dev { display: flex; flex-direction: column; gap: 4px; padding: 0 12px 10px; font-size: 12px; }
    .vc .vc-dev label { display: flex; align-items: center; gap: 6px; }
    .vc .vc-dev label b { width: 18px; text-align: center; font-weight: 400; }
    .vc .vc-dev select { flex: 1; min-width: 0; font-size: 12px; }
    .im-tools .fbtn.vc-call.live { background: #c8f7cf; border-radius: 3px; }
  `));

  // ---------- helpers ----------
  const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const fmt = ms => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const step = (kind, data) => call && api('call', { to: call.name, kind, id: call.id, data }, { quiet: true });
  function note(name, text) {
    const w = ims.get(lower(name));
    if (!w) return;
    w.log.appendChild(el('div', { class: 'note', text: '📞 ' + text }));
    w.log.scrollTop = w.log.scrollHeight;
  }
  function soundsOff() { const p = S.settings && S.settings.prefs; return !p || p.muted; }
  function ringLoop(kind) {
    stopRing();
    const play = kind === 'in'
      ? () => { if (!soundsOff()) { tone([784, 988, 784, 988], { gap: .11, dur: .14, type: 'square', vol: .045 }); setTimeout(() => call && call.ring && tone([784, 988, 784, 988], { gap: .11, dur: .14, type: 'square', vol: .045 }), 600); } }
      : () => { if (!soundsOff()) tone([440, 480], { gap: 0, dur: .9, vol: .03 }); };
    play();
    call.ring = setInterval(play, kind === 'in' ? 2600 : 3000);
  }
  function stopRing() { if (call && call.ring) { clearInterval(call.ring); call.ring = null; } }
  function markButtons() {
    for (const [k, w] of ims) {
      const b = w.el.querySelector('.vc-call');
      if (b) b.classList.toggle('live', !!call && call.peer === k);
    }
  }

  // ---------- the call window ----------
  function drawWindow() {
    const c = call;
    const { el: w } = makeWindow('voicecall', { title: `Call with ${c.name}`, width: 320, height: 236, x: innerWidth - 330, y: 70, onClose: () => { if (call === c && !c.ending) hangUp(); } });
    w.classList.add('vc');
    w.querySelectorAll('.vc-body, .vc-btns, .vc-dev').forEach(n => n.remove());
    const p = S.online.get(c.peer);
    const state = el('span', { class: 'vc-state' });
    const bars = el('span', { class: 'vc-bars', title: 'Their voice' }, ...[0, 1, 2, 3, 4].map(() => el('i')));
    const ic = iconEl(p ? p.icon : S.iconCache[c.peer], c.name, 40); ic.classList.add('ico');
    const body = el('div', { class: 'vc-body' }, ic, el('div', { class: 'vc-who' }, el('span', { class: 'vc-name', text: c.name }), state), bars);
    const btns = el('div', { class: 'vc-btns' });
    const micSel = el('select', { title: 'Microphone', onchange: () => pickMic(micSel.value) });
    const spkSel = el('select', { title: 'Speaker', onchange: () => pickSpeaker(spkSel.value) });
    const dev = el('div', { class: 'vc-dev' },
      el('label', {}, el('b', { text: '🎤' }), micSel),
      el('label', {}, el('b', { text: '🔊' }), spkSel));
    w.append(body, btns, dev);
    c.ui = { w, state, bars, btns, micSel, spkSel };
    fillDevices();
    drawState();
  }
  function drawState() {
    const c = call; if (!c || !c.ui) return;
    const { w, state, btns } = c.ui;
    w.classList.toggle('ringing', c.state === 'in');
    w.classList.toggle('off', c.muted);
    state.textContent = { out: 'Calling…', in: 'is calling you…', connecting: 'Connecting…', live: (c.muted ? '🔇 Muted · ' : '🎤 ') + fmt(Date.now() - c.liveAt) }[c.state];
    btns.innerHTML = '';
    if (c.state === 'in') {
      btns.append(el('button', { class: 'btn small green', text: '📞 Answer', onclick: answer }),
        el('button', { class: 'btn small red', text: 'Decline', onclick: decline }));
    } else {
      if (c.state !== 'out') btns.append(el('button', { class: 'btn small silver' + (c.muted ? ' on' : ''), text: c.muted ? '🎤 Unmute' : '🔇 Mute', onclick: toggleMute }));
      btns.append(el('button', { class: 'btn small red', text: c.state === 'out' ? 'Cancel' : 'Hang Up', onclick: hangUp }));
    }
  }

  // ---------- microphone + connection ----------
  // ---------- chosen devices (kept on this computer) ----------
  const MIC_KEY = 'aeroMic', SPK_KEY = 'aeroSpeaker';
  const saved = k => { try { return localStorage.getItem(k) || 'default'; } catch { return 'default'; } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
  async function fillDevices() {
    const c = call; if (!c || !c.ui || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    let list = [];
    try { list = await navigator.mediaDevices.enumerateDevices(); } catch { return; }
    if (call !== c) return;
    const fill = (sel, kind, key, word) => {
      const ds = list.filter(d => d.kind === kind);
      const want = saved(key);
      sel.innerHTML = '';
      if (!ds.some(d => d.deviceId === 'default')) sel.appendChild(el('option', { value: 'default', text: 'Windows default' }));
      ds.forEach((d, i) => sel.appendChild(el('option', { value: d.deviceId, text: d.deviceId === 'default' ? 'Windows default' + (d.label ? ' (' + d.label.replace(/^Default - /, '') + ')' : '') : d.label || `${word} ${i + 1}` })));
      sel.value = [...sel.options].some(o => o.value === want) ? want : 'default';
    };
    fill(c.ui.micSel, 'audioinput', MIC_KEY, 'Microphone');
    fill(c.ui.spkSel, 'audiooutput', SPK_KEY, 'Speaker');
    if (typeof HTMLMediaElement.prototype.setSinkId !== 'function') c.ui.spkSel.disabled = true;
  }
  if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener('devicechange', () => fillDevices());
  async function pickMic(id) {
    keep(MIC_KEY, id);
    const c = call; if (!c || !c.mic) return; // not on a call yet: used when the call starts
    const fresh = await getMic(id); if (!fresh) return;
    if (call !== c) { fresh.getTracks().forEach(t => t.stop()); return; }
    const track = fresh.getAudioTracks()[0];
    track.enabled = !c.muted;
    const sender = c.pc && c.pc.getSenders().find(x => x.track && x.track.kind === 'audio');
    if (sender) await sender.replaceTrack(track).catch(() => toast('Couldn’t switch the microphone.', { err: true }));
    c.mic.getTracks().forEach(t => t.stop());
    c.mic = fresh;
    toast('Microphone switched.');
  }
  async function pickSpeaker(id) {
    keep(SPK_KEY, id);
    const c = call; if (!c || !c.audio) return; // set when their voice arrives
    await useSpeaker(c.audio, id);
  }
  async function useSpeaker(audio, id) {
    if (typeof audio.setSinkId !== 'function') return;
    try { await audio.setSinkId(id === 'default' ? '' : id); }
    catch { toast('Couldn’t use that speaker, so the Windows default is playing.', { err: true, ms: 5000 }); }
  }
  async function getMic(id) {
    const want = id || saved(MIC_KEY);
    const base = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    try {
      if (want !== 'default') {
        try { return await navigator.mediaDevices.getUserMedia({ audio: { ...base, deviceId: { exact: want } }, video: false }); }
        catch (e) { if (e && e.name === 'NotAllowedError') throw e; /* unplugged: fall back to the default */ }
      }
      return await navigator.mediaDevices.getUserMedia({ audio: base, video: false });
    } catch (e) {
      toast(e && e.name === 'NotAllowedError' ? 'AeroChat isn’t allowed to use your microphone. Check Windows Settings › Privacy › Microphone.' : 'No microphone was found.', { err: true, ms: 6000 });
      return null;
    }
  }
  function makePeer() {
    const c = call;
    const pc = c.pc = new RTCPeerConnection({ iceServers: ICE });
    c.mic.getTracks().forEach(t => pc.addTrack(t, c.mic));
    pc.onicecandidate = e => { if (e.candidate && call === c) step('ice', e.candidate.toJSON()); };
    pc.ontrack = e => {
      if (!c.audio) { c.audio = new Audio(); c.audio.autoplay = true; useSpeaker(c.audio, saved(SPK_KEY)); }
      c.audio.srcObject = e.streams[0] || new MediaStream([e.track]);
      c.audio.play().catch(() => {});
      meter(e.streams[0] || new MediaStream([e.track]));
    };
    pc.onconnectionstatechange = () => {
      if (call !== c) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        clearTimeout(c.dropT); c.dropT = null;
        if (c.state !== 'live') { c.state = 'live'; c.liveAt = Date.now(); c.tick = setInterval(drawState, 1000); note(c.name, 'Call started'); drawState(); }
      } else if (st === 'failed') {
        finish(c.state === 'live' ? 'Call dropped' : 'Couldn’t connect the call. A network or firewall may be blocking it.', true);
      } else if (st === 'disconnected' && !c.dropT) {
        c.dropT = setTimeout(() => { if (call === c && pc.connectionState !== 'connected') finish('Call dropped', true); }, DROP_MS);
      }
    };
    return pc;
  }
  function meter(stream) {
    const c = call;
    try {
      const ctx = c.meterCtx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume().catch(() => {});
      const an = ctx.createAnalyser(); an.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      c.meterT = setInterval(() => {
        if (!c.ui) return;
        an.getByteTimeDomainData(buf);
        let peak = 0; for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
        const lvl = Math.min(5, Math.round(peak / 14));
        [...c.ui.bars.children].forEach((b, i) => { b.style.height = (i < lvl ? 4 + i * 3 : 3) + 'px'; });
      }, 120);
    } catch { /* no meter, the call still works */ }
  }
  async function addIce(cand) {
    const c = call;
    if (!c.pc || !c.pc.remoteDescription) { (c.pendingIce = c.pendingIce || []).push(cand); return; }
    try { await c.pc.addIceCandidate(cand); } catch { /* stale candidate */ }
  }
  async function flushIce() {
    const c = call, list = c.pendingIce || []; c.pendingIce = [];
    for (const cand of list) { try { await c.pc.addIceCandidate(cand); } catch { /* stale */ } }
  }

  // ---------- actions ----------
  async function start(name) {
    if (call) { toast(call.peer === lower(name) ? 'You’re already on a call with them.' : 'Hang up your current call first.'); return; }
    if (!window.RTCPeerConnection || !navigator.mediaDevices) { toast('Voice calls don’t work here.', { err: true }); return; }
    const c = call = { id: newId(), peer: lower(name), name, state: 'out', role: 'caller' };
    drawWindow(); markButtons();
    const mic = await getMic();
    if (call !== c) { if (mic) mic.getTracks().forEach(t => t.stop()); return; }
    if (!mic) return finish(null);
    c.mic = mic;
    fillDevices(); // names show once the mic is allowed
    const r = await api('call', { to: name, kind: 'ring', id: c.id });
    if (call !== c) return;
    if (!r.ok) return finish(null);
    note(name, `Calling ${name}…`);
    ringLoop('out');
    c.giveUp = setTimeout(() => { if (call === c && c.state === 'out') { step('hangup'); finish('No answer'); } }, RING_MS);
  }
  async function answer() {
    const c = call; if (!c || c.state !== 'in') return;
    stopRing(); c.state = 'connecting'; drawState();
    const mic = await getMic();
    if (call !== c) { if (mic) mic.getTracks().forEach(t => t.stop()); return; }
    if (!mic) { step('decline'); return finish('Missed call: no microphone'); }
    c.mic = mic;
    fillDevices(); // names show once the mic is allowed
    makePeer();
    step('accept');
  }
  function decline() { if (!call) return; step('decline'); finish('Declined the call'); }
  function hangUp() { if (!call) return; step('hangup'); finish(call.state === 'live' ? 'Call ended · ' + fmt(Date.now() - call.liveAt) : 'Call cancelled'); }
  function toggleMute() {
    const c = call; if (!c || !c.mic) return;
    c.muted = !c.muted;
    c.mic.getAudioTracks().forEach(t => { t.enabled = !c.muted; });
    drawState();
  }
  function finish(text, err) {
    const c = call; if (!c) return;
    c.ending = true;
    call = null;
    clearInterval(c.ring); clearInterval(c.tick); clearInterval(c.meterT); clearTimeout(c.giveUp); clearTimeout(c.dropT);
    if (c.mic) c.mic.getTracks().forEach(t => t.stop());
    if (c.pc) { try { c.pc.close(); } catch { /* closed */ } }
    if (c.audio) { c.audio.srcObject = null; }
    if (c.meterCtx) c.meterCtx.close().catch(() => {});
    if (c.ui) c.ui.w.close();
    if (text) { note(c.name, text); if (err) toast(text, { err: true, ms: 6000 }); }
    if (text && !err && c.state === 'out') tone([480, 360], { gap: .2, dur: .25, type: 'triangle', vol: .06 });
    markButtons();
  }

  // ---------- steps from the other side ----------
  async function onSignal(d) {
    const from = lower(d.from);
    if (d.kind === 'ring') {
      if (call && call.peer === from && call.state === 'out' && call.mic) {
        // We called each other at the same moment: the name later in the alphabet gives way.
        if (lower(S.me.name) < from) return;
        const mine = call.id;
        api('call', { to: d.from, kind: 'hangup', id: mine }, { quiet: true });
        call.ending = true; const old = call; call = null;
        clearInterval(old.ring); clearTimeout(old.giveUp);
        if (old.ui) old.ui.w.close();
        call = { id: d.id, peer: from, name: d.from, state: 'in', role: 'callee', mic: old.mic };
        drawWindow(); markButtons();
        call.state = 'connecting'; drawState();
        makePeer(); step('accept');
        return;
      }
      if (call) { api('call', { to: d.from, kind: 'busy', id: d.id }, { quiet: true }); note(d.from, `Missed call from ${d.from} (you were on another call)`); return; }
      call = { id: d.id, peer: from, name: d.from, state: 'in', role: 'callee' };
      openIM(d.from);
      note(d.from, `${d.from} is calling…`);
      drawWindow(); markButtons();
      ringLoop('in');
      if (window.aero) window.aero.notify('im', d.from, 'is calling you on AeroChat');
      const c = call;
      c.giveUp = setTimeout(() => { if (call === c && c.state === 'in') finish(`Missed call from ${d.from}`); }, RING_MS + 5000);
      return;
    }
    const c = call;
    if (!c || c.peer !== from || c.id !== d.id) return;
    switch (d.kind) {
      case 'accept': {
        if (c.state !== 'out') return;
        stopRing(); clearTimeout(c.giveUp);
        c.state = 'connecting'; drawState();
        const pc = makePeer();
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        if (call === c) step('offer', { type: offer.type, sdp: offer.sdp });
        return;
      }
      case 'offer': {
        if (!c.pc) return;
        await c.pc.setRemoteDescription(d.data);
        await flushIce();
        const ans = await c.pc.createAnswer();
        await c.pc.setLocalDescription(ans);
        if (call === c) step('answer', { type: ans.type, sdp: ans.sdp });
        return;
      }
      case 'answer': {
        if (!c.pc) return;
        await c.pc.setRemoteDescription(d.data);
        await flushIce();
        return;
      }
      case 'ice': return addIce(d.data);
      case 'decline': return finish(`${c.name} declined the call`);
      case 'busy': return finish(`${c.name} is on another call`);
      case 'hangup': return finish(c.state === 'live' ? 'Call ended · ' + fmt(Date.now() - c.liveAt) : c.state === 'in' ? `Missed call from ${c.name}` : `${c.name} hung up`);
    }
  }

  // Leaving the page (quit, reload, sign-off) ends the call on both sides.
  addEventListener('pagehide', () => {
    if (!call || !S.session) return;
    try { fetch('/api', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ s: S.session, type: 'call', to: call.name, kind: 'hangup', id: call.id }) }); } catch { /* leaving anyway */ }
  });

  return {
    onSignal: d => { onSignal(d).catch(() => { if (call) { step('hangup'); finish('The call hit a problem and ended.', true); } }); },
    start,
    end: () => { if (call) hangUp(); },
    button(name) {
      const b = el('button', { class: 'fbtn vc-call', title: 'Voice call', text: '📞', onclick: () => start(name) });
      if (call && call.peer === lower(name)) b.classList.add('live');
      return b;
    },
    async bytesIn() { // for tests: audio bytes received so far
      if (!call || !call.pc) return 0;
      let n = 0; (await call.pc.getStats()).forEach(r => { if (r.type === 'inbound-rtp' && r.kind === 'audio') n += r.bytesReceived || 0; });
      return n;
    },
    get active() { return call ? { name: call.name, state: call.state, muted: !!call.muted } : null; },
  };
};
