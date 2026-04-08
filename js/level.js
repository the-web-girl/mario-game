// ===========================
// LEVEL.JS – Définitions des niveaux
// ===========================

// TILE est déclaré dans entities.js (32px) — pas de redéclaration ici

const LEVELS = [
  // ===== NIVEAU 1-1 =====
  {
    id: '1-1',
    bgColor: '#5c94fc',
    groundY: 418,  // Y du sol (canvas 450px)
    timeLimit: 300,
    marioStart: { x: 48, y: 370 },
    music: true,
    tiles: [], // généré dynamiquement
    clouds: [
      { x: 200, y: 60, size: 1 },
      { x: 450, y: 40, size: 2 },
      { x: 750, y: 80, size: 1 },
      { x: 1100, y: 50, size: 2 },
      { x: 1500, y: 70, size: 1 },
      { x: 1900, y: 45, size: 2 },
      { x: 2400, y: 65, size: 1 },
    ],
    hills: [
      { x: 0, y: 380, r: 60 },
      { x: 400, y: 380, r: 80 },
      { x: 900, y: 380, r: 60 },
      { x: 1400, y: 380, r: 100 },
      { x: 2000, y: 380, r: 70 },
    ],
    // Layout: G=ground, _=vide, Q=question, B=brick, P=pipe, E=goomba, K=koopa, C=coin, M=mushroom_Q, S=star_Q, F=flower_Q
    layout: [
      // x (en tiles), y (en tiles depuis sol), type, extra
      // Sol
      ...generateGround(0, 69, 12),  // sol de base
      ...generateGround(14, 69, 25),
      ...generateGround(41, 69, 30),  // gap à la tile 13 et 40
      // Plateformes et blocs
      { type: 'Q', tx: 16, ty: 10, content: 'coin' },
      { type: 'B', tx: 20, ty: 10 },
      { type: 'Q', tx: 21, ty: 10, content: 'mushroom' },
      { type: 'B', tx: 22, ty: 10 },
      { type: 'Q', tx: 23, ty: 10, content: 'coin' },
      { type: 'B', tx: 24, ty: 10 },
      { type: 'Q', tx: 21, ty: 6, content: 'coin' },
      { type: 'B', tx: 36, ty: 10 },
      { type: 'B', tx: 37, ty: 10 },
      { type: 'B', tx: 38, ty: 10 },
      { type: 'Q', tx: 39, ty: 10, content: 'star' },
      { type: 'B', tx: 40, ty: 10 },
      { type: 'B', tx: 41, ty: 10 },
      // Staircase
      { type: 'B', tx: 46, ty: 12 },
      { type: 'B', tx: 47, ty: 12 }, { type: 'B', tx: 47, ty: 11 },
      { type: 'B', tx: 48, ty: 12 }, { type: 'B', tx: 48, ty: 11 }, { type: 'B', tx: 48, ty: 10 },
      { type: 'B', tx: 49, ty: 12 }, { type: 'B', tx: 49, ty: 11 }, { type: 'B', tx: 49, ty: 10 }, { type: 'B', tx: 49, ty: 9 },
      // Pipes
      { type: 'P', tx: 28, ty: 11, h: 2 },
      { type: 'P', tx: 38, ty: 10, h: 3 },
      { type: 'P', tx: 56, ty: 10, h: 3 },
      { type: 'P', tx: 63, ty: 9, h: 4 },
      // Ennemis
      { type: 'E', tx: 20, ty: 12 },
      { type: 'E', tx: 25, ty: 12 },
      { type: 'E', tx: 30, ty: 12 },
      { type: 'K', tx: 44, ty: 12 },
      { type: 'E', tx: 50, ty: 12 },
      { type: 'E', tx: 51, ty: 12 },
      // Pièces
      ...generateCoins(16, 8, 5),
      ...generateCoins(26, 8, 4),
      // Drapeau (fin de niveau)
      { type: 'FLAG', tx: 69, ty: 0 },
    ]
  },
  // ===== NIVEAU 1-2 =====
  {
    id: '1-2',
    bgColor: '#1a1a2e',
    groundY: 418,
    timeLimit: 240,
    marioStart: { x: 48, y: 370 },
    music: true,
    clouds: [],
    hills: [],
    layout: [
      ...generateGround(0, 69, 80),
      { type: 'B', tx: 5, ty: 9 }, { type: 'B', tx: 6, ty: 9 }, { type: 'B', tx: 7, ty: 9 },
      { type: 'Q', tx: 8, ty: 9, content: 'flower' }, { type: 'B', tx: 9, ty: 9 },
      { type: 'B', tx: 5, ty: 7 }, { type: 'B', tx: 6, ty: 7 }, { type: 'Q', tx: 7, ty: 7, content: 'coin' },
      { type: 'B', tx: 12, ty: 8 }, { type: 'B', tx: 13, ty: 8 }, { type: 'B', tx: 14, ty: 8 },
      { type: 'B', tx: 15, ty: 8 }, { type: 'B', tx: 16, ty: 8 },
      { type: 'Q', tx: 18, ty: 8, content: 'mushroom' },
      { type: 'P', tx: 22, ty: 11, h: 2 },
      { type: 'P', tx: 30, ty: 10, h: 3 },
      { type: 'B', tx: 36, ty: 8 }, { type: 'B', tx: 37, ty: 8 }, { type: 'B', tx: 38, ty: 8 },
      { type: 'Q', tx: 39, ty: 8, content: 'star' }, { type: 'B', tx: 40, ty: 8 },
      { type: 'E', tx: 14, ty: 12 }, { type: 'E', tx: 20, ty: 12 },
      { type: 'E', tx: 25, ty: 12 }, { type: 'K', tx: 32, ty: 12 },
      { type: 'E', tx: 45, ty: 12 }, { type: 'E', tx: 46, ty: 12 },
      ...generateCoins(13, 6, 4),
      ...generateCoins(36, 6, 5),
      { type: 'P', tx: 50, ty: 10, h: 3 },
      { type: 'P', tx: 58, ty: 9, h: 4 },
      { type: 'FLAG', tx: 69, ty: 0 },
    ]
  },
  // ===== NIVEAU 1-3 =====
  {
    id: '1-3',
    bgColor: '#4a7c00',
    groundY: 418,
    timeLimit: 200,
    marioStart: { x: 48, y: 370 },
    music: true,
    clouds: [
      { x: 100, y: 50, size: 2 },
      { x: 500, y: 40, size: 1 },
    ],
    hills: [],
    layout: [
      ...generateGround(0, 69, 80),
      { type: 'Q', tx: 4, ty: 9, content: 'coin' }, { type: 'Q', tx: 5, ty: 9, content: 'coin' },
      { type: 'Q', tx: 6, ty: 9, content: 'mushroom' }, { type: 'Q', tx: 7, ty: 9, content: 'coin' },
      { type: 'B', tx: 10, ty: 7 }, { type: 'B', tx: 11, ty: 7 }, { type: 'B', tx: 12, ty: 7 },
      { type: 'P', tx: 16, ty: 11, h: 2 }, { type: 'P', tx: 20, ty: 10, h: 3 },
      { type: 'Q', tx: 24, ty: 8, content: 'flower' },
      { type: 'B', tx: 28, ty: 8 }, { type: 'B', tx: 29, ty: 8 }, { type: 'B', tx: 30, ty: 8 },
      { type: 'Q', tx: 31, ty: 8, content: 'star' }, { type: 'B', tx: 32, ty: 8 }, { type: 'B', tx: 33, ty: 8 },
      { type: 'E', tx: 9, ty: 12 }, { type: 'E', tx: 14, ty: 12 }, { type: 'K', tx: 22, ty: 12 },
      { type: 'E', tx: 26, ty: 12 }, { type: 'E', tx: 34, ty: 12 }, { type: 'K', tx: 38, ty: 12 },
      { type: 'E', tx: 40, ty: 12 }, { type: 'E', tx: 41, ty: 12 },
      ...generateCoins(4, 7, 6),
      ...generateCoins(28, 6, 6),
      { type: 'P', tx: 48, ty: 10, h: 3 }, { type: 'P', tx: 55, ty: 9, h: 4 },
      // Escalier final
      { type: 'B', tx: 60, ty: 12 },
      { type: 'B', tx: 61, ty: 12 }, { type: 'B', tx: 61, ty: 11 },
      { type: 'B', tx: 62, ty: 12 }, { type: 'B', tx: 62, ty: 11 }, { type: 'B', tx: 62, ty: 10 },
      { type: 'B', tx: 63, ty: 12 }, { type: 'B', tx: 63, ty: 11 }, { type: 'B', tx: 63, ty: 10 }, { type: 'B', tx: 63, ty: 9 },
      { type: 'FLAG', tx: 69, ty: 0 },
    ]
  }
];

function generateGround(startTx, endTx, count) {
  const tiles = [];
  for (let i = 0; i < count; i++) {
    tiles.push({ type: 'G', tx: startTx + i, ty: 13 });
    tiles.push({ type: 'G', tx: startTx + i, ty: 14 });
  }
  return tiles;
}

function generateCoins(startTx, ty, count) {
  return Array.from({ length: count }, (_, i) => ({ type: 'C', tx: startTx + i, ty }));
}

class Level {
  constructor(levelData) {
    this.data = levelData;
    this.id = levelData.id;
    this.bgColor = levelData.bgColor || '#5c94fc';
    this.timeLimit = levelData.timeLimit || 300;
    this.marioStart = { ...levelData.marioStart };
    this.width = 80 * TILE; // 80 tiles de large
    this.height = 450;

    this.groundTiles = [];
    this.platforms = [];
    this.bricks = [];
    this.questionBlocks = [];
    this.pipes = [];
    this.flagpole = null;

    this.enemies = [];
    this.coins = [];
    this.items = []; // mushrooms, stars, flowers

    this._buildLevel();
  }

  _buildLevel() {
    const layout = this.data.layout || [];
    const groundY = this.data.groundY || 418;

    layout.forEach(def => {
      const x = def.tx * TILE;
      const y = groundY - (13 - def.ty) * TILE;

      switch (def.type) {
        case 'G': this.groundTiles.push(new GroundTile(x, y)); break;
        case 'B': this.bricks.push(new Brick(x, y, true)); break;
        case 'Q': this.questionBlocks.push(new QuestionBlock(x, y, def.content || 'coin')); break;
        case 'P': {
          const ph = (def.h || 2) * TILE;
          const py2 = groundY - ph;
          this.pipes.push(new Pipe(x, py2, ph));
          break;
        }
        case 'FLAG': this.flagpole = new Flagpole(x, groundY - TILE * 10, TILE * 10); break;
        case 'E': this.enemies.push(new Goomba(x, groundY - TILE)); break;
        case 'K': this.enemies.push(new Koopa(x, groundY - TILE * 1.25)); break;
        case 'C': this.coins.push(new Coin(x + 6, y)); break;
      }
    });
  }

  get allSolids() {
    return [
      ...this.groundTiles,
      ...this.bricks.filter(b => b.alive && !b.breaking),
      ...this.questionBlocks,
      ...this.pipes,
    ];
  }

  getTilesAround(x, y, w, h) {
    const margin = TILE * 2;
    return this.allSolids.filter(t =>
      t.x < x + w + margin && t.x + t.w > x - margin &&
      t.y < y + h + margin && t.y + t.h > y - margin
    );
  }

  drawBackground(ctx, cam) {
    // Ciel
    ctx.fillStyle = this.bgColor;
    ctx.fillRect(0, 0, 800, this.height);

    // Collines
    if (this.data.hills) {
      ctx.fillStyle = '#4a9f00';
      this.data.hills.forEach(h => {
        const sx = h.x - cam.x;
        if (sx < -h.r * 2 || sx > 900) return;
        ctx.beginPath();
        ctx.arc(sx, h.y, h.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Nuages
    if (this.data.clouds) {
      ctx.fillStyle = '#fff';
      this.data.clouds.forEach(cl => {
        const sx = cl.x - cam.x * 0.4; // parallax
        if (sx < -100 || sx > 900) return;
        this._drawCloud(ctx, sx, cl.y, cl.size);
      });
    }
  }

  _drawCloud(ctx, x, y, size) {
    const s = size * 20;
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - s, y + s * 0.5, s * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + s, y + s * 0.5, s * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + s * 0.6, s * 0.8, 0, Math.PI * 2); ctx.fill();
  }

  drawEntities(ctx, cam) {
    const inView = (e) => e.x - cam.x < 860 && e.x + e.w - cam.x > -60;

    ctx.save();
    ctx.translate(-cam.x, 0);

    // Sol
    this.groundTiles.filter(inView).forEach(t => t.draw(ctx));
    // Briques
    this.bricks.filter(b => b.alive && inView(b)).forEach(b => b.draw(ctx));
    // Blocs ?
    this.questionBlocks.filter(inView).forEach(q => q.draw(ctx));
    // Tuyaux
    this.pipes.filter(inView).forEach(p => p.draw(ctx));
    // Drapeau
    if (this.flagpole) this.flagpole.draw(ctx);
    // Pièces
    this.coins.filter(c => c.alive && inView(c)).forEach(c => c.draw(ctx));
    // Items
    this.items.filter(i => i.alive && inView(i)).forEach(i => i.draw(ctx));
    // Ennemis
    this.enemies.filter(e => e.alive && inView(e)).forEach(e => e.draw(ctx));

    ctx.restore();
  }

  update(dt) {
    this.bricks.forEach(b => b.update(dt));
    this.questionBlocks.forEach(q => q.update(dt));
    this.coins.filter(c => c.alive).forEach(c => c.update(dt));
    this.items.filter(i => i.alive).forEach(i => i.update(dt));
    this.enemies.filter(e => e.alive).forEach(e => e.update(dt));
    if (this.flagpole) this.flagpole.update(dt);
    // Cleanup
    this.enemies = this.enemies.filter(e => e.alive || e.stomped);
    this.items = this.items.filter(i => i.alive);
    this.coins = this.coins.filter(c => c.alive);
  }
}
