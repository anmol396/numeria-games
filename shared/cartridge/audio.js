
window.NumeriaSound = (() => {
  'use strict';

  const KEY = 'qed_sound_on';

  let ctx = null;
  let master = null;
  let compressor = null;
  let enabled = true;
  let unlocked = false;

  try {
    const saved = localStorage.getItem(KEY);
    if (saved !== null) enabled = saved === 'true';
  } catch (_) {}

  // Initialize audio engine
  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;

    if (!AC) return null;

    if (!ctx) {
      ctx = new AC();

      compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 12;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.15;

      master = ctx.createGain();
      master.gain.value = enabled ? 0.55 : 0;

      compressor.connect(master);
      master.connect(ctx.destination);
    }

    return ctx;
  }

  // Unlock audio after a user interaction
  async function unlock() {
    const c = ensureAudio();
    if (!c) return;

    try {
      if (c.state !== 'running') {
        await c.resume();
      }

      unlocked = c.state === 'running';
    } catch (err) {
      console.warn('Audio unlock failed:', err);
    }
  }

  // Browser audio unlock events
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('click', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  function whenReady(fn) {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => fn(c)).catch(() => {});
    } else {
      fn(c);
    }
  }

  // Master sound control
  function updateVolume() {
    if (!master || !ctx) return;

    const target = enabled ? 0.55 : 0;

    master.gain.setTargetAtTime(
      target,
      ctx.currentTime,
      0.015
    );
  }

  // Universal sound generator
  function playTone(
    freq,
    endFreq,
    duration,
    type = 'square',
    volume = 0.15,
    delay = 0
  ) {
    if (!enabled) return;

    const c = ensureAudio();
    if (!c) return;

    if (c.state !== 'running') {
      // Do not attempt to bypass browser autoplay restrictions.
      return;
    }

    const start = c.currentTime + delay;
    const end = start + duration;

    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = type;

    osc.frequency.setValueAtTime(freq, start);

    if (endFreq !== freq && endFreq > 0 && freq > 0) {
      osc.frequency.exponentialRampToValueAtTime(
        endFreq,
        end
      );
    }

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, end);

    osc.connect(gain);
    gain.connect(compressor);

    osc.start(start);
    osc.stop(end + 0.01);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  // BUTTON SOUNDS
  function playClick() {
  if (!enabled) return;

  const c = ensureAudio();
  if (!c || c.state !== 'running') return;

  const now = c.currentTime;

  // Soft, rounded tap
  const osc = c.createOscillator();
  const gain = c.createGain();

  osc.type = 'sine';

  osc.frequency.setValueAtTime(620, now);
  osc.frequency.exponentialRampToValueAtTime(360, now + 0.055);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  osc.connect(gain);
  gain.connect(compressor);

  osc.start(now);
  osc.stop(now + 0.07);

  osc.onended = () => {
    osc.disconnect();
    gain.disconnect();
  };
}

  function playTap() {
    playTone(880, 640, 0.045, 'square', 0.12);
    playTone(880, 640, 0.045, 'square', 0.12);
  }

  // KEYPAD
  function playKey() {
    playTone(660, 880, 0.055, 'square', 0.13);
  }

  function playDelete() {
    playTone(480, 580, 0.091, 'square', 0.15);
  }

  // INTERFACE
  function playSlide() {
    if (!enabled) return;
    const c = ensureAudio();
    if (!c) return;
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const lp = c.createBiquadFilter();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, t0);
    osc.frequency.exponentialRampToValueAtTime(240, t0 + 0.08);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, t0);
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.38, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
    osc.connect(lp);
    lp.connect(g);
    g.connect(c._comp || c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.085);
  }

  function playStart() {
    whenReady(() => {
      playTone(523.25, 523.25, 0.08, 'square', 0.15, 0);
      playTone(659.25, 659.25, 0.08, 'square', 0.15, 0.075);
      playTone(783.99, 783.99, 0.16, 'square', 0.18, 0.15);
    });
  }

  function playInsert() {
    whenReady(() => {
      playTone(180, 95, 0.07, 'triangle', 0.22);
      playTone(587.33, 587.33, 0.08, 'triangle', 0.18, 0.06);
      playTone(880, 880, 0.15, 'triangle', 0.20, 0.13);
    });
  }

  // GAME FEEDBACK
  function playError() {
    playTone(392, 392, 0.07, 'square', 0.12);
    playTone(294, 294, 0.07, 'square', 0.12, 0.09);
    playTone(196, 196, 0.13, 'square', 0.14, 0.18);
  }

  function playSuccess() {
    playTone(523.25, 523.25, 0.12, 'square', 0.15, 0);
    playTone(659.25, 659.25, 0.12, 'square', 0.15, 0.12);
    playTone(783.99, 783.99, 0.20, 'square', 0.17, 0.24);
  }

  function playVictory() {
    [523, 659, 784, 1047].forEach((freq, i) => {
      playTone(freq, freq, 0.22, 'square', 0.16, i * 0.13);
    });
  }

  function playHint() {
    playTone(440, 330, 0.09, 'triangle', 0.13);
    playTone(330, 220, 0.12, 'triangle', 0.11, 0.10);
  }

  // SETTINGS
  function toggle() {
    enabled = !enabled;

    try {
      localStorage.setItem(KEY, String(enabled));
    } catch (_) {}

    ensureAudio();
    updateVolume();

    if (enabled) {
      unlock().then(() => playClick());
    }

    return enabled;
  }

  return {
    isEnabled: () => enabled,
    isUnlocked: () => unlocked,
    unlock,
    toggle,

    playClick,
    playSlide,
    playStart,
    playInsert,

    click: playClick,
    launch: playInsert,

    tap: playTap,
    key: playKey,
    delete: playDelete,
    error: playError,
    success: playSuccess,
    victory: playVictory,
    hint: playHint
  };
  // Compact mobile & zero-overflow layout on game pages
  if (!document.getElementById('rack')) {
    const addCompactCss = () => {
      if (document.getElementById('rack') || document.getElementById('qedCompactCss')) return;
      const st = document.createElement('style');
      st.id = 'qedCompactCss';
      st.textContent = `html,body{max-width:100%;overflow-x:hidden;}img,svg,canvas,.app-shell,.cartridge{max-width:100%;box-sizing:border-box;}@media(max-width:720px){body{padding-left:8px !important;padding-right:8px !important;}.hub-top-bar{padding:6px 8px !important;}.cartridge{padding:10px 12px 12px !important;}.screen-stage,.pink-stage{padding:14px 12px !important;min-height:0 !important;}}`;
      document.head.appendChild(st);
    };
    if (document.head) addCompactCss();
    else window.addEventListener('DOMContentLoaded', addCompactCss, { once: true });
  }

  // Auto-play win/error feedback on game status/modal state changes
  if (!document.getElementById('rack') && typeof MutationObserver !== 'undefined') {
    const watchFeedback = () => {
      let lastWin = 0, lastErr = 0;
      const obs = new MutationObserver((muts) => {
        const now = Date.now();
        for (const m of muts) {
          const el = m.target;
          if (!el || !el.classList) continue;
          if ((el.classList.contains('win') || el.classList.contains('result-success') || (el.id === 'screenWin' && el.classList.contains('active')) || (el.id === 'clearModal' && el.classList.contains('open'))) && now - lastWin > 400) {
            lastWin = now;
            playWin();
          } else if ((el.classList.contains('err') || el.classList.contains('result-fail')) && now - lastErr > 400) {
            lastErr = now;
            playError();
          }
        }
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    };
    if (document.body) watchFeedback();
    else window.addEventListener('DOMContentLoaded', watchFeedback, { once: true });
  }
})();
