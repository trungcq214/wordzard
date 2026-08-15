// ============================================
// MONSTERS.JS — Monster Types & Wave System
// ============================================

const MONSTER_TYPES = {
  slime: {
    name: 'Slime',
    emoji: '🟢',
    baseHp: 2,
    speed: 0.4,
    size: 22,
    color: '#4ade80',
    colorDark: '#16a34a',
    bounceSpeed: 0.06,
    scoreValue: 10
  },
  skeleton: {
    name: 'Skeleton',
    emoji: '💀',
    baseHp: 3,
    speed: 0.7,
    size: 26,
    color: '#e2e8f0',
    colorDark: '#94a3b8',
    bounceSpeed: 0.08,
    scoreValue: 20
  },
  goblin: {
    name: 'Goblin',
    emoji: '👺',
    baseHp: 2,
    speed: 1.1,
    size: 20,
    color: '#fb923c',
    colorDark: '#c2410c',
    bounceSpeed: 0.1,
    scoreValue: 25
  },
  golem: {
    name: 'Golem',
    emoji: '🗿',
    baseHp: 8,
    speed: 0.3,
    size: 36,
    color: '#78716c',
    colorDark: '#44403c',
    bounceSpeed: 0.04,
    scoreValue: 40
  },
  dragon: {
    name: 'Dragon',
    emoji: '🐉',
    baseHp: 15,
    speed: 0.5,
    size: 42,
    color: '#f43f5e',
    colorDark: '#9f1239',
    bounceSpeed: 0.05,
    scoreValue: 100
  }
};

export function createMonster(type, x, y, waveNumber) {
  const t = MONSTER_TYPES[type];
  const hpScale = 1 + (waveNumber - 1) * 0.25;
  const speedScale = 1 + (waveNumber - 1) * 0.04;
  return {
    type,
    name: t.name,
    x,
    y,
    baseY: y,
    hp: Math.ceil(t.baseHp * hpScale),
    maxHp: Math.ceil(t.baseHp * hpScale),
    speed: t.speed * speedScale,
    size: t.size,
    color: t.color,
    colorDark: t.colorDark,
    bounceSpeed: t.bounceSpeed,
    scoreValue: t.scoreValue,
    dead: false,
    frozen: 0,
    deathTimer: 0,
    bouncePhase: Math.random() * Math.PI * 2,
    hitFlash: 0
  };
}

export function spawnWave(waveNumber, canvasWidth, groundY) {
  const monsters = [];
  let count, types;

  if (waveNumber % 5 === 0) {
    // Boss wave
    const bossY = groundY - MONSTER_TYPES.dragon.size;
    monsters.push(createMonster('dragon', canvasWidth + 50, bossY, waveNumber));
    // Plus some minions
    count = Math.min(2 + Math.floor(waveNumber / 5), 6);
    for (let i = 0; i < count; i++) {
      const type = Math.random() < 0.5 ? 'skeleton' : 'goblin';
      const t = MONSTER_TYPES[type];
      const x = canvasWidth + 100 + i * (60 + Math.random() * 40);
      const y = groundY - t.size + (Math.random() - 0.5) * 20;
      monsters.push(createMonster(type, x, y, waveNumber));
    }
  } else {
    // Normal wave
    count = Math.min(3 + Math.floor(waveNumber * 0.8), 12);
    
    if (waveNumber <= 2) {
      types = ['slime'];
    } else if (waveNumber <= 4) {
      types = ['slime', 'skeleton'];
    } else if (waveNumber <= 7) {
      types = ['slime', 'skeleton', 'goblin'];
    } else {
      types = ['skeleton', 'goblin', 'golem'];
    }

    for (let i = 0; i < count; i++) {
      const type = types[Math.floor(Math.random() * types.length)];
      const t = MONSTER_TYPES[type];
      const x = canvasWidth + 50 + i * (50 + Math.random() * 50);
      const y = groundY - t.size + (Math.random() - 0.5) * 20;
      monsters.push(createMonster(type, x, y, waveNumber));
    }
  }

  return monsters;
}

export function updateMonster(monster, dt) {
  if (monster.dead) {
    monster.deathTimer += dt;
    return;
  }

  if (monster.frozen > 0) {
    monster.frozen -= dt;
    return;
  }

  monster.x -= monster.speed * dt;
  monster.bouncePhase += monster.bounceSpeed * dt;
  monster.y = monster.baseY + Math.sin(monster.bouncePhase) * 4;

  if (monster.hitFlash > 0) monster.hitFlash -= dt;
  if (monster.hp <= 0) {
    monster.dead = true;
    monster.deathTimer = 0;
  }
}

export function getMonsterTypes() {
  return MONSTER_TYPES;
}
