// ===========================
// PARTICLES.JS – Système de particules
// Effets visuels : confettis, fumée, étoiles
// ===========================

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, type, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      const speed = 80 + Math.random() * 120;
      this.particles.push(this._create(x, y, type, angle, speed));
    }
  }

  _create(x, y, type, angle, speed) {
    const configs = {
      coin:    { color: '#f8d800', size: 6,  life: 0.8, gravity: 600 },
      stomp:   { color: '#8b4513', size: 8,  life: 0.5, gravity: 400 },
      star:    { color: '#f8d800', size: 5,  life: 1.0, gravity: 300 },
      death:   { color: '#ff4444', size: 10, life: 1.2, gravity: 500 },
      levelup: { color: '#7effc0', size: 7,  life: 1.5, gravity: 200 },
    };
    const cfg = configs[type] || configs.coin;
    return {
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - speed * 0.3,
      color: cfg.color,
      size: cfg.size * (0.7 + Math.random() * 0.6),
      life: cfg.life,
      maxLife: cfg.life,
      gravity: cfg.gravity,
      alive: true,
      shape: ['square', 'circle', 'triangle'][Math.floor(Math.random() * 3)],
    };
  }

  update(dt) {
    this.particles.forEach(p => {
      if (!p.alive) return;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) p.alive = false;
    });
    this.particles = this.particles.filter(p => p.alive);
  }

  draw(ctx, camX = 0) {
    this.particles.forEach(p => {
      if (!p.alive) return;
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      const px = p.x - camX;
      const py = p.y;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(px, py, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'triangle') {
        ctx.beginPath();
        ctx.moveTo(px, py - p.size / 2);
        ctx.lineTo(px + p.size / 2, py + p.size / 2);
        ctx.lineTo(px - p.size / 2, py + p.size / 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(px - p.size / 2, py - p.size / 2, p.size, p.size);
      }
      ctx.restore();
    });
  }
}

// Instance globale
const particles = new ParticleSystem();
