// ===========================
// AUDIO.JS – Web Audio API synthétisé
// ===========================

const Audio = (() => {
  let ctx = null;
  let enabled = true;

  function init() {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch(e) { enabled = false; }
  }

  function resume() {
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }

  function beep(freq, duration, type = 'square', vol = 0.15) {
    if (!enabled || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  function sweep(freqs, duration, type = 'square', vol = 0.15) {
    if (!enabled || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    freqs.forEach(([f, t]) => osc.frequency.setValueAtTime(f, ctx.currentTime + t));
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  const sfx = {
    jump() { sweep([[300,0],[500,0.04],[200,0.12]], 0.18); },
    coin() { sweep([[1200,0],[1600,0.06]], 0.22, 'sine', 0.2); },
    powerup() { sweep([[400,0],[500,0.05],[600,0.1],[800,0.15],[1000,0.2]], 0.4, 'triangle', 0.18); },
    stomp() { sweep([[200,0],[100,0.05]], 0.12, 'square', 0.2); },
    die() { sweep([[600,0],[500,0.05],[400,0.1],[300,0.2],[200,0.35]], 0.5, 'sawtooth', 0.15); },
    gameover() {
      sweep([[440,0],[330,0.15],[220,0.3],[165,0.5],[110,0.75]], 1.0, 'sawtooth', 0.15);
    },
    levelup() {
      sweep([[523,0],[659,0.1],[784,0.2],[1046,0.3]], 0.5, 'triangle', 0.15);
    },
    bump() { beep(80, 0.08, 'square', 0.2); },
    flagpole() { sweep([[262,0],[330,0.1],[392,0.2],[523,0.3],[659,0.45],[784,0.6],[1046,0.8]], 1.0, 'triangle', 0.18); },
    fireball() { sweep([[800,0],[400,0.05]], 0.12, 'sawtooth', 0.12); },
    star() {
      const notes = [523, 659, 784, 1046, 784, 659, 523];
      notes.forEach((f, i) => setTimeout(() => beep(f, 0.1, 'triangle', 0.18), i * 80));
    },
    bgm() {
      // Simple jingle de fond en boucle
      const melody = [
        [330,0],[392,0.15],[523,0.3],[392,0.45],
        [330,0.6],[294,0.75],[262,0.9]
      ];
      if (!enabled || !ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      melody.forEach(([f,t]) => osc.frequency.setValueAtTime(f, ctx.currentTime + t));
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.2);
    }
  };

  return { init, resume, sfx };
})();
