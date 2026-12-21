(() => {
  const GAMES = window.NUMERIA_CATALOG || [];
  const Sound = window.NumeriaSound;
  let activeIdx = 0;
  try {
    const savedIdx = Number(sessionStorage.getItem('qed_last_idx'));
    if (Number.isInteger(savedIdx) && savedIdx >= 0 && savedIdx < GAMES.length) {
      activeIdx = savedIdx;
    }
  } catch {}

  const rack = document.getElementById('rack');
  const numbersEl = document.getElementById('numbers');
  const numEl = document.getElementById('num');
  const currentCatEl = document.getElementById('currentCat');
  const currentTitleEl = document.getElementById('currentTitle');
  const launchEl = document.getElementById('launch');
  const bootOverlay = document.getElementById('bootOverlay');
  const bootMiniCart = document.getElementById('bootMiniCart');
  const bootMeta = document.getElementById('bootMeta');
  const bootTitle = document.getElementById('bootTitle');
  const bootBar = document.getElementById('bootBar');

  let isLaunching = false;
  function launchGame(g) {
    if (isLaunching) return;
    isLaunching = true;
    try { sessionStorage.setItem('qed_last_idx', String(activeIdx)); } catch {}
    setTimeout(() => { isLaunching = false; }, 1200);
    try { if (Sound && Sound.playInsert) Sound.playInsert(); } catch {}
    bootMiniCart.style.setProperty('--accent', g.accent);
    bootMiniCart.innerHTML = `<div class="boot-mini-screen">${g.title}</div>`;
    bootMeta.textContent = `Q.E.D CREW / Nº ${g.num} · ${g.cat}`;
    bootTitle.textContent = g.title;
    bootBar.innerHTML = Array.from({ length: 18 }, () => '<span class="boot-seg"></span>').join('');
    bootOverlay.classList.add('active');
    const segs = bootBar.querySelectorAll('.boot-seg');
    segs.forEach((seg, i) => {
      setTimeout(() => seg.classList.add('on'), Math.round((i / 18) * 580));
    });
    setTimeout(() => { window.location.href = g.file; }, 650);
  }
  const panel = document.getElementById('panel');
  const panelTitle = document.getElementById('panelTitle');
  const panelBody = document.getElementById('panelBody');
  const hubUrl = 'https://anmol396.github.io/numeria-games/';

  const cards = [];
  const pills = [];

  function initCarousel() {
    rack.innerHTML = '';
    numbersEl.innerHTML = '';
    GAMES.forEach((g, idx) => {
      const card = document.createElement('div');
      card.className = 'cartridge';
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
      card.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        activeIdx = idx;
        launchGame(GAMES[idx]);
      });
      rack.appendChild(card);
      cards.push(card);

      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'num-pill';
      pill.textContent = g.num;
      pill.addEventListener('click', () => {
        Sound.playSlide();
        activeIdx = idx;
        render();
      });
      numbersEl.appendChild(pill);
      pills.push(pill);
    });
  }

  function render() {
    const n = GAMES.length;
    const half = Math.floor(n / 2);
    cards.forEach((card, idx) => {
      let diff = (idx - activeIdx + n) % n;
      if (diff > half) diff -= n;

      card.classList.toggle('active', diff === 0);
      if (diff === 0) {
        card.style.transform = 'translateX(0) scale(1) rotateY(0deg)';
        card.style.opacity = '1';
        card.style.zIndex = '5';
        card.style.pointerEvents = 'auto';
      } else if (diff === -1) {
        card.style.transform = 'translateX(calc(-1 * var(--step))) scale(0.84) rotateY(14deg)';
        card.style.opacity = '0.72';
        card.style.zIndex = '3';
        card.style.pointerEvents = 'auto';
      } else if (diff === 1) {
        card.style.transform = 'translateX(var(--step)) scale(0.84) rotateY(-14deg)';
        card.style.opacity = '0.72';
        card.style.zIndex = '3';
        card.style.pointerEvents = 'auto';
      } else if (Math.abs(diff) === 2) {
        const sign = diff > 0 ? 1 : -1;
        card.style.transform = `translateX(calc(var(--step) * 1.85 * ${sign})) scale(0.72)`;
        card.style.opacity = '0.4';
        card.style.zIndex = '1';
        card.style.pointerEvents = 'auto';
      } else {
        const sign = diff > 0 ? 1 : -1;
        card.style.transform = `translateX(calc(var(--step) * 2.8 * ${sign})) scale(0.6)`;
        card.style.opacity = '0';
        card.style.zIndex = '0';
        card.style.pointerEvents = 'none';
      }
    });

    pills.forEach((pill, i) => {
      const isAct = i === activeIdx;
      pill.classList.toggle('active', isAct);
      if (isAct) pill.setAttribute('aria-current', 'true');
      else pill.removeAttribute('aria-current');
    });

    const cur = GAMES[activeIdx];
    numEl.textContent = cur.num;
    if (currentCatEl) currentCatEl.textContent = cur.cat;
    currentTitleEl.textContent = cur.title;
    launchEl.href = cur.file;

    const lipEl = document.querySelector('.lip');
    if (lipEl && n > 1) {
      const pct = 5 + (activeIdx / (n - 1)) * 90;
      lipEl.style.setProperty('--dot-pos', `${pct}%`);
    }
  }

  initCarousel();

  let touchStartX = 0;
  const stageEl = document.getElementById('stage');
  if (stageEl) {
    stageEl.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    stageEl.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        const dir = dx < 0 ? 1 : -1;
        Sound.playSlide();
        activeIdx = (activeIdx + dir + GAMES.length) % GAMES.length;
        render(dir);
      }
    }, { passive: true });
  }

  document.getElementById('prevBtn').addEventListener('click', () => { Sound.playSlide(); activeIdx = (activeIdx - 1 + GAMES.length) % GAMES.length; render(-1); });
  document.getElementById('nextBtn').addEventListener('click', () => { Sound.playSlide(); activeIdx = (activeIdx + 1) % GAMES.length; render(1); });
  document.addEventListener('keydown', (e) => {
    if (panel.open) return;
    if (e.key === 'ArrowLeft') { Sound.playSlide(); activeIdx = (activeIdx - 1 + GAMES.length) % GAMES.length; render(-1); }
    if (e.key === 'ArrowRight') { Sound.playSlide(); activeIdx = (activeIdx + 1) % GAMES.length; render(1); }
  });
  launchEl.addEventListener('click', (e) => {
    e.preventDefault();
    launchGame(GAMES[activeIdx]);
  });

  const soundBtn = document.getElementById('soundBtn');
  const splashSoundBtn = document.getElementById('splashSoundBtn');
  const soundIconSvg = (on) => on
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FF5522" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

  function syncSound(on) {
    const html = `${soundIconSvg(on)} <span>${on ? 'Sound on' : 'Sound off'}</span>`;
    soundBtn.innerHTML = html;
    soundBtn.classList.toggle('sound-on', on);
    if (splashSoundBtn) {
      splashSoundBtn.innerHTML = html;
      splashSoundBtn.classList.toggle('sound-on', on);
    }
  }
  syncSound(Sound.isEnabled());
  soundBtn.addEventListener('click', () => syncSound(Sound.toggle()));
  if (splashSoundBtn) splashSoundBtn.addEventListener('click', () => syncSound(Sound.toggle()));

  const startBtn = document.getElementById('startBtn');
  const welcome = document.getElementById('welcome');
  if (welcome && (location.hash === '#games' || location.search.includes('skipIntro=1'))) {
    welcome.style.display = 'none';
  }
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
