(() => {
  if (document.querySelector('.numeria-topbar')) return;

  let ctx = null;
  let soundOn = true;

  function playClick(freq = 520, dur = 0.045) {
    if (!soundOn) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  const bar = document.createElement('div');
  bar.className = 'numeria-topbar';
  bar.innerHTML = `
    <a class="numeria-topbar-brand" href="index.html">NUMERIA<span></span></a>
    <div class="numeria-topbar-actions">
      <a class="numeria-pill" href="index.html">← All Games</a>
      <button type="button" class="numeria-pill active" id="numeriaSoundBtn" aria-pressed="true">🔊 Sound On</button>
    </div>
  `;
  document.body.prepend(bar);

  const soundBtn = document.getElementById('numeriaSoundBtn');
  soundBtn.addEventListener('click', () => {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '🔊 Sound On' : '🔇 Sound Off';
    soundBtn.classList.toggle('active', soundOn);
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    if (soundOn) playClick(660, 0.06);
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a') && e.target !== soundBtn) {
      playClick(520, 0.04);
    }
  });
})();
