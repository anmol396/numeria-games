window.NumeriaSound = (() => {
  const KEY = 'qed_sound_on';
  let ctx = null;
  let enabled = true;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) enabled = saved === 'true';
  } catch {}

  function tone(freq, dur = 0.06, type = 'triangle', vol = 0.06, delay = 0) {
    if (!enabled) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay); osc.stop(ctx.currentTime + delay + dur);
  }
  return {
    isEnabled: () => enabled,
    toggle: () => {
      enabled = !enabled;
      try { localStorage.setItem(KEY, String(enabled)); } catch {}
      if (enabled) tone(660, 0.07);
      return enabled;
    },
    click: () => tone(520, 0.045),
    launch: () => { tone(587, 0.06, 'triangle', 0.07, 0); tone(880, 0.12, 'triangle', 0.07, 0.06); }
  };
})();
