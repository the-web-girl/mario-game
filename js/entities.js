// ===========================
// ENTITIES.JS – Tous les objets du jeu
// ===========================

const GRAVITY = 1400;   // px/s²
var TILE = 32;           // taille d'une tile en px (var pour éviter les redéclarations)

// ---- Couleurs pixel art ----
const C = {
  marioRed: '#e52222', marioSkin: '#f4a07c', marioBrown: '#7a3b0e',
  marioBlue: '#1a5fd6', marioWhite: '#fff',
  goombaBody: '#8b4513', goombaFeet: '#4a2000', goombaEyes: '#fff',
  koopaSkin: '#f4a07c', koopaShell: '#2a8f00', koopaShellDark: '#1a5f00',
  coinYellow: '#f8d800', coinRim: '#c8a000',
  mushroomRed: '#e52222', mushroomWhite: '#fff', mushroomStem: '#f4a07c',
  starYellow: '#f8d800', starBg: '#fff',
  flowerRed: '#e52222', flowerYellow: '#f8d800',
  brickBrown: '#c27040', brickDark: '#8b4513',
  questionYellow: '#f8d800', questionDark: '#c8a000',
  pipeGreen: '#1c7a1c', pipeDark: '#0a4a0a',
  groundBrown: '#8b4513', groundDark: '#5a2a00',
  flagGreen: '#1c7a1c',
  fireballOrange: '#ff6600',
};

// ====== BASE ENTITY ======
class Entity {
  constructor(x, y, w, h) {
    this.x = x; this.y = y; this.w = w; this.h = h;
    this.vx = 0; this.vy = 0;
    this.alive = true;
    this.onGround = false;
  }
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
  applyGravity(dt) { this.vy += GRAVITY * dt; }
}

// ====== MARIO ======
class Mario extends Entity {
  constructor(x, y) {
    super(x, y, 28, 32);
    this.speed = 180;
    this.runSpeed = 280;
    this.jumpForce = -560;
    this.lives = 3;
    this.score = 0;
    this.coins = 0;
    this.big = false;
    this.fire = false;
    this.invincible = false;
    this.star = false;
    this.starTimer = 0;
    this.invincibleTimer = 0;
    this.facing = 1;
    this.animFrame = 0;
    this.animTimer = 0;
    this.walkFrames = [0,1,2,1];
    this.running = false;
    this.jumping = false;
    this.dead = false;
    this.dying = false;
    this.dyingTimer = 0;
    this.fireballs = [];
    this.fireTimer = 0;
  }

  get h() { return this.big ? 56 : 32; }
  set h(v) { this._h = v; }

  update(dt, keys, level) {
    if (this.dying) {
      this.dyingTimer -= dt;
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.dyingTimer <= 0) this.dead = true;
      return;
    }

    // Invincibilité
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    else this.invincible = false;

    // Star
    if (this.star) {
      this.starTimer -= dt;
      if (this.starTimer <= 0) { this.star = false; this.invincible = false; }
    }

    // Fireball
    if (this.fireTimer > 0) this.fireTimer -= dt;

    // Horizontal
    const sp = (keys.run && this.onGround) ? this.runSpeed : this.speed;
    this.running = keys.run && this.onGround;
    if (keys.left)  { this.vx = -sp; this.facing = -1; }
    else if (keys.right) { this.vx = sp; this.facing = 1; }
    else { this.vx *= 0.75; if (Math.abs(this.vx) < 2) this.vx = 0; }

    // Jump
    if (keys.jumpPressed && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
      Audio.sfx.jump();
    }

    // Fire
    if (keys.firePressed && this.fire && this.fireTimer <= 0) {
      const fb = new Fireball(this.x + (this.facing > 0 ? this.w : 0), this.y + this.h/2 - 8, this.facing);
      this.fireballs.push(fb);
      this.fireTimer = 0.4;
      Audio.sfx.fireball();
    }

    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Animation
    this.animTimer += dt;
    if (this.animTimer > 0.1) {
      this.animTimer = 0;
      this.animFrame = (this.animFrame + 1) % 4;
    }

    // Fireballs
    this.fireballs = this.fireballs.filter(fb => fb.alive);
    this.fireballs.forEach(fb => fb.update(dt, level));
  }

  die() {
    if (this.invincible || this.dying) return;
    if (this.big || this.fire) {
      this.big = false; this.fire = false;
      this.invincible = true; this.invincibleTimer = 2.5;
      this.w = 28;
      Audio.sfx.die();
      return;
    }
    this.dying = true;
    this.dyingTimer = 2.0;
    this.vy = -400;
    Audio.sfx.die();
  }

  addScore(pts, x, y, game) {
    this.score += pts;
    if (game) game.spawnScorePopup(pts, x, y);
  }

  draw(ctx) {
    if (this.dying) { this._drawSprite(ctx, false); return; }
    if (this.invincible && Math.floor(Date.now()/80) % 2 === 0) return;

    const starColors = ['#f8d800','#ff6600','#ff00ff','#00ffff'];
    if (this.star) ctx.globalAlpha = 0.85;

    this._drawSprite(ctx, true);
    ctx.globalAlpha = 1;

    // Fireballs
    this.fireballs.forEach(fb => fb.draw(ctx));
  }

  _drawSprite(ctx, animated) {
    const frame = animated ? this.walkFrames[this.animFrame] : 0;
    const px = Math.round(this.x), py = Math.round(this.y);
    const w = this.w, h = this.h;

    ctx.save();
    if (this.facing < 0) {
      ctx.translate(px + w, py);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(px, py);
    }

    // Corps
    ctx.fillStyle = C.marioRed;
    const bodyY = this.big ? 20 : 10;
    ctx.fillRect(2, bodyY, w-4, h - bodyY - 8);

    // Tête / casquette
    ctx.fillStyle = C.marioRed;
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = C.marioSkin;
    ctx.fillRect(4, 8, w-8, 10);

    // Yeux
    ctx.fillStyle = C.goombaFeet;
    ctx.fillRect(w-12, 10, 4, 4);

    // Moustache
    ctx.fillStyle = C.marioBrown;
    ctx.fillRect(w-16, 14, 12, 3);

    // Salopette
    ctx.fillStyle = C.marioBlue;
    if (this.big) {
      ctx.fillRect(2, 30, 12, 14);
      ctx.fillRect(w-14, 30, 12, 14);
      ctx.fillRect(4, 28, w-8, 6);
    } else {
      ctx.fillRect(2, 14, 12, 10);
      ctx.fillRect(w-14, 14, 12, 10);
    }

    // Souliers
    ctx.fillStyle = C.marioBrown;
    const footY = h - 8;
    const footOff = (this.onGround && frame === 1) ? 2 : 0;
    ctx.fillRect(0, footY + footOff, 14, 8 - footOff);
    ctx.fillRect(w-14, footY - footOff, 14, 8 + footOff);

    // Fleur de feu
    if (this.fire) {
      ctx.fillStyle = C.flowerRed;
      ctx.fillRect(w-8, 0, 8, 8);
      ctx.fillStyle = C.flowerYellow;
      ctx.fillRect(w-6, 2, 4, 4);
    }

    ctx.restore();
  }
}

// ====== FIREBALL ======
class Fireball extends Entity {
  constructor(x, y, dir) {
    super(x, y, 14, 14);
    this.vx = dir * 400;
    this.vy = -100;
    this.dir = dir;
    this.bounces = 3;
    this.frame = 0;
    this.frameTimer = 0;
  }
  update(dt, level) {
    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.frameTimer += dt;
    if (this.frameTimer > 0.06) { this.frame = (this.frame + 1) % 4; this.frameTimer = 0; }
    // collision sol
    if (level) {
      const tiles = level.getTilesAround(this.x, this.y, this.w, this.h);
      for (const t of tiles) {
        if (!t.solid) continue;
        if (Utils.rectOverlap(this.rect, t)) {
          if (this.vy > 0) { this.vy = -280; this.y = t.y - this.h; this.bounces--; }
          if (this.bounces <= 0) this.alive = false;
        }
      }
    }
    if (this.x < -100 || this.x > 10000) this.alive = false;
  }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    const r = this.frame % 2 === 0;
    ctx.fillStyle = r ? C.fireballOrange : '#ffee00';
    ctx.beginPath();
    ctx.arc(px + 7, py + 7, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(px + 4, py + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ====== GOOMBA ======
class Goomba extends Entity {
  constructor(x, y) {
    super(x, y, 28, 28);
    this.vx = -60;
    this.stomped = false;
    this.stompTimer = 0;
    this.frame = 0;
    this.frameTimer = 0;
  }
  update(dt) {
    if (this.stomped) { this.stompTimer -= dt; if (this.stompTimer <= 0) this.alive = false; return; }
    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.frameTimer += dt;
    if (this.frameTimer > 0.2) { this.frame = 1 - this.frame; this.frameTimer = 0; }
  }
  stomp() { this.stomped = true; this.stompTimer = 0.35; this.h = 12; Audio.sfx.stomp(); }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    if (this.stomped) { this._drawStomped(ctx, px, py); return; }
    // Corps
    ctx.fillStyle = C.goombaBody;
    ctx.fillRect(px, py, this.w, this.h);
    // Pieds alternés
    ctx.fillStyle = C.goombaFeet;
    if (this.frame === 0) { ctx.fillRect(px, py + this.h - 8, 10, 8); ctx.fillRect(px + this.w - 10, py + this.h - 8, 10, 8); }
    else { ctx.fillRect(px + 2, py + this.h - 10, 10, 10); ctx.fillRect(px + this.w - 12, py + this.h - 10, 10, 10); }
    // Yeux
    ctx.fillStyle = C.goombaEyes;
    ctx.fillRect(px + 4, py + 6, 7, 7);
    ctx.fillRect(px + this.w - 11, py + 6, 7, 7);
    ctx.fillStyle = '#000';
    ctx.fillRect(px + 4, py + 8, 3, 3);
    ctx.fillRect(px + this.w - 9, py + 8, 3, 3);
    // Sourcils méchants
    ctx.fillStyle = '#000';
    ctx.fillRect(px + 3, py + 4, 8, 3);
    ctx.fillRect(px + this.w - 11, py + 4, 8, 3);
  }
  _drawStomped(ctx, px, py) {
    ctx.fillStyle = C.goombaBody;
    ctx.fillRect(px, py + this.h - 8, this.w, 8);
  }
}

// ====== KOOPA ======
class Koopa extends Entity {
  constructor(x, y) {
    super(x, y, 28, 40);
    this.vx = -50;
    this.state = 'walk'; // walk | shell | slide
    this.shellTimer = 0;
    this.facing = -1;
    this.frame = 0; this.frameTimer = 0;
  }
  update(dt) {
    if (this.state === 'shell') {
      this.shellTimer -= dt;
      if (this.shellTimer < 0) { this.state = 'walk'; this.vx = -50; }
    }
    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.frameTimer += dt;
    if (this.frameTimer > 0.15) { this.frame = 1 - this.frame; this.frameTimer = 0; }
    if (this.vx > 0) this.facing = 1; else if (this.vx < 0) this.facing = -1;
  }
  stomp() {
    if (this.state === 'walk') { this.state = 'shell'; this.vx = 0; this.shellTimer = 6; this.h = 28; Audio.sfx.stomp(); }
    else if (this.state === 'shell') { this.state = 'slide'; this.vx = (this.facing || 1) * 320; Audio.sfx.stomp(); }
  }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    if (this.state === 'shell' || this.state === 'slide') { this._drawShell(ctx, px, py); return; }
    // Carapace
    ctx.fillStyle = C.koopaShell;
    ctx.fillRect(px + 4, py + 8, this.w - 8, this.h - 16);
    ctx.fillStyle = C.koopaShellDark;
    ctx.fillRect(px + 6, py + 10, this.w - 12, this.h - 20);
    // Tête
    ctx.fillStyle = C.koopaSkin;
    ctx.fillRect(px + 4, py, this.w - 8, 16);
    ctx.fillStyle = '#000';
    ctx.fillRect(px + (this.facing > 0 ? this.w - 12 : 4), py + 4, 4, 4);
    // Pattes
    ctx.fillStyle = C.koopaSkin;
    const legY = py + this.h - 12;
    if (this.frame === 0) { ctx.fillRect(px, legY, 10, 12); ctx.fillRect(px + this.w - 10, legY, 10, 12); }
    else { ctx.fillRect(px, legY - 4, 10, 16); ctx.fillRect(px + this.w - 10, legY - 4, 10, 16); }
  }
  _drawShell(ctx, px, py) {
    ctx.fillStyle = C.koopaShell;
    ctx.fillRect(px, py, this.w, this.h);
    ctx.fillStyle = C.koopaShellDark;
    ctx.fillRect(px + 4, py + 4, this.w - 8, this.h - 8);
    // Croix
    ctx.fillStyle = C.koopaShell;
    ctx.fillRect(px + this.w/2 - 3, py + 4, 6, this.h - 8);
    ctx.fillRect(px + 4, py + this.h/2 - 3, this.w - 8, 6);
  }
}

// ====== COIN ======
class Coin extends Entity {
  constructor(x, y) {
    super(x, y, 20, 20);
    this.frame = 0; this.frameTimer = 0;
    this.collected = false;
  }
  update(dt) {
    this.frameTimer += dt;
    if (this.frameTimer > 0.12) { this.frame = (this.frame + 1) % 4; this.frameTimer = 0; }
  }
  collect() { this.collected = true; this.alive = false; Audio.sfx.coin(); }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    const w = [20, 14, 6, 14][this.frame]; // rotation effect
    ctx.fillStyle = C.coinYellow;
    ctx.fillRect(px + (20 - w)/2, py, w, 20);
    ctx.fillStyle = C.coinRim;
    ctx.fillRect(px + (20 - w)/2, py, w, 3);
    ctx.fillRect(px + (20 - w)/2, py + 17, w, 3);
  }
}

// ====== MUSHROOM ======
class Mushroom extends Entity {
  constructor(x, y) {
    super(x, y, 28, 28);
    this.vx = 60;
    this.appearing = true;
    this.appearY = y;
    this.y = y + 28;
    this.appearSpeed = 40;
    this.collected = false;
  }
  update(dt) {
    if (this.appearing) {
      this.y -= this.appearSpeed * dt;
      if (this.y <= this.appearY) { this.y = this.appearY; this.appearing = false; }
      return;
    }
    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
  collect() { this.collected = true; this.alive = false; Audio.sfx.powerup(); }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    ctx.fillStyle = C.mushroomRed;
    ctx.beginPath();
    ctx.arc(px + 14, py + 14, 14, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = C.mushroomWhite;
    ctx.beginPath();
    ctx.arc(px + 7, py + 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 21, py + 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.mushroomStem;
    ctx.fillRect(px + 4, py + 16, 20, 12);
    ctx.fillStyle = C.mushroomWhite;
    ctx.fillRect(px + 6, py + 18, 6, 4);
    ctx.fillRect(px + 16, py + 18, 6, 4);
  }
}

// ====== STAR ======
class Star extends Entity {
  constructor(x, y) {
    super(x, y, 28, 28);
    this.vx = 80; this.vy = -300;
    this.appearing = true;
    this.appearY = y;
    this.y = y + 28;
    this.collected = false;
    this.frame = 0; this.frameTimer = 0;
  }
  update(dt) {
    if (this.appearing) { this.y -= 60 * dt; if (this.y <= this.appearY) { this.y = this.appearY; this.appearing = false; } return; }
    this.applyGravity(dt);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.frameTimer += dt;
    if (this.frameTimer > 0.1) { this.frame = (this.frame + 1) % 8; this.frameTimer = 0; }
  }
  collect() { this.collected = true; this.alive = false; Audio.sfx.star(); }
  draw(ctx) {
    const px = Math.round(this.x + 14), py = Math.round(this.y + 14);
    const r = 12, rot = this.frame * Math.PI / 4;
    ctx.fillStyle = C.starYellow;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = rot + (i * 2 * Math.PI / 5) - Math.PI / 2;
      const b = rot + ((i + 0.5) * 2 * Math.PI / 5) - Math.PI / 2;
      if (i === 0) ctx.moveTo(px + r * Math.cos(a), py + r * Math.sin(a));
      else ctx.lineTo(px + r * Math.cos(a), py + r * Math.sin(a));
      ctx.lineTo(px + r * 0.4 * Math.cos(b), py + r * 0.4 * Math.sin(b));
    }
    ctx.closePath();
    ctx.fill();
  }
}

// ====== FIRE FLOWER ======
class FireFlower extends Entity {
  constructor(x, y) {
    super(x, y, 28, 28);
    this.appearing = true;
    this.appearY = y;
    this.y = y + 28;
    this.collected = false;
    this.frame = 0; this.frameTimer = 0;
  }
  update(dt) {
    if (this.appearing) { this.y -= 60 * dt; if (this.y <= this.appearY) { this.y = this.appearY; this.appearing = false; } return; }
    this.frameTimer += dt;
    if (this.frameTimer > 0.18) { this.frame = (this.frame + 1) % 4; this.frameTimer = 0; }
  }
  collect() { this.collected = true; this.alive = false; Audio.sfx.powerup(); }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    const colors = [C.flowerRed, C.flowerYellow, C.flowerRed, C.flowerYellow];
    ctx.fillStyle = colors[this.frame];
    ctx.beginPath(); ctx.arc(px + 14, py + 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(px + 14, py + 8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c8f1c';
    ctx.fillRect(px + 12, py + 14, 4, 14);
    ctx.fillRect(px + 4, py + 20, 12, 4);
  }
}

// ====== QUESTION BLOCK ======
class QuestionBlock extends Entity {
  constructor(x, y, content = 'coin') {
    super(x, y, TILE, TILE);
    this.solid = true;
    this.content = content; // 'coin' | 'mushroom' | 'star' | 'flower'
    this.hit = false;
    this.frame = 0; this.frameTimer = 0;
    this.bumpAnim = 0;
  }
  bump(mario, game) {
    if (this.hit) { Audio.sfx.bump(); return; }
    this.hit = true;
    this.bumpAnim = 8;
    let item = null;
    switch (this.content) {
      case 'coin':   mario.addScore(200, this.x, this.y, game); mario.coins++; game.updateHUD(); Audio.sfx.coin(); break;
      case 'mushroom': item = new Mushroom(this.x + 2, this.y - TILE); break;
      case 'star':   item = new Star(this.x + 2, this.y - TILE); break;
      case 'flower': item = new FireFlower(this.x + 2, this.y - TILE); break;
    }
    if (item) game.spawnItem(item);
  }
  update(dt) {
    if (!this.hit) {
      this.frameTimer += dt;
      if (this.frameTimer > 0.15) { this.frame = (this.frame + 1) % 4; this.frameTimer = 0; }
    }
    if (this.bumpAnim > 0) this.bumpAnim -= 2;
  }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y) - this.bumpAnim;
    if (this.hit) {
      ctx.fillStyle = C.questionDark;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = C.brickBrown;
      ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
    } else {
      ctx.fillStyle = C.questionYellow;
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = C.questionDark;
      ctx.fillRect(px, py, TILE, 3);
      ctx.fillRect(px, py + TILE - 3, TILE, 3);
      ctx.fillRect(px, py, 3, TILE);
      ctx.fillRect(px + TILE - 3, py, 3, TILE);
      // ?
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(['?','?','!','?'][this.frame], px + 16, py + 22);
    }
  }
}

// ====== BRICK ======
class Brick extends Entity {
  constructor(x, y, breakable = true) {
    super(x, y, TILE, TILE);
    this.solid = true;
    this.breakable = breakable;
    this.breaking = false;
    this.breakTimer = 0;
    this.bumpAnim = 0;
    this.pieces = [];
  }
  bump(mario, game) {
    if (!mario.big && !this.breakable) { Audio.sfx.bump(); return; }
    if (mario.big && this.breakable) {
      this.breaking = true;
      this.breakTimer = 0.5;
      mario.addScore(50, this.x, this.y, game);
      Audio.sfx.bump();
      for (let i = 0; i < 4; i++) {
        this.pieces.push({ x: this.x + (i%2)*16, y: this.y + Math.floor(i/2)*16, vx: (i%2===0?-1:1)*120, vy: -300 - Math.random()*100 });
      }
      return;
    }
    this.bumpAnim = 8; Audio.sfx.bump();
  }
  update(dt) {
    if (this.bumpAnim > 0) this.bumpAnim -= 2;
    if (this.breaking) {
      this.breakTimer -= dt;
      this.pieces.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += GRAVITY * dt; });
      if (this.breakTimer <= 0) this.alive = false;
    }
  }
  draw(ctx) {
    if (this.breaking) {
      ctx.fillStyle = C.brickBrown;
      this.pieces.forEach(p => ctx.fillRect(Math.round(p.x), Math.round(p.y), 14, 14));
      return;
    }
    const px = Math.round(this.x), py = Math.round(this.y) - this.bumpAnim;
    ctx.fillStyle = C.brickBrown;
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = C.brickDark;
    ctx.fillRect(px, py, TILE, 3);
    ctx.fillRect(px, py, 3, TILE);
    ctx.fillRect(px + TILE - 3, py, 3, TILE);
    ctx.fillRect(px, py + TILE - 3, TILE, 3);
    ctx.fillRect(px + 3, py + TILE/2 - 1, TILE - 6, 3);
    ctx.fillRect(px + TILE/2 - 1, py + 3, 3, TILE/2 - 4);
  }
}

// ====== GROUND TILE ======
class GroundTile extends Entity {
  constructor(x, y) { super(x, y, TILE, TILE); this.solid = true; }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    ctx.fillStyle = C.groundBrown;
    ctx.fillRect(px, py, TILE, TILE);
    ctx.fillStyle = C.groundDark;
    ctx.fillRect(px, py, TILE, 4);
    ctx.fillRect(px, py, 4, TILE);
    ctx.fillRect(px + TILE - 4, py, 4, TILE);
    ctx.fillStyle = '#c8a060';
    ctx.fillRect(px + 2, py + 2, 10, 8);
    ctx.fillRect(px + TILE - 12, py + TILE - 10, 10, 8);
  }
}

// ====== PLATFORM ======
class Platform extends Entity {
  constructor(x, y, w) { super(x, y, w, TILE); this.solid = true; }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    ctx.fillStyle = C.groundBrown;
    ctx.fillRect(px, py, this.w, TILE);
    ctx.fillStyle = '#c27040';
    ctx.fillRect(px, py, this.w, 6);
    ctx.fillStyle = C.groundDark;
    ctx.fillRect(px, py, this.w, 2);
  }
}

// ====== PIPE ======
class Pipe extends Entity {
  constructor(x, y, h = 64) {
    super(x, y, 64, h);
    this.solid = true;
  }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    const w = this.w, h = this.h;
    ctx.fillStyle = C.pipeGreen;
    ctx.fillRect(px + 4, py + 16, w - 8, h - 16);
    ctx.fillStyle = C.pipeDark;
    ctx.fillRect(px + 4, py + 16, 8, h - 16);
    ctx.fillStyle = C.pipeGreen;
    ctx.fillRect(px, py, w, 16);
    ctx.fillStyle = C.pipeDark;
    ctx.fillRect(px, py, 8, 16);
    ctx.fillStyle = '#0d5c0d';
    ctx.fillRect(px, py + 14, w, 2);
  }
}

// ====== FLAGPOLE ======
class Flagpole extends Entity {
  constructor(x, y, h = 300) {
    super(x, y, 16, h);
    this.solid = false;
    this.touched = false;
    this.flagY = y + 20;
    this.castleX = x + 48;
  }
  update(dt) {
    if (this.touched && this.flagY < this.y + this.h - 20) {
      this.flagY += 120 * dt;
    }
  }
  draw(ctx) {
    const px = Math.round(this.x), py = Math.round(this.y);
    ctx.fillStyle = '#888';
    ctx.fillRect(px + 6, py, 4, this.h);
    ctx.fillStyle = C.flagGreen;
    ctx.fillRect(px + 10, Math.round(this.flagY), 24, 16);
    ctx.fillRect(px + 6, py, 4, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(px + 12, Math.round(this.flagY) + 2, 20, 12);
  }
}
