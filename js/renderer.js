// ============================================
// RENDERER.JS — Canvas Drawing & Particle System
// ============================================

// --- Particle System ---
const particles = [];

export function addParticles(type, x, y, count) {
  for (let i = 0; i < count; i++) {
    const p = createParticle(type, x, y);
    if (p) particles.push(p);
  }
}

function createParticle(type, x, y) {
  const base = {
    x, y, life: 1, maxLife: 1, type
  };

  switch (type) {
    case 'lightning':
      return { ...base, vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 4 - 2, size: 3 + Math.random() * 3, color: '#fbbf24', maxLife: 0.4, life: 0.4 };
    case 'fire':
      return { ...base, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 3 - 1, size: 4 + Math.random() * 4, color: Math.random() > 0.5 ? '#f97316' : '#ef4444', maxLife: 0.6, life: 0.6 };
    case 'firewall':
      return { ...base, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 5 - 2, size: 5 + Math.random() * 5, color: Math.random() > 0.5 ? '#f97316' : '#dc2626', maxLife: 0.8, life: 0.8 };
    case 'ice':
      return { ...base, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, size: 3 + Math.random() * 3, color: '#67e8f9', maxLife: 0.5, life: 0.5 };
    case 'death':
      return { ...base, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, size: 4 + Math.random() * 4, color: '#a855f7', maxLife: 0.7, life: 0.7 };
    case 'wind':
      return { ...base, vx: 3 + Math.random() * 4, vy: (Math.random() - 0.5) * 3, size: 3 + Math.random() * 2, color: '#a7f3d0', maxLife: 0.5, life: 0.5 };
    case 'explosion':
      return { ...base, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10, size: 5 + Math.random() * 6, color: ['#f97316', '#ef4444', '#fbbf24', '#fde047'][Math.floor(Math.random() * 4)], maxLife: 0.8, life: 0.8 };
    case 'heal':
      return { ...base, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2 - 1, size: 3 + Math.random() * 3, color: '#4ade80', maxLife: 0.8, life: 0.8 };
    case 'rain':
      return { ...base, x: x + (Math.random() - 0.5) * 400, vx: 0, vy: 4 + Math.random() * 3, size: 2, color: '#60a5fa', maxLife: 1.2, life: 1.2 };
    case 'chicken':
      return { ...base, vx: (Math.random() - 0.5) * 3, vy: -1, size: 16, color: '#fbbf24', maxLife: 2, life: 2, isChicken: true };
    case 'music':
      return { ...base, vx: (Math.random() - 0.5) * 1, vy: -1.5, size: 14, color: '#c084fc', maxLife: 1, life: 1, isText: true, text: ['♪', '♫', '♬'][Math.floor(Math.random() * 3)] };
    case 'stink':
      return { ...base, vx: (Math.random() - 0.5) * 2, vy: -1, size: 12, color: '#84cc16', maxLife: 0.8, life: 0.8, isText: true, text: '~' };
    case 'flash':
      return { ...base, vx: 0, vy: 0, size: 800, color: '#ffffff', maxLife: 0.3, life: 0.3, isFlash: true };
    case 'bubble':
      return { ...base, vx: (Math.random() - 0.5) * 1, vy: -Math.random() * 2, size: 6 + Math.random() * 8, color: '#7dd3fc', maxLife: 1, life: 1 };
    case 'blush':
      return { ...base, vx: 0, vy: -0.5, size: 12, color: '#fb7185', maxLife: 0.8, life: 0.8, isText: true, text: ['😊', '☺️'][Math.floor(Math.random() * 2)] };
    case 'confetti':
      return { ...base, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8 - 2, size: 4 + Math.random() * 3, color: ['#f43f5e', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'][Math.floor(Math.random() * 6)], maxLife: 1.5, life: 1.5 };
    case 'score':
      return { ...base, vx: 0, vy: -1.5, size: 14, color: '#fbbf24', maxLife: 1, life: 1, isText: true, text: `+${Math.floor(Math.random() * 50 + 10)}` };
    case 'spelltext':
      return { ...base, vx: 0, vy: -0.8, size: 16, color: '#e2e8f0', maxLife: 2, life: 2, isText: true, text: '' };
    default:
      return { ...base, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, size: 3, color: '#fff', maxLife: 0.5, life: 0.5 };
  }
}

export function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt / 60;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

export function clearParticles() {
  particles.length = 0;
}

// --- Screen Shake ---
let shakeIntensity = 0;
let shakeDecay = 0.92;

export function triggerShake(intensity = 8) {
  shakeIntensity = intensity;
}

function getShakeOffset() {
  if (shakeIntensity < 0.5) {
    shakeIntensity = 0;
    return { x: 0, y: 0 };
  }
  shakeIntensity *= shakeDecay;
  return {
    x: (Math.random() - 0.5) * shakeIntensity * 2,
    y: (Math.random() - 0.5) * shakeIntensity * 2
  };
}

// --- Spell Announcement ---
let spellAnnouncement = null;

export function showSpellAnnouncement(spell) {
  spellAnnouncement = {
    spell,
    timer: 120,
    maxTimer: 120
  };
}

// --- Main Render ---
export function render(ctx, canvas, gameState, monsters) {
  const shake = getShakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);

  const groundY = canvas.height * 0.78;

  // Background
  drawBackground(ctx, canvas, groundY);

  // Tower
  drawTower(ctx, canvas, groundY, gameState.hp);

  // Monsters
  monsters.forEach(m => drawMonster(ctx, m, groundY));

  // Particles
  drawParticles(ctx);

  // Spell announcement
  if (spellAnnouncement) {
    drawSpellAnnouncement(ctx, canvas, spellAnnouncement);
    spellAnnouncement.timer--;
    if (spellAnnouncement.timer <= 0) spellAnnouncement = null;
  }

  ctx.restore();
}

function drawBackground(ctx, canvas, groundY) {
  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#0f0a1e');
  skyGrad.addColorStop(0.4, '#1a103a');
  skyGrad.addColorStop(0.7, '#2d1b69');
  skyGrad.addColorStop(1, '#1e1145');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, groundY);

  // Stars
  const starSeed = 42;
  for (let i = 0; i < 60; i++) {
    const sx = ((starSeed * (i + 1) * 7919) % canvas.width);
    const sy = ((starSeed * (i + 1) * 6271) % (groundY * 0.7));
    const ss = ((i * 3571) % 3) + 1;
    const alpha = 0.3 + (Math.sin(Date.now() * 0.001 + i) + 1) * 0.3;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, ss * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon
  ctx.fillStyle = '#f5f5dc';
  ctx.shadowColor = '#f5f5dc';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(canvas.width - 100, 70, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Ground
  const groundGrad = ctx.createLinearGradient(0, groundY, 0, canvas.height);
  groundGrad.addColorStop(0, '#1a2e1a');
  groundGrad.addColorStop(0.3, '#162814');
  groundGrad.addColorStop(1, '#0d1a0d');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

  // Ground line
  ctx.strokeStyle = '#2d5a2d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  // Grass tufts
  ctx.strokeStyle = '#3a6b3a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < canvas.width; i += 15) {
    const h = 4 + ((i * 31) % 8);
    const sway = Math.sin(Date.now() * 0.002 + i * 0.1) * 2;
    ctx.beginPath();
    ctx.moveTo(i, groundY);
    ctx.lineTo(i + sway, groundY - h);
    ctx.stroke();
  }
}

function drawTower(ctx, canvas, groundY, hp) {
  const tx = 60;
  const towerH = 120;
  const towerW = 50;
  const towerBase = groundY;
  const towerTop = towerBase - towerH;

  // Tower body
  const tGrad = ctx.createLinearGradient(tx - towerW / 2, towerTop, tx + towerW / 2, towerBase);
  tGrad.addColorStop(0, '#4a4a5a');
  tGrad.addColorStop(0.5, '#3a3a4a');
  tGrad.addColorStop(1, '#2a2a3a');
  ctx.fillStyle = tGrad;
  ctx.fillRect(tx - towerW / 2, towerTop + 20, towerW, towerH - 20);

  // Tower top crenellations
  const crenW = towerW / 5;
  for (let i = 0; i < 5; i++) {
    if (i % 2 === 0) {
      ctx.fillStyle = '#5a5a6a';
      ctx.fillRect(tx - towerW / 2 + i * crenW, towerTop, crenW, 25);
    }
  }

  // Tower window (glowing)
  const glowAlpha = 0.6 + Math.sin(Date.now() * 0.003) * 0.3;
  ctx.fillStyle = `rgba(251, 191, 36, ${glowAlpha})`;
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.arc(tx, towerTop + 55, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Tower door
  ctx.fillStyle = '#1a1a2a';
  ctx.beginPath();
  ctx.moveTo(tx - 10, towerBase);
  ctx.lineTo(tx - 10, towerBase - 24);
  ctx.arc(tx, towerBase - 24, 10, Math.PI, 0);
  ctx.lineTo(tx + 10, towerBase);
  ctx.fill();

  // Wizard hat on top
  ctx.fillStyle = '#6d28d9';
  ctx.beginPath();
  ctx.moveTo(tx, towerTop - 15);
  ctx.lineTo(tx - 14, towerTop + 8);
  ctx.lineTo(tx + 14, towerTop + 8);
  ctx.closePath();
  ctx.fill();

  // Hat star
  ctx.fillStyle = '#fbbf24';
  ctx.font = '10px serif';
  ctx.textAlign = 'center';
  ctx.fillText('★', tx, towerTop + 2);

  // HP display below tower
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  let hearts = '';
  for (let i = 0; i < 5; i++) {
    hearts += i < hp ? '❤️' : '🖤';
  }
  ctx.fillText(hearts, tx, towerBase + 20);
}

function drawMonster(ctx, monster) {
  if (monster.dead) {
    const alpha = Math.max(0, 1 - monster.deathTimer / 30);
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate(monster.x, monster.y);
    ctx.scale(1 + monster.deathTimer / 30, 1 + monster.deathTimer / 30);
    drawMonsterBody(ctx, monster, 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
    return;
  }

  // Hit flash
  if (monster.hitFlash > 0) {
    ctx.save();
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 15;
  }

  // Frozen tint
  if (monster.frozen > 0) {
    ctx.save();
    ctx.shadowColor = '#67e8f9';
    ctx.shadowBlur = 10;
  }

  drawMonsterBody(ctx, monster, monster.x, monster.y);

  if (monster.hitFlash > 0 || monster.frozen > 0) ctx.restore();

  // HP bar
  if (monster.hp < monster.maxHp) {
    const barW = monster.size * 1.2;
    const barH = 4;
    const barX = monster.x - barW / 2;
    const barY = monster.y - monster.size - 8;
    ctx.fillStyle = '#1a1a2a';
    ctx.fillRect(barX, barY, barW, barH);
    const ratio = monster.hp / monster.maxHp;
    ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#fbbf24' : '#ef4444';
    ctx.fillRect(barX, barY, barW * ratio, barH);
  }
}

function drawMonsterBody(ctx, monster, x, y) {
  const s = monster.size;

  switch (monster.type) {
    case 'slime':
      // Blobby slime
      ctx.fillStyle = monster.frozen > 0 ? '#67e8f9' : monster.color;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.6, s * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = monster.colorDark;
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.1, s * 0.55, s * 0.35, 0, 0, Math.PI);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - 5, y - 4, 4, 0, Math.PI * 2);
      ctx.arc(x + 5, y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(x - 4, y - 3, 2, 0, Math.PI * 2);
      ctx.arc(x + 6, y - 3, 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'skeleton':
      ctx.fillStyle = monster.frozen > 0 ? '#67e8f9' : monster.color;
      // Skull
      ctx.beginPath();
      ctx.arc(x, y - s * 0.25, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Body
      ctx.fillRect(x - 3, y - s * 0.1, 6, s * 0.4);
      // Arms
      ctx.strokeStyle = monster.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x - 12, y + 8);
      ctx.moveTo(x + 3, y);
      ctx.lineTo(x + 12, y + 8);
      ctx.stroke();
      // Eye sockets
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(x - 4, y - s * 0.28, 2.5, 0, Math.PI * 2);
      ctx.arc(x + 4, y - s * 0.28, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'goblin':
      ctx.fillStyle = monster.frozen > 0 ? '#67e8f9' : monster.color;
      // Body
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.4, s * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ears
      ctx.beginPath();
      ctx.moveTo(x - s * 0.35, y - s * 0.2);
      ctx.lineTo(x - s * 0.6, y - s * 0.5);
      ctx.lineTo(x - s * 0.15, y - s * 0.3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + s * 0.35, y - s * 0.2);
      ctx.lineTo(x + s * 0.6, y - s * 0.5);
      ctx.lineTo(x + s * 0.15, y - s * 0.3);
      ctx.fill();
      // Eyes
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x - 4, y - 5, 4, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(x - 3, y - 5, 2, 0, Math.PI * 2);
      ctx.arc(x + 5, y - 5, 2, 0, Math.PI * 2);
      ctx.fill();
      break;

    case 'golem':
      ctx.fillStyle = monster.frozen > 0 ? '#67e8f9' : monster.color;
      // Body (big rectangle)
      ctx.fillRect(x - s * 0.4, y - s * 0.4, s * 0.8, s * 0.8);
      // Head
      ctx.fillStyle = monster.colorDark;
      ctx.fillRect(x - s * 0.25, y - s * 0.55, s * 0.5, s * 0.2);
      // Cracks
      ctx.strokeStyle = '#57534e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 5, y - s * 0.3);
      ctx.lineTo(x + 3, y);
      ctx.lineTo(x - 8, y + s * 0.2);
      ctx.stroke();
      // Eyes
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(x - 5, y - s * 0.47, 3, 0, Math.PI * 2);
      ctx.arc(x + 5, y - s * 0.47, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      break;

    case 'dragon':
      ctx.fillStyle = monster.frozen > 0 ? '#67e8f9' : monster.color;
      // Body
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.5, s * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = monster.colorDark;
      ctx.beginPath();
      ctx.ellipse(x - s * 0.45, y - s * 0.15, s * 0.2, s * 0.15, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Wings
      ctx.fillStyle = monster.color;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.2);
      ctx.lineTo(x + s * 0.5, y - s * 0.6);
      ctx.lineTo(x + s * 0.3, y - s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      // Eyes
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x - s * 0.5, y - s * 0.2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // Fire breath
      if (Math.random() > 0.92) {
        ctx.fillStyle = `rgba(249, 115, 22, ${0.4 + Math.random() * 0.4})`;
        ctx.beginPath();
        ctx.arc(x - s * 0.65, y - s * 0.1, 4 + Math.random() * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
  }
}

function drawParticles(ctx) {
  particles.forEach(p => {
    const alpha = Math.max(0, p.life / p.maxLife);

    if (p.isFlash) {
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.7})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    if (p.isChicken) {
      ctx.font = `${p.size}px serif`;
      ctx.globalAlpha = alpha;
      ctx.fillText('🐔', p.x, p.y);
      ctx.globalAlpha = 1;
      return;
    }

    if (p.isText) {
      ctx.font = `${p.size}px sans-serif`;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1;
      return;
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    if (p.type === 'bubble') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

function drawSpellAnnouncement(ctx, canvas, ann) {
  const progress = 1 - ann.timer / ann.maxTimer;
  let alpha;
  if (progress < 0.1) alpha = progress / 0.1;
  else if (progress > 0.7) alpha = (1 - progress) / 0.3;
  else alpha = 1;

  const y = canvas.height * 0.35;
  const scale = progress < 0.1 ? 0.5 + (progress / 0.1) * 0.5 : 1;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(canvas.width / 2, y);
  ctx.scale(scale, scale);

  // Background pill
  const text = `${ann.spell.emoji} ${ann.spell.name}`;
  const desc = ann.spell.description;
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  const tw = ctx.measureText(text).width;
  const pillW = Math.max(tw, 200) + 60;

  ctx.fillStyle = ann.spell.tier === 'powerful' ? 'rgba(109, 40, 217, 0.85)' : 'rgba(120, 113, 108, 0.85)';
  ctx.shadowColor = ann.spell.tier === 'powerful' ? '#7c3aed' : '#78716c';
  ctx.shadowBlur = 20;
  roundRect(ctx, -pillW / 2, -30, pillW, 75, 16);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Spell name
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);

  // Description
  ctx.font = '14px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(desc, 0, 28);

  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function getGroundY(canvas) {
  return canvas.height * 0.78;
}
