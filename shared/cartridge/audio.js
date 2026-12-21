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
      comp.threshold.setValueAtTime(-12, ctx.currentTime);
      comp.ratio.setValueAtTime(6, ctx.currentTime);
      master = ctx.createGain();
      master.gain.setValueAtTime(enabled ? 0.85 : 0, ctx.currentTime);
      comp.connect(master);
      master.connect(ctx.destination);
      ctx._comp = comp;
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (master) master.gain.setValueAtTime(enabled ? 0.85 : 0, ctx.currentTime);
    return ctx;
  }

  function tone(freq, dur = 0.05, type = 'square', vol = 0.5, delay = 0, endFreq = null) {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(c._comp);
    osc.start(t0);
    osc.stop(t0 + dur);
  }

  function playClick() {
    tone(680, 0.045, 'square', 0.28, 0, 920);
    tone(680, 0.045, 'triangle', 0.32, 0, 920);
  }

  function playSlide() {
    tone(420, 0.055, 'triangle', 0.5, 0, 540);
  }

  function playStart() {
    [523, 659, 784, 1046].forEach((f, i) => {
      tone(f, 0.065, 'square', 0.35, i * 0.065);
    });
  }

  function playInsert() {
    tone(110, 0.09, 'triangle', 0.65, 0, 40);
    tone(987.77, 0.09, 'square', 0.35, 0.16);
    tone(1318.51, 0.26, 'square', 0.4, 0.25);
  }

  function playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 0.11, 'triangle', 0.45, i * 0.08);
    });
  }

  function playError() {
    tone(190, 0.16, 'sawtooth', 0.35, 0, 110);
  }

  window.addEventListener('pointerdown', (e) => {
    ensureAudio();
    const btn = e.target && e.target.closest ? e.target.closest('button, .key') : null;
    if (btn && !btn.hasAttribute('data-sfx')) {
      playClick();
    }
  }, { passive: true });

  window.addEventListener('keydown', () => { ensureAudio(); }, { once: true, passive: true });

  // Inject "← All games" top bar on individual game pages
  if (!document.getElementById('rack') && !document.querySelector('.hub-top-bar')) {
    const injectBack = () => {
      if (document.getElementById('rack') || document.querySelector('.hub-top-bar')) return;
      const style = document.createElement('style');
      style.textContent = `body{font-family:'Rajdhani',system-ui,sans-serif !important;display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:flex-start !important;padding-top:max(8px,env(safe-area-inset-top)) !important;}.hub-top-bar{width:100%;max-width:640px;display:flex;align-items:center;justify-content:flex-start;padding:10px 14px 8px;box-sizing:border-box;flex-shrink:0;position:relative;z-index:50;}.back-hub{display:inline-flex;align-items:center;gap:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;font-weight:800;color:#131616;text-decoration:none;background:rgba(255,255,255,0.92);border:1.5px solid #c8cac4;border-radius:99px;padding:6px 14px;box-shadow:0 2px 6px rgba(0,0,0,0.08);}`;
      document.head.appendChild(style);
      const bar = document.createElement('div');
      bar.className = 'hub-top-bar';
      bar.innerHTML = `<a class="back-hub" href="index.html#games">← All games</a>`;
      document.body.prepend(bar);
    };
    if (document.body) injectBack();
    else window.addEventListener('DOMContentLoaded', injectBack, { once: true });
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
    playWin,
    playError,
    click: playClick,
    launch: playInsert
  };
})();
