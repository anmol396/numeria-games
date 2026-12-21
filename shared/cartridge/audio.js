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
      comp.threshold.setValueAtTime(-18, ctx.currentTime);
      comp.ratio.setValueAtTime(6, ctx.currentTime);
      master = ctx.createGain();
      master.gain.setValueAtTime(enabled ? 0.55 : 0, ctx.currentTime);
      comp.connect(master);
      master.connect(ctx.destination);
      ctx._comp = comp;
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (master) master.gain.setValueAtTime(enabled ? 0.55 : 0, ctx.currentTime);
    return ctx;
  }

  function unlock() { ensureAudio(); }
  window.addEventListener('pointerdown', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true, passive: true });

  function tone(freq, dur = 0.06, type = 'triangle', vol = 0.35, delay = 0, endFreq = null) {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(c._comp);
    osc.start(t0);
    osc.stop(t0 + dur);
  }

  function playClick() { tone(680, 0.045, 'triangle', 0.35, 0, 420); }
  function playSlide() { tone(480, 0.035, 'sine', 0.28, 0, 560); }
  function playStart() {
    tone(523.25, 0.08, 'square', 0.22, 0);
    tone(659.25, 0.08, 'square', 0.22, 0.075);
    tone(783.99, 0.16, 'square', 0.26, 0.15);
  }
  function playInsert() {
    tone(180, 0.07, 'triangle', 0.45, 0, 95);
    tone(587.33, 0.08, 'triangle', 0.32, 0.06);
    tone(880, 0.15, 'triangle', 0.34, 0.13);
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
