// The same link also works when a visitor arrived via a printed QR code.
(() => {
  const id = document.currentScript?.dataset.num;
  const exit = document.querySelector('.back-hub');
  if (!exit || !/^0[1-9]$/.test(id)) return;
  exit.href = 'index.html?game=' + id + '#games';
  document.documentElement.dataset.game = id;
  const label = document.createElement("span");
  label.className = "game-label";
  label.textContent = id + " · " + (document.querySelector(".nameplate")?.textContent.trim() || document.title);
  exit.after(label);
})();
