// ===========================
// UTILS.JS – Fonctions utilitaires
// ===========================

const Utils = {
  clamp(val, min, max) { return Math.max(min, Math.min(max, val)); },

  rectOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  },

  getOverlap(a, b) {
    const dx = (a.x + a.w / 2) - (b.x + b.w / 2);
    const dy = (a.y + a.h / 2) - (b.y + b.h / 2);
    const ox = (a.w / 2 + b.w / 2) - Math.abs(dx);
    const oy = (a.h / 2 + b.h / 2) - Math.abs(dy);
    return { ox, oy, dx, dy };
  },

  lerp(a, b, t) { return a + (b - a) * t; },

  randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },

  formatScore(n) { return String(n).padStart(6, '0'); },

  formatDate(d) {
    const date = new Date(d);
    return date.toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric' });
  }
};
