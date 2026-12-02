class Fighter {
  constructor(x, dir, name, color, glow, startWeapon = 'sword') {
    this.x = x; this.y = GROUND_Y; this.vx = 0; this.vy = 0;
    this.dir = dir; this.scale = 0.88; this.name = name;
    this.color = color; this.glow = glow;
    this.weapon = startWeapon;
    this.weaponTrail = [];
    this.hp = 1000; this.maxHp = 1000;
    this.skills = pickRandom10Skills();
    this.animTime = Math.random() * 10;
    this.state = 'idle'; this.attackCd = 0.35; this.skillCd = 1.6; this.combo = 0;
    this.wallCling = { active: false, side: 0, timer: 0 };
    this.airFloatTimer = 0; this.awakenedTimer = 0;
    this.status = { frozen: 0, burn: 0, shock: 0, bind: 0, gravity: 0, poison: 0, shield: 0, stealth: 0 };
  }

  cycleWeapon() {
    const idx = WEAPON_TYPES.indexOf(this.weapon);
    this.weapon = WEAPON_TYPES[(idx + 1) % WEAPON_TYPES.length];
    this.weaponTrail = [];
    spawnParticles(this.x, this.y - 45, this.glow, 14, 180, 0);
  }

  reroll10() { this.skills = pickRandom10Skills(); }
  isTimeFrozen() { return timeFreeze.active && timeFreeze.caster !== this; }

  leapToSky(targetX) {
    this.wallCling.active = false;
    this.vy = -820 - Math.random() * 160;
    this.vx = Math.sign(targetX - this.x) * (240 + Math.random() * 180);
    this.airFloatTimer = currentGenre === 'khong_gian' ? 2.1 : 1.45;
    spawnParticles(this.x, this.y, '#38bdf8', 18, 250, 80);
    shockwaves.push({ x: this.x, y: this.y, r: 10, maxR: 110, color: this.glow, alpha: 0.9 });
    sfx(240, 620, 0.24, 'sine', 0.13);
    if (Math.random() < 0.65) sayBubble(this, randQuote(QUOTES.air), '#38bdf8', 1.6);
  }

  clingToScreenEdge(side) {
    const halfViewW = (W * 0.5 - 24) / cam.zoom;
    this.x = cam.x + side * halfViewW;
    this.y = GROUND_Y - 190 - Math.random() * 210;
    this.vx = 0; this.vy = 0; this.dir = -side;
    this.wallCling = { active: true, side, timer: 1.05 };
    spawnParticles(this.x, this.y - 30, '#22d3ee', 12, 160, 0);
    sfx(420, 680, 0.15, 'triangle', 0.1);
    sayBubble(this, randQuote(QUOTES.air), '#22d3ee', 1.5);
  }

  takeDamage(dmg, kbX, kbY, color) {
    if (matchEnded) return;
    if (this.status.shield > 0) { dmg *= 0.2; spawnParticles(this.x, this.y - 40, '#facc15', 12, 220, 0); }
    this.hp = Math.max(80, this.hp - dmg);
    this.wallCling.active = false;
    this.vx = kbX; this.vy = kbY;
    hitStop = 0.04; cam.shake = Math.max(cam.shake, 10);
    spawnParticles(this.x, this.y - 40 * this.scale, color || this.glow, 15, 290);
    shockwaves.push({ x: this.x, y: this.y - 40 * this.scale, r: 8, maxR: 80, color: color || '#fff', alpha: 0.9 });
    damageStructureAt(this.x, 65, dmg * 0.35, kbX);
    if (dmg >= 85 && Math.random() < 0.7) sayBubble(this, randQuote(QUOTES.hurt), '#fb7185', 1.6);
  }

  update(dt, enemy) {
    if (this.isTimeFrozen()) return;
    for (const k of Object.keys(this.status)) { if (this.status[k] > 0) this.status[k] -= dt; }
    if (this.awakenedTimer > 0) this.awakenedTimer -= dt;
    if (this.status.burn > 0 && Math.random() < 0.4) spawnParticles(this.x, this.y - 35, '#f97316', 2, 90, -140);
    if (this.status.poison > 0 && Math.random() < 0.35) spawnParticles(this.x, this.y - 35, '#84cc16', 2, 80, -80);
    if (this.status.shock > 0 && Math.random() < 0.35) spawnParticles(this.x, this.y - 40, '#38bdf8', 2, 130, 0);

    const isFlying = this.y < GROUND_Y - 18 || this.airFloatTimer > 0 || this.awakenedTimer > 0;
    if (isFlying && Math.random() < 0.55) {
      spawnParticles(this.x + (Math.random() - 0.5) * 24, this.y - 12, this.glow, 1, 75, 160);
    }

    this.animTime += dt; this.attackCd -= dt; this.skillCd -= dt;

    if (this.wallCling.active) {
      this.wallCling.timer -= dt;
      const halfViewW = (W * 0.5 - 24) / cam.zoom;
      this.x = cam.x + this.wallCling.side * halfViewW;
      if (this.wallCling.timer <= 0) {
        this.wallCling.active = false;
        this.vx = -this.wallCling.side * 860; this.vy = -260;
        sfx(520, 180, 0.22, 'sawtooth', 0.14);
        spawnParticles(this.x, this.y - 30, '#22d3ee', 16, 260, 0);
      }
      return;
    }

    const locked = this.status.frozen > 0 || this.status.bind > 0 || this.status.shock > 0 || matchEnded;
    if (!locked && this.state !== 'windup') {
      const dx = enemy.x - this.x, dist = Math.abs(dx);
      this.dir = dx >= 0 ? 1 : -1;

      if (autoFight) {
        if (Math.random() < 0.01 && this.y >= GROUND_Y - 5) {
          if (Math.random() < 0.6) this.leapToSky(enemy.x);
          else this.clingToScreenEdge(Math.random() < 0.5 ? -1 : 1);
        }
        if (this.weapon === 'gun' && dist > 160 && dist < 480 && this.attackCd <= 0) {
          this.attackCd = 0.55;
          sfx(680, 210, 0.12, 'sawtooth', 0.1);
          projectiles.push({ type: 'bullet', x: this.x + this.dir * 38, y: this.y - 54 * this.scale, vx: this.dir * 980, target: enemy, life: 0.7, color: this.glow });
        }
        if (dist > 92) { this.vx += this.dir * 980 * dt; this.state = 'run'; }
        else {
          this.state = 'attack';
          if (this.attackCd <= 0) {
            this.combo = (this.combo + 1) % 3;
            this.attackCd = 0.36 + Math.random() * 0.2;
            sfx(260 + this.combo * 85, 90, 0.11, 'triangle', 0.1);
            if (this.combo === 2) { enemy.takeDamage(42, this.dir * 420, -340, this.glow); this.vy = -360; }
            else { enemy.takeDamage(24, this.dir * 160, -70, this.color); }
          }
        }
        if (this.skillCd <= 0) {
          this.skillCd = 3.2 + Math.random() * 1.8;
          if (this.hp <= 160 || enemy.hp <= 160) {
            triggerUltimateFinisher(this, enemy, ULTIMATE_IDS[Math.floor(Math.random() * ULTIMATE_IDS.length)]);
          } else {
            const normalPool = this.skills.filter(s => !ULTIMATE_IDS.includes(s.id));
            const pick = normalPool[Math.floor(Math.random() * normalPool.length)] || this.skills[0];
            castSkillFrom100(this, enemy, pick);
          }
        }
      } else {
        this.state = 'idle';
      }
    }

    const worldGrav = GENRES[currentGenre].grav;
    if (this.airFloatTimer > 0) { this.airFloatTimer -= dt; this.vy *= 0.88; }
    else { this.vy += (this.status.gravity > 0 ? 2400 : worldGrav) * dt; }

    this.x += this.vx * dt; this.y += this.vy * dt;
    this.vx *= Math.pow(0.06, dt);

    if (this.y >= GROUND_Y) {
      if (this.vy > 520) { addGroundCrack(this.x, 135, this.glow); cam.shake = Math.max(cam.shake, 10); }
      this.y = GROUND_Y; this.vy = 0;
    }
    this.x = Math.max(150, Math.min(WORLD_W - 150, this.x));
  }
  drawWingsAndFlight(ctx, neckX, neckY, hipX, s) {
    const isFlying = this.y < GROUND_Y - 14 || this.airFloatTimer > 0 || this.awakenedTimer > 0 || this.state === 'windup';
    if (!isFlying) return;

    const flap = Math.sin(this.animTime * 15) * 0.38;
    const wingColor = this.awakenedTimer > 0 ? '#fde047' : this.glow;

    ctx.save();
    ctx.shadowColor = wingColor;
    ctx.shadowBlur = 22;

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(neckX - this.dir * 4 * s, neckY + 4 * s);
      ctx.scale(side, 1);
      ctx.rotate(-0.35 + flap);

      for (let f = 0; f < 5; f++) {
        const len = (68 - f * 8) * s;
        const ang = f * 0.24;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = wingColor;
        ctx.globalAlpha = 0.34 - f * 0.04;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.55, -14 * s, len, 4 * s);
        ctx.quadraticCurveTo(len * 0.5, 10 * s, 0, 0);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.75 - f * 0.1;
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(len * 0.92, 2 * s);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.strokeStyle = wingColor;
    ctx.lineWidth = 2.2 * s;
    ctx.globalAlpha = 0.65;
    const ringW = (20 + Math.sin(this.animTime * 20) * 5) * s;
    ctx.beginPath();
    ctx.ellipse(hipX, this.y + 6 * s, ringW, 5 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawWeapon(ctx, handX, handY, s) {
    let swingAngle = -0.35;
    if (this.state === 'attack') swingAngle = Math.sin(this.animTime * 26) * 1.45;
    else if (this.state === 'windup') swingAngle = -1.25;
    else if (this.weapon === 'gun') swingAngle = 0.05;

    ctx.save();
    ctx.translate(handX, handY);
    ctx.scale(this.dir, 1);
    ctx.rotate(swingAngle);

    ctx.shadowColor = this.glow;
    ctx.shadowBlur = 18;
    ctx.lineCap = 'round';

    if (this.weapon === 'sword') {
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(6 * s, 0); ctx.stroke();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3.5 * s;
      ctx.beginPath(); ctx.moveTo(6 * s, -9 * s); ctx.lineTo(6 * s, 9 * s); ctx.stroke();
      ctx.strokeStyle = this.glow; ctx.lineWidth = 6.5 * s;
      ctx.beginPath(); ctx.moveTo(7 * s, 0); ctx.lineTo(64 * s, 0); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5 * s;
      ctx.beginPath(); ctx.moveTo(8 * s, 0); ctx.lineTo(62 * s, 0); ctx.stroke();
    } else if (this.weapon === 'spear') {
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 3.5 * s;
      ctx.beginPath(); ctx.moveTo(-36 * s, 0); ctx.lineTo(54 * s, 0); ctx.stroke();
      ctx.fillStyle = this.glow;
      ctx.beginPath();
      ctx.moveTo(54 * s, -7 * s); ctx.lineTo(78 * s, 0); ctx.lineTo(54 * s, 7 * s); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8 * s; ctx.stroke();
    } else if (this.weapon === 'gun') {
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2 * s;
      ctx.fillRect(-8 * s, -6 * s, 38 * s, 11 * s);
      ctx.strokeRect(-8 * s, -6 * s, 38 * s, 11 * s);
      ctx.fillStyle = this.glow;
      ctx.fillRect(6 * s, -3 * s, 26 * s, 4 * s);
      if (this.state === 'attack' || this.state === 'windup') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(35 * s, -1 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (this.weapon === 'staff') {
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4.2 * s;
      ctx.beginPath(); ctx.moveTo(-42 * s, 0); ctx.lineTo(48 * s, 0); ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5.5 * s;
      ctx.beginPath(); ctx.moveTo(-44 * s, 0); ctx.lineTo(-30 * s, 0);
      ctx.moveTo(36 * s, 0); ctx.lineTo(50 * s, 0); ctx.stroke();
    } else if (this.weapon === 'scythe') {
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.5 * s;
      ctx.beginPath(); ctx.moveTo(-34 * s, 0); ctx.lineTo(48 * s, 0); ctx.stroke();
      ctx.strokeStyle = this.glow; ctx.lineWidth = 5.5 * s;
      ctx.beginPath(); ctx.arc(46 * s, 16 * s, 24 * s, -Math.PI * 0.65, Math.PI * 0.15); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.arc(46 * s, 16 * s, 24 * s, -Math.PI * 0.6, Math.PI * 0.1); ctx.stroke();
    }
    ctx.restore();

    const reach = this.weapon === 'spear' ? 76 * s : 60 * s;
    const tipX = handX + Math.cos(swingAngle) * reach * this.dir;
    const tipY = handY + Math.sin(swingAngle) * reach;
    if (this.state === 'attack' || this.state === 'windup') {
      this.weaponTrail.push({ x: tipX, y: tipY });
      if (this.weaponTrail.length > 6) this.weaponTrail.shift();
    } else if (this.weaponTrail.length > 0) {
      this.weaponTrail.shift();
    }

    if (this.weaponTrail.length >= 2) {
      ctx.save();
      ctx.strokeStyle = this.glow;
      ctx.shadowColor = this.glow;
      ctx.shadowBlur = 16;
      for (let i = 1; i < this.weaponTrail.length; i++) {
        ctx.globalAlpha = (i / this.weaponTrail.length) * 0.65;
        ctx.lineWidth = (i / this.weaponTrail.length) * 14 * s;
        ctx.beginPath();
        ctx.moveTo(this.weaponTrail[i - 1].x, this.weaponTrail[i - 1].y);
        ctx.lineTo(this.weaponTrail[i].x, this.weaponTrail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  draw(ctx) {
    const s = this.scale;
    ctx.save();
    if (this.status.stealth > 0) ctx.globalAlpha = 0.28;
    const breathe = !autoFight ? Math.sin(this.animTime * 4.5) * 2.5 * s : 0;
    const hipX = this.x, hipY = this.y - 44 * s + breathe;
    const neckX = hipX + (this.wallCling.active ? this.dir * 14 * s : this.dir * 7 * s);
    const neckY = hipY - 34 * s;
    const headX = neckX + this.dir * 2 * s, headY = neckY - 14 * s;

    this.drawWingsAndFlight(ctx, neckX, neckY, hipX, s);

    if (this.awakenedTimer > 0) {
      ctx.strokeStyle = '#fde047'; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 28; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(hipX, hipY - 15 * s, 54 * s, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.shadowColor = this.glow; ctx.shadowBlur = 18; ctx.strokeStyle = this.color;
    ctx.lineWidth = 5.6 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(neckX, neckY); ctx.stroke();
    ctx.fillStyle = this.color; ctx.beginPath(); ctx.arc(headX, headY, 11 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(headX + this.dir * 4.8 * s, headY - 1 * s, 3 * s, 0, Math.PI * 2); ctx.fill();

    if (this.wallCling.active) {
      const wallX = this.x - this.dir * 12 * s;
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(wallX, hipY - 12 * s);
      ctx.moveTo(hipX, hipY); ctx.lineTo(wallX, hipY + 18 * s); ctx.stroke();
      ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(wallX, hipY + 18 * s, 9 * s, 0, Math.PI * 2); ctx.stroke();
    } else {
      const swing = Math.abs(this.vx) > 45 ? Math.sin(this.animTime * 14) * 23 * s : 11 * s;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY); ctx.lineTo(hipX - swing * 0.6, hipY + 22 * s); ctx.lineTo(hipX - swing, this.y);
      ctx.moveTo(hipX, hipY); ctx.lineTo(hipX + swing * 0.7, hipY + 22 * s); ctx.lineTo(hipX + swing, this.y);
      ctx.stroke();
    }

    const ext = this.state === 'attack' ? 26 * s : 16 * s;
    const handX = neckX + this.dir * ext;
    const handY = neckY + (this.state === 'windup' ? -16 * s : 6 * s);
    ctx.beginPath(); ctx.moveTo(neckX, neckY + 3 * s);
    ctx.lineTo(neckX + this.dir * ext * 0.55, neckY + 11 * s);
    ctx.lineTo(handX, handY);
    ctx.stroke();

    this.drawWeapon(ctx, handX, handY, s);

    if (this.status.frozen > 0) {
      ctx.fillStyle = 'rgba(103, 232, 249, 0.35)'; ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5;
      ctx.fillRect(hipX - 20 * s, headY - 16 * s, 40 * s, 88 * s); ctx.strokeRect(hipX - 20 * s, headY - 16 * s, 40 * s, 88 * s);
    }
    if (this.status.bind > 0) {
      ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(hipX, hipY + i * 12 * s, 20 * s, 5 * s, 0.2 * i, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (this.status.shield > 0) {
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(hipX, hipY - 12 * s, 38 * s, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}
