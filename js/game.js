// ===========================
// GAME.JS – Moteur de jeu principal
// ===========================

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = 'idle'; // idle | running | paused | dying | gameover | win
    this.levelIndex = 0;
    this.level = null;
    this.mario = null;
    this.camera = { x: 0, y: 0 };
    this.timeRemaining = 300;
    this.timeTimer = 0;
    this.scorePopups = [];
    this.bgmTimer = 0;

    this.keys = {
      left: false, right: false,
      jumpPressed: false, jumpHeld: false,
      run: false,
      firePressed: false,
      pause: false,
    };
    this._keyState = {};

    this._bindKeys();
    this._bindMobileControls();

    this.lastTime = 0;
    this.rafId = null;
  }

  _bindKeys() {
    const onDown = (e) => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyZ','KeyQ','KeyD','KeyW','ShiftLeft','ShiftRight','KeyP','Escape','KeyX'].includes(e.code)) return;
      e.preventDefault();
      Audio.resume();

      if (!this._keyState[e.code]) {
        // Edge (first press)
        if (['ArrowUp','Space','KeyZ','KeyW'].includes(e.code)) this.keys.jumpPressed = true;
        if (['KeyX','KeyF'].includes(e.code)) this.keys.firePressed = true;
        if (['KeyP','Escape'].includes(e.code)) {
          if (this.state === 'running') this.pause();
          else if (this.state === 'paused') this.resume();
        }
      }
      this._keyState[e.code] = true;

      this.keys.left  = this._keyState['ArrowLeft']  || this._keyState['KeyQ'];
      this.keys.right = this._keyState['ArrowRight'] || this._keyState['KeyD'];
      this.keys.jumpHeld = this._keyState['ArrowUp'] || this._keyState['Space'] || this._keyState['KeyZ'] || this._keyState['KeyW'];
      this.keys.run = this._keyState['ShiftLeft'] || this._keyState['ShiftRight'];
    };

    const onUp = (e) => {
      this._keyState[e.code] = false;
      this.keys.left  = this._keyState['ArrowLeft']  || this._keyState['KeyQ'];
      this.keys.right = this._keyState['ArrowRight'] || this._keyState['KeyD'];
      this.keys.jumpHeld = this._keyState['ArrowUp'] || this._keyState['Space'] || this._keyState['KeyZ'] || this._keyState['KeyW'];
      this.keys.run = this._keyState['ShiftLeft'] || this._keyState['ShiftRight'];
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
  }

  _bindMobileControls() {
    const btns = document.querySelectorAll('.ctrl-btn');
    btns.forEach(btn => {
      const key = btn.dataset.key;
      if (!key) return;

      const press = (e) => {
        e.preventDefault();
        Audio.resume();
        btn.classList.add('pressed');
        if (key === 'ArrowLeft') this.keys.left = true;
        if (key === 'ArrowRight') this.keys.right = true;
        if (key === 'Space') { this.keys.jumpHeld = true; this.keys.jumpPressed = true; }
        if (key === 'ShiftLeft') this.keys.run = true;
      };
      const release = (e) => {
        e.preventDefault();
        btn.classList.remove('pressed');
        if (key === 'ArrowLeft') this.keys.left = false;
        if (key === 'ArrowRight') this.keys.right = false;
        if (key === 'Space') this.keys.jumpHeld = false;
        if (key === 'ShiftLeft') this.keys.run = false;
      };

      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
    });

    document.getElementById('ctrl-pause')?.addEventListener('click', () => {
      if (this.state === 'running') this.pause();
      else if (this.state === 'paused') this.resume();
    });
  }

  startLevel(levelIndex = 0) {
    this.levelIndex = levelIndex;
    const levelData = LEVELS[levelIndex % LEVELS.length];
    this.level = new Level(levelData);
    this.mario = new Mario(levelData.marioStart.x, levelData.marioStart.y);
    this.camera.x = 0;
    this.timeRemaining = levelData.timeLimit;
    this.timeTimer = 0;
    this.scorePopups = [];
    if (typeof particles !== 'undefined') particles.particles = [];
    this.state = 'running';

    document.getElementById('hud-level').textContent = this.level.id;
    this.updateHUD();
    this.canvas.focus();

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTime = performance.now();
    this._loop(this.lastTime);
  }

  _loop(ts) {
    const dt = Math.min((ts - this.lastTime) / 1000, 0.05);
    this.lastTime = ts;

    if (this.state === 'running') {
      this._update(dt);
    }
    this._render();

    // Reset edge keys
    this.keys.jumpPressed = false;
    this.keys.firePressed = false;

    this.rafId = requestAnimationFrame(t => this._loop(t));
  }

  _update(dt) {
    const mario = this.mario;
    const level = this.level;

    // Temps
    this.timeTimer += dt;
    if (this.timeTimer >= 1) {
      this.timeTimer -= 1;
      this.timeRemaining = Math.max(0, this.timeRemaining - 1);
      document.getElementById('hud-time').textContent = this.timeRemaining;
      if (this.timeRemaining === 0) { mario.die(); }
    }

    // BGM
    this.bgmTimer -= dt;
    if (this.bgmTimer <= 0 && level.data.music) {
      this.bgmTimer = 1.4;
      Audio.sfx.bgm();
    }

    // Mario update
    mario.update(dt, this.keys, level);

    // Résoudre collisions Mario ↔ tiles solides
    this._resolveCollisions(mario, level);

    // Fireballs ↔ ennemis
    mario.fireballs.forEach(fb => {
      level.enemies.filter(e => e.alive && !e.stomped).forEach(enemy => {
        if (Utils.rectOverlap(fb.rect, enemy.rect)) {
          enemy.alive = false;
          mario.addScore(100, enemy.x, enemy.y, this);
          fb.alive = false;
        }
      });
    });

    // Mario ↔ ennemis
    level.enemies.filter(e => e.alive && !e.stomped).forEach(enemy => {
      if (!Utils.rectOverlap(mario.rect, enemy.rect)) return;
      const { oy, dy } = Utils.getOverlap(mario.rect, enemy.rect);

      if (mario.star) {
        enemy.alive = false;
        mario.addScore(200, enemy.x, enemy.y, this);
        return;
      }

      const stompable = enemy instanceof Goomba || (enemy instanceof Koopa && enemy.state === 'walk');
      const canStomp = mario.vy > 0 && dy < 0 && oy < 16;

      if (canStomp && stompable) {
        enemy.stomp();
        mario.vy = -320;
        mario.addScore(enemy instanceof Koopa ? 300 : 100, enemy.x, enemy.y, this);
        if (typeof particles !== 'undefined') particles.emit(enemy.x + enemy.w/2, enemy.y, 'stomp', 6);
      } else if (enemy instanceof Koopa && enemy.state === 'shell' && Math.abs(enemy.vx) < 10) {
        enemy.stomp(); // kick shell
      } else {
        mario.die();
      }
    });

    // Koopa shells ↔ ennemis
    level.enemies.filter(e => e instanceof Koopa && e.state === 'slide').forEach(k => {
      level.enemies.filter(e => e !== k && e.alive && !e.stomped).forEach(e => {
        if (Utils.rectOverlap(k.rect, e.rect)) {
          e.alive = false;
          mario.addScore(200, e.x, e.y, this);
        }
      });
    });

    // Mario ↔ coins
    level.coins.filter(c => c.alive).forEach(coin => {
      if (Utils.rectOverlap(mario.rect, coin.rect)) {
        coin.collect();
        mario.coins++;
        mario.addScore(200, coin.x, coin.y, this);
        if (typeof particles !== 'undefined') particles.emit(coin.x + 10, coin.y, 'coin', 5);
        this.updateHUD();
      }
    });

    // Mario ↔ items
    level.items.filter(i => i.alive && !i.appearing).forEach(item => {
      if (Utils.rectOverlap(mario.rect, item.rect)) {
        if (item instanceof Mushroom) {
          item.collect();
          mario.big = true;
          mario.addScore(1000, item.x, item.y, this);
        } else if (item instanceof Star) {
          item.collect();
          mario.star = true;
          mario.starTimer = 10;
          mario.invincible = true;
          mario.addScore(1000, item.x, item.y, this);
        } else if (item instanceof FireFlower) {
          item.collect();
          mario.fire = true;
          mario.big = true;
          mario.addScore(1000, item.x, item.y, this);
        }
        this.updateHUD();
      }
    });

    // Items ↔ tiles solides
    level.items.filter(i => i.alive && !i.appearing).forEach(item => {
      this._resolveCollisions(item, level, true);
    });

    // Ennemis ↔ tiles solides
    level.enemies.filter(e => e.alive && !e.stomped).forEach(enemy => {
      this._resolveCollisions(enemy, level, true);
      // Rebond contre murs
      if (!enemy.onGround && enemy.vy > 0) {}
    });

    // Mario ↔ blocs ?
    level.questionBlocks.filter(q => !q.hit).forEach(q => {
      if (Utils.rectOverlap(mario.rect, { x: q.x, y: q.y - 1, w: q.w, h: 4 })) {
        // Mario frappe par en-dessous
        if (mario.vy < 0 && mario.y > q.y) {
          q.bump(mario, this);
        }
      }
    });

    // Mario ↔ briques
    level.bricks.filter(b => b.alive && !b.breaking).forEach(b => {
      if (Utils.rectOverlap(mario.rect, { x: b.x, y: b.y - 1, w: b.w, h: 4 })) {
        if (mario.vy < 0 && mario.y > b.y) {
          b.bump(mario, this);
        }
      }
    });

    // Mario ↔ drapeau
    if (level.flagpole && !level.flagpole.touched) {
      if (Utils.rectOverlap(mario.rect, level.flagpole.rect)) {
        level.flagpole.touched = true;
        mario.addScore(5000, mario.x, mario.y, this);
        Audio.sfx.flagpole();
        this.state = 'levelcomplete';
        setTimeout(() => this._levelComplete(), 2000);
      }
    }

    // Camera
    const targetX = mario.x - 200;
    this.camera.x = Utils.clamp(targetX, 0, level.width - 800);

    // Mort par chute
    if (mario.y > this.canvas.height + 100 && !mario.dying) mario.die();

    // Mort hors écran
    if (mario.dead) {
      mario.lives--;
      this.updateHUD();
      if (mario.lives <= 0) {
        this.state = 'gameover';
        Audio.sfx.gameover();
        setTimeout(() => UI.showGameOver(mario.score), 1500);
      } else {
        setTimeout(() => this.startLevel(this.levelIndex), 2000);
      }
    }

    // Ennemis hors map → inverser
    level.enemies.filter(e => e.alive && !e.stomped).forEach(enemy => {
      if (enemy.onGround && (
        !level.allSolids.some(t => t.x + t.w > enemy.x + enemy.w / 2 - 4 &&
                                   t.x < enemy.x + enemy.w / 2 + 4 &&
                                   Math.abs(t.y - (enemy.y + enemy.h)) < 8)
      )) {
        enemy.vx *= -1;
        enemy.facing *= -1;
      }
    });

    // Level update
    level.update(dt);

    // Particles
    if (typeof particles !== 'undefined') particles.update(dt);

    // Score popups
    this.scorePopups = this.scorePopups.filter(p => p.alive);
  }

  _resolveCollisions(entity, level, isEnemy = false) {
    const tiles = level.getTilesAround(entity.x, entity.y, entity.w, entity.h);
    entity.onGround = false;

    // Horizontal
    entity.x += entity.vx * (1/60);
    for (const t of tiles) {
      if (!Utils.rectOverlap(entity.rect, t)) continue;
      const { ox, dx } = Utils.getOverlap(entity.rect, t);
      if (dx > 0) { entity.x -= ox; if (isEnemy) entity.vx *= -1; else entity.vx = 0; }
      else { entity.x += ox; if (isEnemy) entity.vx *= -1; else entity.vx = 0; }
    }

    // Vertical
    entity.y += entity.vy * (1/60);
    for (const t of tiles) {
      if (!Utils.rectOverlap(entity.rect, t)) continue;
      const { oy, dy } = Utils.getOverlap(entity.rect, t);
      if (dy < 0) {
        entity.y += oy;
        entity.onGround = true;
        entity.vy = 0;
      } else {
        entity.y -= oy;
        entity.vy = 0;
      }
    }
  }

  _render() {
    const ctx = this.ctx;
    const cam = this.camera;

    ctx.clearRect(0, 0, 800, 450);

    if (this.level) {
      this.level.drawBackground(ctx, cam);
      ctx.save();
      ctx.translate(-cam.x, 0);
      if (this.mario && !this.mario.dead) this.mario.draw(ctx);
      ctx.restore();
      this.level.drawEntities(ctx, cam);

      // Score popups
      this.scorePopups.forEach(p => {
        ctx.fillStyle = '#f8d800';
        ctx.font = '10px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.globalAlpha = p.alpha;
        ctx.fillText('+' + p.pts, p.x - cam.x, p.y);
        ctx.globalAlpha = 1;
        p.y -= 40 * (1/60);
        p.alpha -= (1/60) * 1.5;
        if (p.alpha <= 0) p.alive = false;
      });

      // Particles
      if (typeof particles !== 'undefined') particles.draw(ctx, cam.x);
    } else {
      ctx.fillStyle = '#5c94fc';
      ctx.fillRect(0, 0, 800, 450);
    }
  }

  spawnScorePopup(pts, x, y) {
    this.scorePopups.push({ pts, x: x + 16, y: y - 8, alpha: 1, alive: true });
  }

  spawnItem(item) {
    this.level.items.push(item);
  }

  updateHUD() {
    if (!this.mario) return;
    document.getElementById('hud-score').textContent = Utils.formatScore(this.mario.score);
    document.getElementById('hud-lives').textContent = this.mario.lives;
    document.getElementById('hud-coins').textContent = this.mario.coins;
  }

  pause() {
    this.state = 'paused';
    document.getElementById('overlay-pause').classList.remove('hidden');
    document.getElementById('overlay-pause').removeAttribute('hidden');
  }

  resume() {
    this.state = 'running';
    document.getElementById('overlay-pause').classList.add('hidden');
    this.lastTime = performance.now();
    this.canvas.focus();
  }

  _levelComplete() {
    Audio.sfx.levelup();
    const nextIdx = this.levelIndex + 1;
    if (nextIdx >= LEVELS.length) {
      UI.showWin(this.mario.score, true);
    } else {
      UI.showWin(this.mario.score, false);
    }
  }

  getScore() { return this.mario ? this.mario.score : 0; }
  getLevelId() { return this.level ? this.level.id : '?'; }
}
