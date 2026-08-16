// ============================================
// RENDERER.JS — Canvas Drawing & Particle System (v2)
// ============================================

const particles = [];

export function addParticles(type, x, y, count) {
  for (let i = 0; i < count; i++) {
    const p = createParticle(type, x, y);
    if (p) particles.push(p);
  }
}

function createParticle(type, x, y) {
  const base = { x, y, life: 1, maxLife: 1, type };
  switch (type) {
    case 'lightning': return { ...base, vx: (Math.random()-0.5)*6, vy: -Math.random()*4-2, size: 3+Math.random()*3, color: '#fbbf24', maxLife: 0.4, life: 0.4 };
    case 'fire': return { ...base, vx: (Math.random()-0.5)*2, vy: -Math.random()*3-1, size: 4+Math.random()*4, color: Math.random()>0.5?'#f97316':'#ef4444', maxLife: 0.6, life: 0.6 };
    case 'firewall': return { ...base, vx: (Math.random()-0.5)*4, vy: -Math.random()*5-2, size: 5+Math.random()*5, color: Math.random()>0.5?'#f97316':'#dc2626', maxLife: 0.8, life: 0.8 };
    case 'ice': return { ...base, vx: (Math.random()-0.5)*3, vy: (Math.random()-0.5)*3, size: 3+Math.random()*3, color: '#67e8f9', maxLife: 0.5, life: 0.5 };
    case 'death': return { ...base, vx: (Math.random()-0.5)*5, vy: (Math.random()-0.5)*5, size: 4+Math.random()*4, color: '#a855f7', maxLife: 0.7, life: 0.7 };
    case 'wind': return { ...base, vx: 3+Math.random()*4, vy: (Math.random()-0.5)*3, size: 3+Math.random()*2, color: '#a7f3d0', maxLife: 0.5, life: 0.5 };
    case 'explosion': return { ...base, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, size: 5+Math.random()*6, color: ['#f97316','#ef4444','#fbbf24','#fde047'][Math.floor(Math.random()*4)], maxLife: 0.8, life: 0.8 };
    case 'heal': return { ...base, vx: (Math.random()-0.5)*2, vy: -Math.random()*2-1, size: 3+Math.random()*3, color: '#4ade80', maxLife: 0.8, life: 0.8 };
    case 'rain': return { ...base, x: x+(Math.random()-0.5)*400, vx: 0, vy: 4+Math.random()*3, size: 2, color: '#60a5fa', maxLife: 1.2, life: 1.2 };
    case 'chicken': return { ...base, vx: (Math.random()-0.5)*3, vy: -1, size: 16, color: '#fbbf24', maxLife: 2, life: 2, isChicken: true };
    case 'music': return { ...base, vx: (Math.random()-0.5)*1, vy: -1.5, size: 14, color: '#c084fc', maxLife: 1, life: 1, isText: true, text: ['♪','♫','♬'][Math.floor(Math.random()*3)] };
    case 'stink': return { ...base, vx: (Math.random()-0.5)*2, vy: -1, size: 12, color: '#84cc16', maxLife: 0.8, life: 0.8, isText: true, text: '~' };
    case 'flash': return { ...base, vx: 0, vy: 0, size: 800, color: '#ffffff', maxLife: 0.3, life: 0.3, isFlash: true };
    case 'bubble': return { ...base, vx: (Math.random()-0.5)*1, vy: -Math.random()*2, size: 6+Math.random()*8, color: '#7dd3fc', maxLife: 1, life: 1 };
    case 'blush': return { ...base, vx: 0, vy: -0.5, size: 12, color: '#fb7185', maxLife: 0.8, life: 0.8, isText: true, text: '😊' };
    case 'confetti': return { ...base, vx: (Math.random()-0.5)*8, vy: (Math.random()-0.5)*8-2, size: 4+Math.random()*3, color: ['#f43f5e','#3b82f6','#22c55e','#eab308','#a855f7','#f97316'][Math.floor(Math.random()*6)], maxLife: 1.5, life: 1.5 };
    default: return { ...base, vx: (Math.random()-0.5)*3, vy: -Math.random()*3, size: 3, color: '#fff', maxLife: 0.5, life: 0.5 };
  }
}

export function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt / 60;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

export function clearParticles() { particles.length = 0; }

// --- Screen Shake ---
let shakeIntensity = 0;
export function triggerShake(intensity = 8) { shakeIntensity = intensity; }
function getShakeOffset() {
  if (shakeIntensity < 0.5) { shakeIntensity = 0; return { x: 0, y: 0 }; }
  shakeIntensity *= 0.92;
  return { x: (Math.random()-0.5)*shakeIntensity*2, y: (Math.random()-0.5)*shakeIntensity*2 };
}

// --- Spell Announcement ---
let spellAnnouncement = null;
export function showSpellAnnouncement(spell) { spellAnnouncement = { spell, timer: 120, maxTimer: 120 }; }

// --- Achievement Popup Queue ---
const achievementQueue = [];
let currentAchievementPopup = null;

export function queueAchievementPopup(achievement) {
  achievementQueue.push({ ...achievement, timer: 150 });
}

function updateAchievementPopup() {
  if (!currentAchievementPopup && achievementQueue.length > 0) {
    currentAchievementPopup = achievementQueue.shift();
  }
  if (currentAchievementPopup) {
    currentAchievementPopup.timer--;
    if (currentAchievementPopup.timer <= 0) currentAchievementPopup = null;
  }
}

// --- Main Render ---
export function render(ctx, canvas, gameState, monsters) {
  const shake = getShakeOffset();
  ctx.save();
  ctx.translate(shake.x, shake.y);
  const groundY = canvas.height * 0.78;

  drawBackground(ctx, canvas, groundY);
  drawTower(ctx, canvas, groundY, gameState.hp, gameState.maxHp || 5);
  monsters.forEach(m => drawMonster(ctx, m));
  drawParticles(ctx);

  if (spellAnnouncement) {
    drawSpellAnnouncement(ctx, canvas, spellAnnouncement);
    spellAnnouncement.timer--;
    if (spellAnnouncement.timer <= 0) spellAnnouncement = null;
  }

  // Achievement popup
  updateAchievementPopup();
  if (currentAchievementPopup) {
    drawAchievementPopup(ctx, canvas, currentAchievementPopup);
  }

  // Pause overlay
  if (gameState.state === 'paused') {
    drawPauseOverlay(ctx, canvas);
  }

  ctx.restore();
}

// --- Background ---
function drawBackground(ctx, canvas, groundY) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
  skyGrad.addColorStop(0, '#0f0a1e');
  skyGrad.addColorStop(0.4, '#1a103a');
  skyGrad.addColorStop(0.7, '#2d1b69');
  skyGrad.addColorStop(1, '#1e1145');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, groundY);

  for (let i = 0; i < 60; i++) {
    const sx = ((42 * (i+1) * 7919) % canvas.width);
    const sy = ((42 * (i+1) * 6271) % (groundY * 0.7));
    const alpha = 0.3 + (Math.sin(Date.now() * 0.001 + i) + 1) * 0.3;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, ((i*3571)%3+1)*0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f5f5dc';
  ctx.shadowColor = '#f5f5dc'; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(canvas.width - 100, 70, 28, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  const groundGrad = ctx.createLinearGradient(0, groundY, 0, canvas.height);
  groundGrad.addColorStop(0, '#1a2e1a');
  groundGrad.addColorStop(0.3, '#162814');
  groundGrad.addColorStop(1, '#0d1a0d');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

  ctx.strokeStyle = '#2d5a2d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(canvas.width, groundY); ctx.stroke();

  ctx.strokeStyle = '#3a6b3a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < canvas.width; i += 15) {
    const h = 4 + ((i * 31) % 8);
    const sway = Math.sin(Date.now() * 0.002 + i * 0.1) * 2;
    ctx.beginPath(); ctx.moveTo(i, groundY); ctx.lineTo(i + sway, groundY - h); ctx.stroke();
  }
}

// --- Tower ---
function drawTower(ctx, canvas, groundY, hp, maxHp) {
  const tx = 60, towerH = 120, towerW = 50;
  const towerTop = groundY - towerH;

  const tGrad = ctx.createLinearGradient(tx-towerW/2, towerTop, tx+towerW/2, groundY);
  tGrad.addColorStop(0, '#4a4a5a'); tGrad.addColorStop(0.5, '#3a3a4a'); tGrad.addColorStop(1, '#2a2a3a');
  ctx.fillStyle = tGrad;
  ctx.fillRect(tx-towerW/2, towerTop+20, towerW, towerH-20);

  const crenW = towerW / 5;
  for (let i = 0; i < 5; i++) {
    if (i % 2 === 0) { ctx.fillStyle = '#5a5a6a'; ctx.fillRect(tx-towerW/2+i*crenW, towerTop, crenW, 25); }
  }

  const glowAlpha = 0.6 + Math.sin(Date.now() * 0.003) * 0.3;
  ctx.fillStyle = `rgba(251,191,36,${glowAlpha})`;
  ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 15;
  ctx.beginPath(); ctx.arc(tx, towerTop+55, 8, 0, Math.PI*2); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#1a1a2a';
  ctx.beginPath();
  ctx.moveTo(tx-10, groundY); ctx.lineTo(tx-10, groundY-24);
  ctx.arc(tx, groundY-24, 10, Math.PI, 0);
  ctx.lineTo(tx+10, groundY); ctx.fill();

  ctx.fillStyle = '#6d28d9';
  ctx.beginPath(); ctx.moveTo(tx, towerTop-15); ctx.lineTo(tx-14, towerTop+8); ctx.lineTo(tx+14, towerTop+8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fbbf24'; ctx.font = '10px serif'; ctx.textAlign = 'center';
  ctx.fillText('★', tx, towerTop+2);

  ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
  let hearts = '';
  for (let i = 0; i < maxHp; i++) hearts += i < hp ? '❤️' : '🖤';
  ctx.fillText(hearts, tx, groundY + 20);
}

// --- Monster Drawing ---
function drawMonster(ctx, monster) {
  if (monster.dead) {
    const alpha = Math.max(0, 1 - monster.deathTimer / 30);
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha;
    ctx.save(); ctx.translate(monster.x, monster.y);
    ctx.scale(1+monster.deathTimer/30, 1+monster.deathTimer/30);
    drawMonsterBody(ctx, monster, 0, 0); ctx.restore();
    ctx.globalAlpha = 1; return;
  }

  if (monster.hitFlash > 0 || monster.frozen > 0) {
    ctx.save();
    ctx.shadowColor = monster.frozen > 0 ? '#67e8f9' : '#ffffff';
    ctx.shadowBlur = monster.frozen > 0 ? 10 : 15;
  }

  drawMonsterBody(ctx, monster, monster.x, monster.y);
  if (monster.hitFlash > 0 || monster.frozen > 0) ctx.restore();

  if (monster.hp < monster.maxHp) {
    const barW = monster.size * 1.2, barH = 4;
    const barX = monster.x - barW/2, barY = monster.y - monster.size - 8;
    ctx.fillStyle = '#1a1a2a'; ctx.fillRect(barX, barY, barW, barH);
    const ratio = monster.hp / monster.maxHp;
    ctx.fillStyle = ratio > 0.5 ? '#4ade80' : ratio > 0.25 ? '#fbbf24' : '#ef4444';
    ctx.fillRect(barX, barY, barW * ratio, barH);
  }
}

function drawMonsterBody(ctx, m, x, y) {
  const s = m.size;
  const fc = m.frozen > 0 ? '#67e8f9' : m.color;
  switch (m.type) {
    case 'slime':
      ctx.fillStyle = fc;
      ctx.beginPath(); ctx.ellipse(x, y, s*0.6, s*0.45, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = m.colorDark;
      ctx.beginPath(); ctx.ellipse(x, y+s*0.1, s*0.55, s*0.35, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x-5,y-4,4,0,Math.PI*2); ctx.arc(x+5,y-4,4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(x-4,y-3,2,0,Math.PI*2); ctx.arc(x+6,y-3,2,0,Math.PI*2); ctx.fill();
      break;
    case 'skeleton':
      ctx.fillStyle = fc;
      ctx.beginPath(); ctx.arc(x, y-s*0.25, s*0.3, 0, Math.PI*2); ctx.fill();
      ctx.fillRect(x-3, y-s*0.1, 6, s*0.4);
      ctx.strokeStyle = m.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x-3,y); ctx.lineTo(x-12,y+8); ctx.moveTo(x+3,y); ctx.lineTo(x+12,y+8); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(x-4,y-s*0.28,2.5,0,Math.PI*2); ctx.arc(x+4,y-s*0.28,2.5,0,Math.PI*2); ctx.fill();
      break;
    case 'goblin':
      ctx.fillStyle = fc;
      ctx.beginPath(); ctx.ellipse(x, y, s*0.4, s*0.5, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x-s*0.35,y-s*0.2); ctx.lineTo(x-s*0.6,y-s*0.5); ctx.lineTo(x-s*0.15,y-s*0.3); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x+s*0.35,y-s*0.2); ctx.lineTo(x+s*0.6,y-s*0.5); ctx.lineTo(x+s*0.15,y-s*0.3); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x-4,y-5,4,0,Math.PI*2); ctx.arc(x+4,y-5,4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(x-3,y-5,2,0,Math.PI*2); ctx.arc(x+5,y-5,2,0,Math.PI*2); ctx.fill();
      break;
    case 'golem':
      ctx.fillStyle = fc;
      ctx.fillRect(x-s*0.4, y-s*0.4, s*0.8, s*0.8);
      ctx.fillStyle = m.colorDark; ctx.fillRect(x-s*0.25, y-s*0.55, s*0.5, s*0.2);
      ctx.strokeStyle = '#57534e'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x-5,y-s*0.3); ctx.lineTo(x+3,y); ctx.lineTo(x-8,y+s*0.2); ctx.stroke();
      ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(x-5,y-s*0.47,3,0,Math.PI*2); ctx.arc(x+5,y-s*0.47,3,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      break;
    case 'dragon':
      ctx.fillStyle = fc;
      ctx.beginPath(); ctx.ellipse(x, y, s*0.5, s*0.35, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = m.colorDark;
      ctx.beginPath(); ctx.ellipse(x-s*0.45, y-s*0.15, s*0.2, s*0.15, -0.3, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = m.color; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(x,y-s*0.2); ctx.lineTo(x+s*0.5,y-s*0.6); ctx.lineTo(x+s*0.3,y-s*0.1); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fbbf24'; ctx.shadowColor = '#f97316'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(x-s*0.5,y-s*0.2,3,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      if (Math.random() > 0.92) {
        ctx.fillStyle = `rgba(249,115,22,${0.4+Math.random()*0.4})`;
        ctx.beginPath(); ctx.arc(x-s*0.65,y-s*0.1,4+Math.random()*4,0,Math.PI*2); ctx.fill();
      }
      break;
  }
}

// --- Particles Drawing ---
function drawParticles(ctx) {
  particles.forEach(p => {
    const alpha = Math.max(0, p.life / p.maxLife);
    if (p.isFlash) {
      ctx.fillStyle = `rgba(255,255,255,${alpha*0.7})`;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); return;
    }
    if (p.isChicken) {
      ctx.font = `${p.size}px serif`; ctx.globalAlpha = alpha;
      ctx.fillText('🐔', p.x, p.y); ctx.globalAlpha = 1; return;
    }
    if (p.isText) {
      ctx.font = `${p.size}px sans-serif`; ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha; ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; return;
    }
    ctx.globalAlpha = alpha; ctx.fillStyle = p.color;
    if (p.type === 'bubble') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI*2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size*alpha, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

// --- Spell Announcement ---
function drawSpellAnnouncement(ctx, canvas, ann) {
  const progress = 1 - ann.timer / ann.maxTimer;
  let alpha = progress < 0.1 ? progress/0.1 : progress > 0.7 ? (1-progress)/0.3 : 1;
  const scale = progress < 0.1 ? 0.5+(progress/0.1)*0.5 : 1;

  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(canvas.width/2, canvas.height*0.35);
  ctx.scale(scale, scale);

  const text = `${ann.spell.emoji} ${ann.spell.name}`;
  ctx.font = 'bold 28px "Segoe UI", sans-serif';
  const tw = ctx.measureText(text).width;
  const pillW = Math.max(tw, 200) + 60;

  ctx.fillStyle = ann.spell.tier === 'powerful' ? 'rgba(109,40,217,0.85)' : 'rgba(120,113,108,0.85)';
  ctx.shadowColor = ann.spell.tier === 'powerful' ? '#7c3aed' : '#78716c';
  ctx.shadowBlur = 20;
  roundRect(ctx, -pillW/2, -30, pillW, 75, 16); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.font = '14px "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(ann.spell.description, 0, 28);
  ctx.restore();
}

// --- Achievement Popup ---
function drawAchievementPopup(ctx, canvas, ach) {
  const progress = 1 - ach.timer / 150;
  let alpha = progress < 0.1 ? progress/0.1 : progress > 0.8 ? (1-progress)/0.2 : 1;
  const slideY = progress < 0.1 ? 30 * (1-progress/0.1) : 0;

  ctx.save(); ctx.globalAlpha = alpha;
  const x = canvas.width - 220, y = 60 + slideY;

  ctx.fillStyle = 'rgba(30,20,60,0.9)';
  ctx.shadowColor = '#fbbf24'; ctx.shadowBlur = 12;
  roundRect(ctx, x, y, 200, 55, 10); ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(251,191,36,0.5)'; ctx.lineWidth = 1;
  roundRect(ctx, x, y, 200, 55, 10); ctx.stroke();

  ctx.font = '10px sans-serif'; ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'left'; ctx.fillText('🏆 ACHIEVEMENT UNLOCKED', x+12, y+16);
  ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`${ach.emoji} ${ach.name}`, x+12, y+35);
  ctx.font = '11px sans-serif'; ctx.fillStyle = '#94a3b8';
  ctx.fillText(ach.desc, x+12, y+48);
  ctx.restore();
}

// --- Pause Overlay ---
function drawPauseOverlay(ctx, canvas) {
  ctx.fillStyle = 'rgba(5,3,12,0.7)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.font = 'bold 48px "Segoe UI", sans-serif';
  ctx.fillStyle = '#a78bfa';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 20;
  ctx.fillText('⏸ PAUSED', canvas.width/2, canvas.height/2 - 20);
  ctx.shadowBlur = 0;

  ctx.font = '16px "Segoe UI", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Press ESC or click Resume to continue', canvas.width/2, canvas.height/2 + 25);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x+r, y); ctx.lineTo(x+w-r, y);
  ctx.quadraticCurveTo(x+w, y, x+w, y+r); ctx.lineTo(x+w, y+h-r);
  ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h); ctx.lineTo(x+r, y+h);
  ctx.quadraticCurveTo(x, y+h, x, y+h-r); ctx.lineTo(x, y+r);
  ctx.quadraticCurveTo(x, y, x+r, y); ctx.closePath();
}

export function getGroundY(canvas) { return canvas.height * 0.78; }
