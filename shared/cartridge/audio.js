window.NumeriaSound = (() => {
  const KEY = 'qed_sound_on';
  let ctx = null;
  let master = null;
  let enabled = true;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) enabled = saved === 'true';
  } catch {}

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, ctx.currentTime);
      comp.ratio.setValueAtTime(4, ctx.currentTime);
      master = ctx.createGain();
      master.gain.setValueAtTime(enabled ? 0.5 : 0, ctx.currentTime);
      comp.connect(master);
      master.connect(ctx.destination);
      ctx._comp = comp;
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (master) master.gain.setValueAtTime(enabled ? 0.5 : 0, ctx.currentTime);
    return ctx;
  }

  function unlock() { ensureAudio(); }
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true, passive: true });

  function noiseBurst(c, dur, freq, q, vol, delay = 0) {
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, c.currentTime + delay);
    bp.Q.setValueAtTime(q, c.currentTime + delay);
    const g = c.createGain();
    const t0 = c.currentTime + delay;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(bp); bp.connect(g); g.connect(c._comp);
    src.start(t0); src.stop(t0 + dur);
  }

  function playClick() {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    noiseBurst(c, 0.02, 1800, 1.8, 0.25);
    const t0 = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, t0);
    osc.frequency.exponentialRampToValueAtTime(55, t0 + 0.025);
    g.gain.setValueAtTime(0.28, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.028);
    osc.connect(g); g.connect(c._comp);
    osc.start(t0); osc.stop(t0 + 0.03);
  }

  function playSlide() {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, t0);
    osc.frequency.exponentialRampToValueAtTime(160, t0 + 0.03);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t0);
    g.gain.setValueAtTime(0.22, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.032);
    osc.connect(lp); lp.connect(g); g.connect(c._comp);
    osc.start(t0); osc.stop(t0 + 0.035);
  }

  function playStart() {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1200, t0);
    lp.connect(c._comp);
    [[196, 'sine', 0.24], [293.66, 'triangle', 0.16]].forEach(([freq, type, vol]) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.35);
      osc.connect(g); g.connect(lp);
      osc.start(t0); osc.stop(t0 + 0.36);
    });
  }

  function playInsert() {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, t0);
    osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.07);
    g.gain.setValueAtTime(0.42, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
    osc.connect(g); g.connect(c._comp);
    osc.start(t0); osc.stop(t0 + 0.085);
    noiseBurst(c, 0.018, 2200, 1.5, 0.28, 0.03);
  }

  return {
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      try { localStorage.setItem(KEY, String(enabled)); } catch {}
      ensureAudio();
      if (enabled) playClick();
      return enabled;
    },
    playClick,
    playSlide,
    playStart,
    playInsert,
    click: playClick,
    launch: playInsert
  };
})();
