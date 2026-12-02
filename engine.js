const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 720, H = 1280, WORLD_W = 2160;
const GROUND_Y = Math.round(H * (2 / 3));

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let actx = null;
function sfx(f1, f2, dur, type = 'sawtooth', vol = 0.12) {
  try {
    if (!actx) actx = new AudioCtx();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, actx.currentTime);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), actx.currentTime + dur);
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  } catch (e) {}
}

const stars = Array.from({ length: 110 }, () => ({ x: Math.random() * W, y: Math.random() * (GROUND_Y - 70), r: Math.random() * 1.6 + 0.3, t: Math.random() * 6.28 }));
const shootingStars = [];
const clouds = Array.from({ length: 6 }, (_, i) => ({
  x: (i * 180) % (W + 320) - 160, y: 120 + (i % 3) * 85 + Math.random() * 25, vx: 6 + Math.random() * 7,
  puffs: Array.from({ length: 5 }, (_, p) => ({ dx: (p - 2) * 34 + (Math.random() - 0.5) * 14, dy: (Math.random() - 0.5) * 14, r: 46 + Math.random() * 34 }))
}));

let structures = [], debris = [], groundCracks = [], particles = [], projectiles = [], shockwaves = [], clones = [];
let screenEffects = [], speechBubbles = [], activeSigil = null;
let banner = { text: '', color: '#fff', timer: 0 };
let domainState = { active: false, timer: 0 };
let koScreen = { active: false, title: '', sub: '', timer: 0 };

let matchEnded = false, matchElapsed = 0, autoFight = false, autoStopOnKO = true;
let timeScale = 1.0, slowMoTimer = 0, slowMoCaster = null, slowMoZoom = 1.72, slowMoColor = '#38bdf8';
let hitStop = 0, impactFlash = 0, impactInvert = 0, cinemaBarHeight = 0;
let skyTint = { color: '#38bdf8', alpha: 0 };
let timeFreeze = { active: false, timer: 0, caster: null };
let recorder = null, chunks = [], autoStopTimer = null;

const cam = { x: WORLD_W / 2, y: GROUND_Y - 150, screenY: GROUND_Y, zoom: 0.72, shake: 0 };

function roundBox(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function sayBubble(fighter, text, color = '#38bdf8', dur = 1.9) {
  speechBubbles = speechBubbles.filter(b => b.fighter !== fighter);
  speechBubbles.push({ fighter, text, color, life: dur });
}
function initEnvironment() {
  structures = [
    { x: 480, w: 48, h: 185, hp: 140, maxHp: 140, respawn: 0 }, { x: 800, w: 130, h: 145, hp: 160, maxHp: 160, arch: true, respawn: 0 },
    { x: 1080, w: 54, h: 215, hp: 180, maxHp: 180, respawn: 0 }, { x: 1360, w: 130, h: 145, hp: 160, maxHp: 160, arch: true, respawn: 0 },
    { x: 1680, w: 48, h: 185, hp: 140, maxHp: 140, respawn: 0 }
  ];
  debris = []; groundCracks = []; projectiles = []; screenEffects = []; clones = [];
  koScreen.active = false; domainState.active = false; matchEnded = false; matchElapsed = 0;
  skyTint.alpha = 0;
}
function addGroundCrack(x, depth = 140, glow = '#f97316') {
  groundCracks.push({ x, depth: Math.min(260, depth), spread: 34 + Math.random() * 44, glow, life: 3.2, maxLife: 3.2 });
  if (groundCracks.length > 6) groundCracks.shift();
}
function damageStructureAt(x, radius, dmg, forceX = 0) {
  for (const s of structures) {
    if (s.hp > 0 && Math.abs(s.x - x) < radius + s.w * 0.5) {
      s.hp -= dmg; cam.shake = Math.max(cam.shake, 11);
      for (let k = 0; k < 8; k++) debris.push({ x: s.x + (Math.random() - 0.5) * s.w, y: GROUND_Y - Math.random() * s.h, vx: forceX * 0.35 + (Math.random() - 0.5) * 240, vy: -130 - Math.random() * 230, size: 7 + Math.random() * 12, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 8 });
      if (s.hp <= 0) { s.hp = 0; s.respawn = 6.5; sfx(130, 32, 0.35, 'square', 0.15); }
    }
  }
}
function spawnParticles(x, y, color, count = 16, speed = 280, gravity = 420) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, sp = (0.2 + Math.random() * 0.8) * speed;
    particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0.35 + Math.random() * 0.4, maxLife: 0.75, r: 2 + Math.random() * 3.5, color, gravity });
  }
}

const p1 = new Fighter(WORLD_W / 2 - 150, 1, 'P1', '#ff2a4b', '#ff4d6d', 'sword');
const p2 = new Fighter(WORLD_W / 2 + 150, -1, 'P2', '#38bdf8', '#7dd3fc', 'spear');
initEnvironment();

function triggerCinematicSlowMo(caster, duration, color, zoomTarget = 1.72) {
  timeScale = 0.08;
  slowMoTimer = duration;
  slowMoCaster = caster;
  slowMoZoom = zoomTarget;
  slowMoColor = color;
  skyTint = { color, alpha: 0.22 };
  for (let i = 0; i < 32; i++) {
    const ang = (i / 32) * Math.PI * 2;
    const dist = 160 + Math.random() * 100;
    particles.push({
      x: caster.x + Math.cos(ang) * dist,
      y: (caster.y - 45) + Math.sin(ang) * dist,
      vx: -Math.cos(ang) * 360, vy: -Math.sin(ang) * 360,
      life: 0.55, maxLife: 0.55, r: 3.8, color, gravity: 0
    });
  }
}
// 8 ĐẠI CHIÊU HOÀNH TRÁNG (KAME BEAM, CỘT RỒNG LỬA/SÉT, MƯA KIẾM, XÉ MÀN HÌNH, HỐ ĐEN, THIÊN THẠCH, BĂNG PHONG, ẢNH PHÂN THÂN)
function triggerSpectacularSkill(caster, target, mode, color) {
  const dir = target.x >= caster.x ? 1 : -1;
  skyTint = { color: color || '#fde047', alpha: 0.28 };
  impactInvert = 0.07; // Chớp khung hình âm bản Anime Impact Frame!

  if (mode === 'kame_beam') {
    projectiles.push({ type: 'kame_beam', x: caster.x + dir * 32, y: caster.y - 52, dir, len: 1200, w: 92, life: 0.85, maxLife: 0.85, color: color || '#38bdf8' });
    target.takeDamage(185, dir * 560, -260, color);
  } else if (mode === 'dragon_pillar') {
    projectiles.push({ type: 'dragon_pillar', x: target.x, w: 120, life: 0.9, maxLife: 0.9, color: color || '#f97316' });
    target.status.burn = 3.5;
    target.takeDamage(190, dir * 320, -420, color);
  } else if (mode === 'sword_rain') {
    const swords = Array.from({ length: 34 }, (_, i) => ({
      x: (i / 34) * W + 12, y: -50 - Math.random() * 340, vy: 1550 + Math.random() * 420, color: i % 2 === 0 ? '#fde047' : '#38bdf8'
    }));
    screenEffects.push({ type: 'sword_rain', swords, life: 1.35 });
    target.takeDamage(180, dir * 340, -260, '#fde047');
  } else if (mode === 'sky_thunder') {
    const bolts = Array.from({ length: 9 }, (_, i) => 55 + i * 76 + (Math.random() - 0.5) * 30);
    screenEffects.push({ type: 'sky_thunder', bolts, life: 0.75 });
    target.status.shock = 3.2;
    target.takeDamage(185, dir * 300, -360, '#38bdf8');
  } else if (mode === 'meteor_storm') {
    const meteors = Array.from({ length: 14 }, () => ({
      x: 100 + Math.random() * (W + 260), y: -80 - Math.random() * 460, vx: -620, vy: 1220, r: 18 + Math.random() * 14
    }));
    screenEffects.push({ type: 'meteor_storm', meteors, life: 1.45 });
    target.status.burn = 3.5;
    target.takeDamage(190, dir * 440, -300, '#f97316');
  } else if (mode === 'screen_slash') {
    screenEffects.push({ type: 'screen_slash', life: 0.85, color: color || '#f43f5e' });
    target.takeDamage(195, dir * 540, -320, color || '#f43f5e');
  } else if (mode === 'black_hole') {
    screenEffects.push({ type: 'black_hole', x: W * 0.5, y: GROUND_Y * 0.48, life: 1.6, maxLife: 1.6 });
    target.takeDamage(185, -dir * 420, -380, '#c084fc');
  } else if (mode === 'clone_blitz') {
    for (let c = 0; c < 5; c++) {
      const ang = (c / 5) * Math.PI * 2;
      clones.push({ x: target.x + Math.cos(ang) * 95, y: target.y - 20 + Math.sin(ang) * 40, color: color || '#22d3ee', life: 0.8 });
    }
    screenEffects.push({ type: 'screen_slash', life: 0.7, color: color || '#22d3ee' });
    target.takeDamage(180, dir * 420, -320, color);
  }
  cam.shake = 24; addGroundCrack(target.x, 230, color || '#fde047'); sfx(105, 26, 0.8, 'sawtooth', 0.22);
}

function castSkillFrom100(caster, target, sk) {
  if (matchEnded) return;
  if (ULTIMATE_IDS.includes(sk.id)) { triggerUltimateFinisher(caster, target, sk.id); return; }

  caster.state = 'windup';
  caster.dir = target.x >= caster.x ? 1 : -1;
  if (sk.weapon) caster.weapon = sk.weapon;

  triggerCinematicSlowMo(caster, 0.72, sk.color, 1.72);
  banner = { text: `#${sk.id} ${sk.name}`, color: sk.color, timer: 2.0 };
  activeSigil = { x: caster.x, y: caster.y - 45, color: sk.color, timer: 0.78 };
  sayBubble(caster, randQuote(QUOTES.skill), sk.color, 1.8);
  sfx(220, 660, 0.35, 'sine', 0.13);

  setTimeout(() => {
    caster.state = 'idle'; if (matchEnded) return;
    const dir = target.x >= caster.x ? 1 : -1, a = sk.arch;

    if (a === 'wallcling') { caster.clingToScreenEdge(Math.random() < 0.5 ? -1 : 1); }
    else if (a === 'fly') { caster.leapToSky(target.x); triggerSpectacularSkill(caster, target, 'clone_blitz', sk.color); }
    else if (a === 'timestop' || a === 'rewind') {
      timeFreeze = { active: true, timer: 2.6, caster };
      shockwaves.push({ x: caster.x, y: caster.y - 40, r: 10, maxR: 680, color: sk.color, alpha: 0.95 });
      target.takeDamage(150, dir * 320, -240, sk.color);
    } else if (a === 'ice') {
      target.status.frozen = 3.0;
      triggerSpectacularSkill(caster, target, 'sword_rain', '#67e8f9');
    } else if (a === 'thunder') {
      triggerSpectacularSkill(caster, target, 'sky_thunder', '#38bdf8');
    } else if (a === 'fire' || a === 'earth' || a === 'shockwave') {
      triggerSpectacularSkill(caster, target, Math.random() < 0.5 ? 'dragon_pillar' : 'meteor_storm', sk.color);
    } else if (a === 'beam') {
      triggerSpectacularSkill(caster, target, 'kame_beam', sk.color);
    } else if (a === 'gravity' || a === 'shadow') {
      triggerSpectacularSkill(caster, target, 'black_hole', sk.color);
    } else if (a === 'slash' || a === 'phantom' || a === 'crit') {
      triggerSpectacularSkill(caster, target, 'screen_slash', sk.color);
    } else if (a === 'shield' || a === 'buff' || a === 'heal') {
      caster.status.shield = 4.0; caster.hp = Math.min(1000, caster.hp + 150);
      triggerSpectacularSkill(caster, target, 'clone_blitz', sk.color);
    } else {
      const pool = ['kame_beam', 'dragon_pillar', 'sword_rain', 'screen_slash', 'clone_blitz'];
      triggerSpectacularSkill(caster, target, pool[sk.id % pool.length], sk.color);
    }
  }, 480);
}

function triggerUltimateFinisher(caster, target, ultId) {
  if (matchEnded) return;
  matchEnded = true; caster.state = 'windup';
  const ultInfo = SKILLS_100.find(s => s.id === ultId) || SKILLS_100[90];
  if (ultInfo.weapon) caster.weapon = ultInfo.weapon;

  banner = { text: `ULTIMATE #${ultInfo.id}: ${ultInfo.name}`, color: '#fde047', timer: 4.0 };
  sayBubble(caster, randQuote(QUOTES.ulti), '#fde047', 2.4);
  triggerCinematicSlowMo(caster, 1.15, '#fde047', 1.92);
  sfx(140, 880, 0.75, 'sawtooth', 0.2);
  caster.leapToSky(target.x);

  setTimeout(() => {
    caster.state = 'idle'; impactFlash = 0.22; impactInvert = 0.12; hitStop = 0.09; cam.shake = 30;
    const dir = target.x >= caster.x ? 1 : -1;

    if (ultId === 91) { domainState = { active: true, timer: 4.0 }; triggerSpectacularSkill(caster, target, 'screen_slash', '#fb7185'); }
    else if (ultId === 46) { triggerSpectacularSkill(caster, target, 'sword_rain', '#fde047'); }
    else if (ultId === 100) { caster.awakenedTimer = 5.0; triggerSpectacularSkill(caster, target, 'kame_beam', '#fde047'); }
    else if (ultId === 25) { triggerSpectacularSkill(caster, target, 'screen_slash', '#f43f5e'); }
    else if (ultId === 99) { triggerSpectacularSkill(caster, target, 'black_hole', '#c084fc'); }

    damageStructureAt(target.x, 360, 240, dir * 680);
    target.hp = 0; target.vx = dir * 920; target.vy = -540;
    sayBubble(target, randQuote(QUOTES.ko), '#f43f5e', 3.0);

    // Dừng trận đấu dứt điểm tại màn hình chiến thắng!
    autoFight = false;
    const autoBtn = document.getElementById('btn-auto');
    autoBtn.textContent = '▶ Trận Mới';
    autoBtn.classList.remove('running');
    koScreen = {
      active: true,
      title: `🏆 ${caster.name} CHIẾN THẮNG — K.O.`,
      sub: `Tuyệt kỹ kết liễu: #${ultInfo.id} ${ultInfo.name}`,
      timer: 999
    };

    if (autoStopOnKO && recorder && recorder.state === 'recording') {
      clearTimeout(autoStopTimer);
      autoStopTimer = setTimeout(() => { if (recorder && recorder.state === 'recording') recorder.stop(); }, 2500);
    }
  }, 780);
}
function renderSkillBar() {
  const bar = document.getElementById('p1-skill-bar'); bar.innerHTML = '';
  p1.skills.forEach((sk) => {
    const b = document.createElement('button'); b.className = 'sk-btn'; b.innerHTML = `<b>#${sk.id}</b>${sk.name}`;
    b.onclick = () => {
      if (matchEnded) resetArena();
      castSkillFrom100(p1, p2, sk);
    };
    bar.appendChild(b);
  });
}
renderSkillBar();

function resetArena() {
  p1.x = WORLD_W / 2 - 150; p1.y = GROUND_Y; p1.vx = 0; p1.vy = 0; p1.hp = 1000; p1.afterimages = [];
  p2.x = WORLD_W / 2 + 150; p2.y = GROUND_Y; p2.vx = 0; p2.vy = 0; p2.hp = 1000; p2.afterimages = [];
  initEnvironment();
}

function update(rawDt) {
  if (hitStop > 0) { hitStop -= rawDt; return; }
  if (impactFlash > 0) impactFlash -= rawDt;
  if (impactInvert > 0) impactInvert -= rawDt;
  if (skyTint.alpha > 0) skyTint.alpha = Math.max(0, skyTint.alpha - rawDt * 0.16);

  if (slowMoTimer > 0) {
    slowMoTimer -= rawDt;
    cinemaBarHeight += (86 - cinemaBarHeight) * 12 * rawDt;
    if (slowMoTimer <= 0) { timeScale = 1.0; slowMoCaster = null; }
  } else {
    cinemaBarHeight += (0 - cinemaBarHeight) * 10 * rawDt;
  }

  if (autoFight && !matchEnded) matchElapsed += rawDt;
  if (domainState.active) { domainState.timer -= rawDt; if (domainState.timer <= 0) domainState.active = false; }

  const dt = Math.min(0.05, rawDt) * timeScale;
  if (banner.timer > 0) banner.timer -= rawDt;
  if (activeSigil && activeSigil.timer > 0) activeSigil.timer -= rawDt;

  for (const s of structures) { if (s.hp <= 0 && s.respawn > 0) { s.respawn -= dt; if (s.respawn <= 0) s.hp = s.maxHp; } }
  for (let i = groundCracks.length - 1; i >= 0; i--) { groundCracks[i].life -= dt; if (groundCracks[i].life <= 0) groundCracks.splice(i, 1); }
  for (let i = speechBubbles.length - 1; i >= 0; i--) { const sb = speechBubbles[i]; if (!sb.fighter.isTimeFrozen()) { sb.life -= rawDt; if (sb.life <= 0) speechBubbles.splice(i, 1); } }

  if (timeFreeze.active) { timeFreeze.timer -= rawDt; if (timeFreeze.timer <= 0) timeFreeze.active = false; }
  else {
    for (const c of clouds) { c.x += c.vx * dt; if (c.x > W + 180) c.x = -180; }
    for (const s of stars) s.t += dt * 2.4;
    if (Math.random() < 0.015) shootingStars.push({ x: Math.random() * W, y: 30 + Math.random() * 240, vx: -420 - Math.random() * 220, vy: 180 + Math.random() * 110, life: 0.55 });
    for (let i = shootingStars.length - 1; i >= 0; i--) { const ss = shootingStars[i]; ss.x += ss.vx * dt; ss.y += ss.vy * dt; ss.life -= dt; if (ss.life <= 0) shootingStars.splice(i, 1); }
  }

  p1.update(dt, p2); p2.update(dt, p1);

  if (!timeFreeze.active) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const pr = projectiles[i]; pr.life -= rawDt;
      if (pr.type === 'bullet') {
        pr.x += pr.vx * dt;
        if (Math.abs(pr.x - pr.target.x) < 35) { pr.target.takeDamage(32, Math.sign(pr.vx) * 160, -80, pr.color); pr.life = 0; }
      }
      if (pr.life <= 0) projectiles.splice(i, 1);
    }
    for (let i = screenEffects.length - 1; i >= 0; i--) {
      const se = screenEffects[i]; se.life -= rawDt;
      if (se.type === 'sword_rain') { for (const sw of se.swords) sw.y += sw.vy * rawDt; }
      if (se.type === 'meteor_storm') { for (const m of se.meteors) { m.x += m.vx * rawDt; m.y += m.vy * rawDt; } }
      if (se.life <= 0) screenEffects.splice(i, 1);
    }
    for (let i = clones.length - 1; i >= 0; i--) { clones[i].life -= dt; if (clones[i].life <= 0) clones.splice(i, 1); }
    for (let i = debris.length - 1; i >= 0; i--) { const d = debris[i]; d.vy += 980 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vrot * dt; if (d.y > GROUND_Y) { d.y = GROUND_Y; d.vy *= -0.35; d.vx *= 0.7; } if (Math.abs(d.vx) < 8 && d.y >= GROUND_Y - 1) debris.splice(i, 1); }
    for (let i = particles.length - 1; i >= 0; i--) { const pt = particles[i]; pt.vy += pt.gravity * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt; if (pt.life <= 0) particles.splice(i, 1); }
    for (let i = shockwaves.length - 1; i >= 0; i--) { const sw = shockwaves[i]; sw.r += (sw.maxR - sw.r) * 9 * dt; sw.alpha -= 1.7 * dt; if (sw.alpha <= 0) shockwaves.splice(i, 1); }
  }

  if (slowMoTimer > 0 && slowMoCaster) {
    const targetX = slowMoCaster.x + slowMoCaster.dir * 26;
    const targetY = slowMoCaster.y - 46;
    cam.x += (targetX - cam.x) * 12 * rawDt;
    cam.y += (targetY - cam.y) * 12 * rawDt;
    cam.screenY += (H * 0.46 - cam.screenY) * 12 * rawDt;
    cam.zoom += (slowMoZoom - cam.zoom) * 11 * rawDt;
  } else {
    const midX = (p1.x + p2.x) * 0.5;
    const skyOffset = Math.max(0, (GROUND_Y - Math.min(p1.y, p2.y)) * 0.45);
    const targetZoom = Math.max(0.56, Math.min(0.78, 580 / Math.max(400, Math.abs(p1.x - p2.x) + 250 + skyOffset)));
    cam.x += (midX - cam.x) * 6 * rawDt;
    cam.y += ((GROUND_Y - skyOffset) - cam.y) * 6 * rawDt;
    cam.screenY += (GROUND_Y - cam.screenY) * 7 * rawDt;
    cam.zoom += (targetZoom - cam.zoom) * 6 * rawDt;
  }
  cam.shake *= Math.pow(0.02, rawDt);
}

function drawSkyAndBackdrop() {
  ctx.clearRect(0, 0, W, H);
  const g = GENRES[currentGenre];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (domainState.active) { grad.addColorStop(0, '#1f0512'); grad.addColorStop(1, '#4c0519'); }
  else { grad.addColorStop(0, g.sky[0]); grad.addColorStop(0.55, g.sky[1]); grad.addColorStop(1, g.sky[2]); }
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

  if (skyTint.alpha > 0) {
    ctx.save(); ctx.globalAlpha = skyTint.alpha; ctx.fillStyle = skyTint.color; ctx.fillRect(0, 0, W, H); ctx.restore();
  }

  for (const s of stars) { ctx.fillStyle = `rgba(226,232,240,${0.25 + 0.5 * Math.sin(s.t)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); }
  for (const ss of shootingStars) { ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ss.x, ss.y); ctx.lineTo(ss.x - ss.vx * 0.08, ss.y - ss.vy * 0.08); ctx.stroke(); }

  const mx = 530, my = 210;
  const halo = ctx.createRadialGradient(mx, my, 40, mx, my, 270);
  halo.addColorStop(0, g.moon.halo); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 270, 0, Math.PI * 2); ctx.fill();
  ctx.drawImage(moonSprite, mx - 120, my - 120);

  if (currentGenre === 'khong_gian') { ctx.strokeStyle = 'rgba(129, 140, 248, 0.5)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(mx, my, 155, 28, -0.35, 0, Math.PI * 2); ctx.stroke(); }
  for (const c of clouds) {
    for (const p of c.puffs) {
      const px = c.x + p.dx, py = c.y + p.dy;
      const cg = ctx.createRadialGradient(px, py - p.r * 0.2, 4, px, py, p.r);
      cg.addColorStop(0, g.moon.cloud); cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(px, py, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  const screenGroundY = cam.screenY + (GROUND_Y - cam.y) * cam.zoom;
  ctx.fillStyle = 'rgba(6, 9, 19, 0.72)'; ctx.beginPath(); ctx.moveTo(0, screenGroundY);
  const peaks = [0, 140, 110, 220, 260, 150, 410, 240, 560, 130, 720, 190];
  for (let i = 0; i < peaks.length; i += 2) ctx.lineTo(peaks[i], screenGroundY - peaks[i + 1]);
  ctx.lineTo(W, screenGroundY); ctx.closePath(); ctx.fill();
}

function drawWorld() {
  const g = GENRES[currentGenre];
  ctx.save();
  const sx = (Math.random() - 0.5) * cam.shake, sy = (Math.random() - 0.5) * cam.shake;
  ctx.translate(W / 2 + sx, cam.screenY + sy); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);

  for (const st of structures) {
    if (st.hp <= 0) continue;
    ctx.fillStyle = currentGenre === 'hien_dai' ? '#0f172a' : '#182234'; ctx.strokeStyle = g.border; ctx.lineWidth = 3;
    if (st.arch) { ctx.fillRect(st.x - st.w / 2, GROUND_Y - st.h, 24, st.h); ctx.fillRect(st.x + st.w / 2 - 24, GROUND_Y - st.h, 24, st.h); ctx.fillRect(st.x - st.w / 2 - 10, GROUND_Y - st.h - 22, st.w + 20, 22); }
    else { ctx.fillRect(st.x - st.w / 2, GROUND_Y - st.h, st.w, st.h); ctx.strokeRect(st.x - st.w / 2, GROUND_Y - st.h, st.w, st.h); }
  }

  const earth = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 950);
  earth.addColorStop(0, g.ground[0]); earth.addColorStop(1, g.ground[1]);
  ctx.fillStyle = earth; ctx.fillRect(-800, GROUND_Y, WORLD_W + 1600, 1100);
  ctx.strokeStyle = g.accent; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-800, GROUND_Y); ctx.lineTo(WORLD_W + 800, GROUND_Y); ctx.stroke();

  for (const cr of groundCracks) { ctx.save(); ctx.globalAlpha = Math.max(0, cr.life / cr.maxLife); ctx.strokeStyle = cr.glow; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cr.x, GROUND_Y); ctx.lineTo(cr.x - cr.spread * 0.25, GROUND_Y + cr.depth * 0.5); ctx.lineTo(cr.x + cr.spread * 0.2, GROUND_Y + cr.depth); ctx.stroke(); ctx.restore(); }
  for (const d of debris) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.fillStyle = '#475569'; ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size); ctx.restore(); }

  if (slowMoTimer > 0) {
    ctx.fillStyle = 'rgba(2, 4, 12, 0.58)';
    ctx.fillRect(-800, -900, WORLD_W + 1600, 2200);
  }

  if (activeSigil && activeSigil.timer > 0) {
    ctx.save(); ctx.translate(activeSigil.x, activeSigil.y); ctx.rotate(performance.now() * 0.006);
    ctx.strokeStyle = activeSigil.color; ctx.shadowColor = activeSigil.color; ctx.shadowBlur = 26; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, 0, 84, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(-58, -58, 116, 116);
    ctx.rotate(Math.PI / 4); ctx.strokeRect(-58, -58, 116, 116);
    ctx.restore();
  }
  for (const cl of clones) {
    ctx.save(); ctx.globalAlpha = 0.65; ctx.strokeStyle = cl.color; ctx.shadowColor = cl.color; ctx.shadowBlur = 14; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cl.x, cl.y - 25); ctx.lineTo(cl.x, cl.y - 60); ctx.stroke();
    ctx.beginPath(); ctx.arc(cl.x, cl.y - 72, 9, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }

  p1.draw(ctx); p2.draw(ctx);

  for (const pr of projectiles) {
    ctx.save(); ctx.shadowColor = pr.color; ctx.shadowBlur = 28;
    if (pr.type === 'bullet') {
      ctx.fillStyle = pr.color; ctx.fillRect(pr.x - 18, pr.y - 4, 36, 8);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(pr.x - 14, pr.y - 2, 28, 4);
    } else if (pr.type === 'kame_beam') {
      const a = Math.min(1, pr.life / (pr.maxLife * 0.35));
      const bx = pr.dir > 0 ? pr.x : pr.x - pr.len;
      ctx.globalAlpha = a * 0.45; ctx.fillStyle = pr.color; ctx.fillRect(bx, pr.y - pr.w * 0.65, pr.len, pr.w * 1.3);
      ctx.globalAlpha = a * 0.85; ctx.fillRect(bx, pr.y - pr.w * 0.38, pr.len, pr.w * 0.76);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, pr.y - pr.w * 0.18, pr.len, pr.w * 0.36);
      // Vòng năng lượng bao quanh họng pháo
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 18, pr.w * 0.75, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (pr.type === 'dragon_pillar') {
      const a = Math.min(1, pr.life / (pr.maxLife * 0.35));
      ctx.globalAlpha = a * 0.45; ctx.fillStyle = pr.color; ctx.fillRect(pr.x - pr.w * 0.7, -600, pr.w * 1.4, GROUND_Y + 600);
      ctx.globalAlpha = a; ctx.fillStyle = '#ffffff'; ctx.fillRect(pr.x - pr.w * 0.22, -600, pr.w * 0.44, GROUND_Y + 600);
    }
    ctx.restore();
  }
  for (const sw of shockwaves) { ctx.save(); ctx.strokeStyle = sw.color; ctx.globalAlpha = Math.max(0, sw.alpha); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  for (const pt of particles) { ctx.save(); ctx.fillStyle = pt.color; ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  ctx.restore();

  drawFullScreenEffects();
  if (p1.wallCling.active || p2.wallCling.active) { ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, GROUND_Y - 3); }
  if (timeFreeze.active) { ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'; ctx.fillRect(0, 0, W, H); }
  if (impactInvert > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); ctx.restore();
  } else if (impactFlash > 0) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'; ctx.fillRect(0, 0, W, H);
  }
  drawScreenOverlay();
}

function drawFullScreenEffects() {
  for (const se of screenEffects) {
    ctx.save();
    if (se.type === 'sword_rain') {
      for (const sw of se.swords) {
        ctx.strokeStyle = sw.color; ctx.shadowColor = sw.color; ctx.shadowBlur = 18; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.moveTo(sw.x, sw.y - 42); ctx.lineTo(sw.x, sw.y + 42); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(sw.x, sw.y - 36); ctx.lineTo(sw.x, sw.y + 36); ctx.stroke();
      }
    } else if (se.type === 'sky_thunder') {
      for (const bx of se.bolts) {
        ctx.strokeStyle = '#38bdf8'; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 28; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.moveTo(bx, 0);
        let ly = 0; while (ly < GROUND_Y) { ly += 65; ctx.lineTo(bx + (Math.random() - 0.5) * 55, ly); } ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
      }
    } else if (se.type === 'meteor_storm') {
      for (const m of se.meteors) {
        ctx.strokeStyle = '#f97316'; ctx.lineWidth = m.r * 1.1; ctx.globalAlpha = 0.45;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 0.14, m.y - m.vy * 0.14); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 0.55, 0, Math.PI * 2); ctx.fill();
      }
    } else if (se.type === 'screen_slash') {
      const c = se.color || '#f43f5e';
      ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 32; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(W, GROUND_Y + 180); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W, 120); ctx.lineTo(0, GROUND_Y + 180); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y * 0.52); ctx.lineTo(W, GROUND_Y * 0.52); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(W, GROUND_Y + 180); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W, 120); ctx.lineTo(0, GROUND_Y + 180); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, GROUND_Y * 0.52); ctx.lineTo(W, GROUND_Y * 0.52); ctx.stroke();
    } else if (se.type === 'black_hole') {
      const r = 145 * Math.sin((se.life / se.maxLife) * Math.PI);
      ctx.strokeStyle = '#c084fc'; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 36; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.ellipse(se.x, se.y, r * 2.1, r * 0.58, -0.25, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#020108'; ctx.beginPath(); ctx.arc(se.x, se.y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawScreenOverlay() {
  if (slowMoTimer > 0) {
    ctx.save(); ctx.strokeStyle = slowMoColor; ctx.globalAlpha = 0.28; ctx.lineWidth = 2.8;
    const cx = W * 0.5, cy = H * 0.46;
    for (let i = 0; i < 28; i++) {
      const ang = (i / 28) * Math.PI * 2 + performance.now() * 0.002;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 180, cy + Math.sin(ang) * 180);
      ctx.lineTo(cx + Math.cos(ang) * 680, cy + Math.sin(ang) * 680); ctx.stroke();
    }
    ctx.restore();
  }

  if (cinemaBarHeight > 1) {
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, cinemaBarHeight); ctx.fillRect(0, H - cinemaBarHeight, W, cinemaBarHeight);
  }

  const placed = [];
  for (const sb of speechBubbles) {
    const f = sb.fighter; ctx.save(); ctx.font = '800 17px system-ui';
    const boxW = ctx.measureText(sb.text).width + 26, boxH = 32;
    let sx = W / 2 + (f.x - cam.x) * cam.zoom, sy = cam.screenY + ((f.y - 102 * f.scale) - cam.y) * cam.zoom;
    sx = Math.max(boxW / 2 + 12, Math.min(W - boxW / 2 - 12, sx));
    sy = Math.max(150, Math.min(GROUND_Y - 26, sy));
    for (const prev of placed) { if (Math.abs(sx - prev.sx) < (boxW + prev.boxW) * 0.48 && Math.abs(sy - prev.sy) < 42) sy = prev.sy - 42; }
    placed.push({ sx, sy, boxW });
    ctx.globalAlpha = Math.min(1, sb.life * 3.5); ctx.fillStyle = 'rgba(9, 13, 24, 0.92)'; ctx.strokeStyle = sb.color; ctx.lineWidth = 2.2;
    roundBox(ctx, sx - boxW / 2, sy - boxH, boxW, boxH, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sb.text, sx, sy - boxH / 2 + 1);
    ctx.restore();
  }

  const bw = 265, bh = 10;
  ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.fillRect(32, 56, bw, bh); ctx.fillStyle = p1.color; ctx.fillRect(32, 56, bw * (p1.hp / p1.maxHp), bh);
  ctx.fillStyle = 'rgba(15,23,42,0.75)'; ctx.fillRect(W - 32 - bw, 56, bw, bh); ctx.fillStyle = p2.color; ctx.fillRect(W - 32 - bw * (p2.hp / p2.maxHp), 56, bw * (p2.hp / p2.maxHp), bh);

  if (!autoFight && !koScreen.active) { ctx.save(); ctx.textAlign = 'center'; ctx.font = '800 19px system-ui'; ctx.fillStyle = '#cbd5e1'; ctx.fillText('BẤM "▶ BẮT ĐẦU" ĐỂ GIAO CHIẾN', W / 2, 108); ctx.restore(); }
  if (banner.timer > 0) { ctx.save(); ctx.textAlign = 'center'; ctx.font = '900 23px system-ui'; ctx.fillStyle = banner.color; ctx.shadowColor = banner.color; ctx.shadowBlur = 16; ctx.fillText(banner.text, W / 2, 108); ctx.restore(); }
  if (koScreen.active) {
    ctx.save();
    const kw = W - 64, kh = 84, kx = 32, ky = GROUND_Y * 0.4;
    ctx.fillStyle = 'rgba(9, 13, 24, 0.94)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
    roundBox(ctx, kx, ky, kw, kh, 16); ctx.fill(); ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = '900 24px system-ui'; ctx.fillStyle = '#fde047';
    ctx.fillText(koScreen.title, W / 2, ky + 34);
    ctx.font = '700 15px system-ui'; ctx.fillStyle = '#38bdf8';
    ctx.fillText(koScreen.sub, W / 2, ky + 62);
    ctx.restore();
  }
}

let last = performance.now();
function loop(now) { const rawDt = (now - last) / 1000; last = now; update(rawDt); drawSkyAndBackdrop(); drawWorld(); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

document.getElementById('genre-select').onchange = (e) => applyGenre(e.target.value);
document.getElementById('btn-fetch-topic').onclick = () => fetchTopicAndBuildScript(document.getElementById('topic-input').value);
const autoBtn = document.getElementById('btn-auto');
autoBtn.onclick = () => {
  if (matchEnded) resetArena();
  autoFight = !autoFight;
  autoBtn.textContent = autoFight ? '⏸ Tạm Dừng' : '▶ Bắt Đầu';
  autoBtn.classList.toggle('running', autoFight);
  if (autoFight) { sayBubble(p1, randQuote(QUOTES.clash), p1.glow, 1.8); sayBubble(p2, randQuote(QUOTES.clash), p2.glow, 1.8); }
};
document.getElementById('btn-weapon').onclick = () => { p1.cycleWeapon(); p2.cycleWeapon(); };
document.getElementById('btn-screen-skill').onclick = () => {
  if (matchEnded) resetArena();
  triggerCinematicSlowMo(p1, 0.72, '#fde047', 1.75);
  setTimeout(() => triggerSpectacularSkill(p1, p2, ['kame_beam', 'dragon_pillar', 'sword_rain', 'screen_slash', 'black_hole'][Math.floor(Math.random() * 5)], '#fde047'), 460);
};
document.getElementById('btn-reroll-p1').onclick = () => { p1.reroll10(); p2.reroll10(); renderSkillBar(); };
document.getElementById('btn-autostop').onclick = (e) => { autoStopOnKO = !autoStopOnKO; e.target.textContent = autoStopOnKO ? '🎬 Dừng K.O.: BẬT' : '🎬 Dừng K.O.: TẮT'; };
document.getElementById('btn-jump').onclick = () => { p1.leapToSky(p2.x); p2.leapToSky(p1.x); };
document.getElementById('btn-ulti').onclick = () => {
  if (matchEnded) resetArena();
  triggerUltimateFinisher(p1, p2, ULTIMATE_IDS[Math.floor(Math.random() * ULTIMATE_IDS.length)]);
};
document.getElementById('btn-reset').onclick = () => {
  autoFight = false; autoBtn.textContent = '▶ Bắt Đầu'; autoBtn.classList.remove('running');
  resetArena();
};
document.getElementById('btn-eye').onclick = () => document.getElementById('drawer').classList.toggle('hidden-ui');

const recBtn = document.getElementById('btn-rec');
recBtn.onclick = () => {
  if (recorder && recorder.state === 'recording') { clearTimeout(autoStopTimer); recorder.stop(); return; }
  const stream = canvas.captureStream(60); chunks = [];
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
  recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    recBtn.classList.remove('active'); recBtn.textContent = '⏺ Quay'; document.getElementById('drawer').classList.remove('hidden-ui');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
    a.download = `stick_studio_9_16_${Date.now()}.webm`; a.click();
  };
  document.getElementById('drawer').classList.add('hidden-ui'); recorder.start(); recBtn.classList.add('active'); recBtn.textContent = '⏹ Dừng';
};
