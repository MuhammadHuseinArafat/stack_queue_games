(function () {
  'use strict';

  const defaultProgress = {
    game1: { completed: false, score: 0, maxScore: 3 },
    game2: { completed: false, score: 0, maxScore: 0 },
    game3: { completed: false, score: 0, maxScore: 0 },
    game4: { completed: false, score: 0, maxScore: 10 }
  };

  const gameLinks = [
    { id: 'game1', label: 'Tumpukan Piring', file: 'game1-stack-piring.html' },
    { id: 'game2', label: 'Antrian Loket Tiket', file: 'game2-queue-loket.html' },
    { id: 'game3', label: 'Balap Struktur Data', file: 'game3-balap-struktur.html' },
    { id: 'game4', label: 'Prediksi Output', file: 'game4-prediksi-output.html' }
  ];

  // Membangun navbar yang sama untuk halaman hub dan semua halaman game.
  function initNavbar() {
    const navbarRoot = document.getElementById('navbar-root');
    if (!navbarRoot) return;

    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    const menuItems = gameLinks.map(function (game) {
      const activeClass = currentFile === game.file ? ' active' : '';
      return '<a class="navbar-link' + activeClass + '" href="' + game.file + '">' + game.label + '</a>';
    }).join('');

    navbarRoot.innerHTML = '<nav class="navbar" aria-label="Navigasi utama">' +
      '<a class="navbar-brand" href="index.html"><img class="navbar-logo" src="assets/image.png" alt=""> <span>Stack &amp; Queue Arena</span></a>' +
      '<div class="navbar-menu">' + menuItems + '</div>' +
      '</nav>';
  }

  // Membaca satu-satunya key progress dan memberi default bila belum tersimpan.
  function getProgress() {
    const storedProgress = window.localStorage.getItem('sqa_progress');
    if (!storedProgress) return structuredClone(defaultProgress);

    try {
      const parsedProgress = JSON.parse(storedProgress);
      return Object.keys(defaultProgress).reduce(function (progress, gameId) {
        progress[gameId] = Object.assign({}, defaultProgress[gameId], parsedProgress[gameId] || {});
        return progress;
      }, {});
    } catch (error) {
      return structuredClone(defaultProgress);
    }
  }

  // Memperbarui hasil satu game lalu menyimpan kembali seluruh progress.
  function saveGameResult(gameId, result) {
    const progress = getProgress();
    if (!Object.prototype.hasOwnProperty.call(progress, gameId)) return;

    progress[gameId] = Object.assign({}, progress[gameId], {
      completed: Boolean(result.completed),
      score: Number(result.score) || 0,
      maxScore: Number(result.maxScore) || 0
    });
    window.localStorage.setItem('sqa_progress', JSON.stringify(progress));
  }

  window.initNavbar = initNavbar;
  window.getProgress = getProgress;
  window.saveGameResult = saveGameResult;

  document.addEventListener('DOMContentLoaded', initNavbar);
}());
