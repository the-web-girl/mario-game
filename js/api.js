// ===========================
// API.JS – Client HTTP vers le backend PHP
// ===========================

const API = (() => {
  const BASE = 'php/';

  async function request(endpoint, options = {}) {
    const url = BASE + endpoint;
    const defaults = {
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    };
    const res = await fetch(url, { ...defaults, ...options });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function getScores(limit = 10) {
    return request(`scores.php?action=list&limit=${limit}`);
  }

  async function saveScore(pseudo, score, level_id) {
    return request('scores.php', {
      method: 'POST',
      body: JSON.stringify({ action: 'save', pseudo, score, level_id }),
    });
  }

  return { getScores, saveScore };
})();
