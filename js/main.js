// ===========================
// MAIN.JS – Point d'entrée
// ===========================

document.addEventListener('DOMContentLoaded', () => {
  // Init audio
  Audio.init();

  // Init game engine
  const canvas = document.getElementById('game-canvas');
  const game = new Game(canvas);

  // Init UI
  UI.init(game);

  // Responsive canvas
  function resizeCanvas() {
    const wrapper = document.getElementById('canvas-wrapper');
    if (!wrapper) return;
    const maxW = Math.min(wrapper.clientWidth, 800);
    canvas.style.width = maxW + 'px';
    canvas.style.height = Math.round(maxW * (450/800)) + 'px';
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Unlock audio on first interaction
  document.body.addEventListener('click', () => Audio.resume(), { once: true });
  document.body.addEventListener('keydown', () => Audio.resume(), { once: true });
  document.body.addEventListener('touchstart', () => Audio.resume(), { once: true });

  // Précharger les sprites (fallback pixel art si pas de fichier)
  // Les sprites sont dessinés en code dans entities.js

  console.log('🍄 Super Mario Clone prêt !');

  // Enregistrement du Service Worker (PWA)
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(() => console.log('SW enregistré'))
      .catch(e => console.warn('SW non enregistré:', e));
  }
});
