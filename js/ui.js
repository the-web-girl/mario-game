// ===========================
// UI.JS – Gestion des écrans et interactions
// ===========================

const UI = (() => {
  let game = null;
  let playerName = 'Mario';

  function init(gameInstance) {
    game = gameInstance;

    // Navigation
    document.getElementById('btn-play').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-scores').addEventListener('click', () => { showScreen('scores'); loadScores(); });
    document.getElementById('btn-help').addEventListener('click', () => showScreen('help'));

    // Home form
    document.getElementById('form-player').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('player-name').value.trim();
      if (name.length < 2) { showToast('Pseudo trop court (min. 2 caractères)'); return; }
      playerName = name;
      showScreen('game');
      game.startLevel(0);
    });

    // Overlays jeu
    document.getElementById('btn-resume').addEventListener('click', () => game.resume());
    document.getElementById('btn-quit').addEventListener('click', () => {
      document.getElementById('overlay-pause').classList.add('hidden');
      showScreen('home');
    });
    document.getElementById('btn-retry').addEventListener('click', () => {
      document.getElementById('overlay-gameover').classList.add('hidden');
      showScreen('game');
      game.startLevel(0);
    });
    document.getElementById('btn-save-score').addEventListener('click', () => saveScore());
    document.getElementById('btn-home').addEventListener('click', () => {
      document.getElementById('overlay-gameover').classList.add('hidden');
      showScreen('home');
    });
    document.getElementById('btn-next-level').addEventListener('click', () => {
      document.getElementById('overlay-win').classList.add('hidden');
      showScreen('game');
      game.startLevel(game.levelIndex + 1);
    });
    document.getElementById('btn-save-win').addEventListener('click', () => saveScore());

    // Back buttons
    document.getElementById('btn-scores-back').addEventListener('click', () => showScreen('home'));
    document.getElementById('btn-help-back').addEventListener('click', () => showScreen('home'));

    // Marquer btn actif
    document.querySelectorAll('.btn-nav').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.btn-nav').forEach(b => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
      });
    });
  }

  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = document.getElementById('screen-' + name);
    if (el) {
      el.classList.add('active');
      // Focus premier élément focusable pour accessibilité RGAA
      const focusable = el.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable) setTimeout(() => focusable.focus(), 50);
    }
  }

  function showGameOver(score) {
    document.getElementById('go-score-val').textContent = Utils.formatScore(score);
    document.getElementById('overlay-gameover').classList.remove('hidden');
    setTimeout(() => document.getElementById('btn-retry').focus(), 50);
  }

  function showWin(score, isAllLevels = false) {
    document.getElementById('win-score').textContent = Utils.formatScore(score);
    document.getElementById('win-title').textContent = isAllLevels ? '🏆 Bravo ! Vous avez tout terminé !' : '🎉 Niveau terminé !';
    document.getElementById('btn-next-level').style.display = isAllLevels ? 'none' : '';
    document.getElementById('overlay-win').classList.remove('hidden');
    setTimeout(() => document.getElementById('btn-save-win').focus(), 50);
  }

  function showToast(msg, duration = 2500) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'alert');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), duration);
  }

  async function saveScore() {
    const score = game.getScore();
    const level = game.getLevelId();
    showToast('Sauvegarde en cours…');
    try {
      const result = await API.saveScore(playerName, score, level);
      if (result.success) {
        showToast('✅ Score sauvegardé !');
      } else {
        showToast('⚠️ ' + (result.message || 'Erreur serveur'));
      }
    } catch(e) {
      showToast('⚠️ Impossible de sauvegarder (serveur indisponible)');
    }
  }

  async function loadScores() {
    const loading = document.getElementById('scores-loading');
    const table = document.getElementById('scores-table');
    loading.hidden = false;
    loading.setAttribute('aria-busy', 'true');
    table.hidden = true;

    try {
      const data = await API.getScores();
      renderScores(data);
    } catch(e) {
      loading.textContent = '⚠️ Impossible de charger le classement (serveur indisponible)';
      loading.setAttribute('aria-busy', 'false');
    }
  }

  function renderScores(scores) {
    const loading = document.getElementById('scores-loading');
    const table = document.getElementById('scores-table');
    const tbody = document.getElementById('scores-tbody');

    loading.hidden = true;
    tbody.innerHTML = '';

    if (!scores || scores.length === 0) {
      loading.textContent = 'Aucun score enregistré pour l\'instant.';
      loading.hidden = false;
      return;
    }

    const medals = ['🥇', '🥈', '🥉'];
    scores.forEach((row, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><span class="rank-medal" aria-hidden="true">${medals[i] || ''}</span> ${i + 1}</td>
        <td>${escapeHtml(row.pseudo)}</td>
        <td>${Utils.formatScore(row.score)}</td>
        <td>${escapeHtml(row.level_id || '?')}</td>
        <td>${Utils.formatDate(row.created_at)}</td>
      `;
      tbody.appendChild(tr);
    });

    table.hidden = false;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  }

  return { init, showScreen, showGameOver, showWin, showToast, loadScores };
})();
