(() => {
  const GAMES = window.NUMERIA_CATALOG || [];
  const Sound = window.NumeriaSound;
  let activeIdx = 0;

  const rack = document.getElementById('rack');
  const numbersEl = document.getElementById('numbers');
  const numEl = document.getElementById('num');
  const currentTitleEl = document.getElementById('currentTitle');
  const launchEl = document.getElementById('launch');
  const panel = document.getElementById('panel');
  const panelTitle = document.getElementById('panelTitle');
  const panelBody = document.getElementById('panelBody');
  const hubUrl = 'https://anmol396.github.io/numeria-games/';

  function render() {
    rack.innerHTML = '';
    numbersEl.innerHTML = '';
    [-2, -1, 0, 1, 2].forEach((offset) => {
      const idx = (activeIdx + offset + GAMES.length) % GAMES.length;
      const g = GAMES[idx];
      const card = document.createElement('div');
      card.className = 'cartridge' + (offset === 0 ? ' active' : Math.abs(offset) === 2 ? ' far' : '') + (offset > 0 ? ' right' : '');
      card.style.setProperty('--accent', g.accent);
      card.innerHTML = `
        <div class="cart-head-row">
          <div class="cart-vents"><span></span><span></span><span></span></div>
          <div class="cart-plate">Q.E.D CREW</div>
          <div class="cart-vents"><span></span><span></span><span></span></div>
        </div>
        <div class="cart-screen" data-art="${g.art}">
          <h2>${g.title}</h2>
          <div class="cart-strip"><span>Nº ${g.num}</span><span>${g.cat}</span></div>
        </div>
        <div class="cart-foot-row">
          <span class="cart-screw"></span>
          <div class="cart-slits"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <span class="cart-screw"></span>
        </div>
      `;
      card.addEventListener('click', () => {
        if (offset === 0) { Sound.launch(); window.location.href = g.file; }
        else { Sound.click(); activeIdx = idx; render(); }
      });
      rack.appendChild(card);
    });

    GAMES.forEach((g, i) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'num-pill' + (i === activeIdx ? ' active' : '');
      pill.textContent = g.num;
      pill.addEventListener('click', () => { Sound.click(); activeIdx = i; render(); });
      numbersEl.appendChild(pill);
    });

    const cur = GAMES[activeIdx];
    numEl.textContent = cur.num;
    currentTitleEl.textContent = cur.title;
    launchEl.href = cur.file;
  }

  document.getElementById('prevBtn').addEventListener('click', () => { Sound.playSlide(); activeIdx = (activeIdx - 1 + GAMES.length) % GAMES.length; render(); });
  document.getElementById('nextBtn').addEventListener('click', () => { Sound.playSlide(); activeIdx = (activeIdx + 1) % GAMES.length; render(); });
  document.addEventListener('keydown', (e) => {
    if (panel.open) return;
    if (e.key === 'ArrowLeft') { Sound.playSlide(); activeIdx = (activeIdx - 1 + GAMES.length) % GAMES.length; render(); }
    if (e.key === 'ArrowRight') { Sound.playSlide(); activeIdx = (activeIdx + 1) % GAMES.length; render(); }
  });
  launchEl.addEventListener('click', () => Sound.playInsert());

  const soundBtn = document.getElementById('soundBtn');
  const splashSoundBtn = document.getElementById('splashSoundBtn');
  function syncSound(on) {
    const txt = on ? '🔊 Sound on' : '🔇 Sound off';
    soundBtn.textContent = txt;
    soundBtn.classList.toggle('sound-on', on);
    if (splashSoundBtn) {
      splashSoundBtn.textContent = txt;
      splashSoundBtn.classList.toggle('sound-on', on);
    }
  }
  syncSound(Sound.isEnabled());
  soundBtn.addEventListener('click', () => syncSound(Sound.toggle()));
  if (splashSoundBtn) splashSoundBtn.addEventListener('click', () => syncSound(Sound.toggle()));

  const startBtn = document.getElementById('startBtn');
  const welcome = document.getElementById('welcome');
  if (startBtn && welcome) {
    startBtn.addEventListener('click', () => {
      Sound.playStart();
      welcome.classList.add('hide');
      setTimeout(() => { welcome.style.display = 'none'; }, 400);
    });
  }

  document.getElementById('allBtn').addEventListener('click', () => {
    Sound.click();
    panelTitle.textContent = 'All games';
    panelBody.innerHTML = `<input class="search-input" id="gameSearch" type="search" placeholder="Game, topic or number" /><div id="gamesList"></div>`;
    const listEl = document.getElementById('gamesList');
    const drawList = (q = '') => {
      const t = q.trim().toLowerCase();
      listEl.innerHTML = GAMES.filter(g => !t || g.title.toLowerCase().includes(t) || g.cat.toLowerCase().includes(t) || g.desc.toLowerCase().includes(t) || g.num.includes(t))
        .map(g => `
          <a class="game-list-item" href="${g.file}">
            <span class="game-thumb" style="--accent:${g.accent};">${g.art}</span>
            <div><strong>${g.num} · ${g.title}</strong><small>${g.cat} — ${g.desc}</small></div>
          </a>
        `).join('');
    };
    drawList();
    document.getElementById('gameSearch').addEventListener('input', (e) => drawList(e.target.value));
    panel.showModal();
  });

  function openQr(url, title, src) {
    Sound.click();
    panelTitle.textContent = title;
    panelBody.innerHTML = `
      <div style="text-align:center;">
        <img class="modal-qr" src="${src}" alt="QR code for ${url}" />
        <div class="modal-url">${url}</div>
        <div style="display:flex;gap:8px;justify-content:center;">
          <button class="key qr-btn" id="copyUrlBtn" type="button">Copy Link</button>
          <a class="key qr-btn" href="${src}" download="${src.split('/').pop()}">Download PNG</a>
        </div>
      </div>
    `;
    document.getElementById('copyUrlBtn').addEventListener('click', async () => {
      Sound.click();
      try { await navigator.clipboard.writeText(url); document.getElementById('copyUrlBtn').textContent = 'Copied!'; } catch {}
    });
    panel.showModal();
  }

  document.getElementById('qrBtn').addEventListener('click', () => openQr(hubUrl, 'Scan to Play — Hub', 'qr/numeria-games-qr.png'));
  document.getElementById('activeQrBtn').addEventListener('click', () => {
    const g = GAMES[activeIdx];
    openQr(hubUrl + g.file, `Scan to Play — ${g.title}`, 'qr/' + g.file.replace('.html', '.png'));
  });

  render();
})();
