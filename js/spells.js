// ============================================
// SPELLS.JS — Spell Definitions & Random Selection
// ============================================

const SPELLS = [
  // === POWERFUL SPELLS (60% chance base) ===
  {
    name: 'Lightning Storm',
    emoji: '⚡',
    description: 'Thunder strikes all enemies!',
    type: 'damage',
    power: 3,
    tier: 'powerful',
    execute(monsters, addParticles, canvas) {
      monsters.forEach(m => {
        if (!m.dead) {
          m.hp -= this.power;
          addParticles('lightning', m.x, m.y, 8);
        }
      });
    }
  },
  {
    name: 'Inferno Wall',
    emoji: '🔥',
    description: 'A wall of fire scorches everything!',
    type: 'damage',
    power: 4,
    tier: 'powerful',
    execute(monsters, addParticles, canvas) {
      const wallX = canvas.width * 0.5;
      monsters.forEach(m => {
        if (!m.dead && m.x < wallX + 60) {
          m.hp -= this.power;
          addParticles('fire', m.x, m.y, 6);
        }
      });
      addParticles('firewall', wallX, canvas.height * 0.7, 20);
    }
  },
  {
    name: 'Absolute Zero',
    emoji: '❄️',
    description: 'Freeze all enemies solid!',
    type: 'freeze',
    power: 3,
    tier: 'powerful',
    execute(monsters, addParticles) {
      monsters.forEach(m => {
        if (!m.dead) {
          m.frozen = 180;
          m.hp -= 1;
          addParticles('ice', m.x, m.y, 5);
        }
      });
    }
  },
  {
    name: 'Death Ray',
    emoji: '💀',
    description: 'Instant kill on the nearest enemy!',
    type: 'instakill',
    power: 999,
    tier: 'powerful',
    execute(monsters, addParticles) {
      const alive = monsters.filter(m => !m.dead).sort((a, b) => a.x - b.x);
      if (alive.length > 0) {
        alive[0].hp = 0;
        addParticles('death', alive[0].x, alive[0].y, 12);
      }
    }
  },
  {
    name: 'Tornado',
    emoji: '🌪️',
    description: 'Blow enemies back!',
    type: 'pushback',
    power: 2,
    tier: 'powerful',
    execute(monsters, addParticles, canvas) {
      monsters.forEach(m => {
        if (!m.dead) {
          m.x += 150 + Math.random() * 100;
          m.hp -= this.power;
          if (m.x > canvas.width + 20) m.x = canvas.width + 20;
          addParticles('wind', m.x - 50, m.y, 8);
        }
      });
    }
  },
  {
    name: 'Meteor Strike',
    emoji: '☄️',
    description: 'A meteor crashes into the horde!',
    type: 'damage',
    power: 5,
    tier: 'powerful',
    execute(monsters, addParticles, canvas) {
      const cx = canvas.width * 0.55;
      const cy = canvas.height * 0.65;
      monsters.forEach(m => {
        if (!m.dead) {
          const dist = Math.hypot(m.x - cx, m.y - cy);
          if (dist < 150) {
            m.hp -= this.power;
            addParticles('fire', m.x, m.y, 4);
          }
        }
      });
      addParticles('explosion', cx, cy, 25);
    }
  },
  {
    name: 'Chain Lightning',
    emoji: '🔗',
    description: 'Lightning bounces between 3 enemies!',
    type: 'damage',
    power: 4,
    tier: 'powerful',
    execute(monsters, addParticles) {
      const alive = monsters.filter(m => !m.dead).slice(0, 3);
      alive.forEach(m => {
        m.hp -= this.power;
        addParticles('lightning', m.x, m.y, 6);
      });
    }
  },
  {
    name: 'Healing Light',
    emoji: '✨',
    description: 'Restore 1 HP to your tower!',
    type: 'heal',
    power: 1,
    tier: 'powerful',
    execute(monsters, addParticles, canvas, gameState) {
      gameState.hp = Math.min(gameState.hp + 1, 5);
      addParticles('heal', 70, canvas.height * 0.45, 15);
    }
  },

  // === USELESS / FUNNY SPELLS (40% chance base) ===
  {
    name: 'Mild Drizzle',
    emoji: '🌧️',
    description: 'Light rain. Enemies are slightly damp.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles, canvas) {
      addParticles('rain', canvas.width / 2, 0, 15);
    }
  },
  {
    name: 'Summon Chicken',
    emoji: '🐔',
    description: 'A chicken appears! It does nothing useful.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles, canvas) {
      addParticles('chicken', canvas.width * 0.4, canvas.height * 0.75, 1);
    }
  },
  {
    name: 'Annoying Song',
    emoji: '🎵',
    description: 'Enemies slow down for 0.5s out of sheer annoyance.',
    type: 'slow',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles) {
      monsters.forEach(m => {
        if (!m.dead) {
          m.frozen = 30;
          addParticles('music', m.x, m.y - 20, 3);
        }
      });
    }
  },
  {
    name: 'Stinky Sock',
    emoji: '🧦',
    description: 'You throw a sock. Enemies dodge sideways.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles) {
      monsters.forEach(m => {
        if (!m.dead) {
          m.y += (Math.random() - 0.5) * 40;
          addParticles('stink', m.x, m.y, 3);
        }
      });
    }
  },
  {
    name: 'Flash Photography',
    emoji: '📸',
    description: 'Enemies are blinded for 1 second!',
    type: 'slow',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles, canvas) {
      monsters.forEach(m => {
        if (!m.dead) m.frozen = 60;
      });
      addParticles('flash', canvas.width / 2, canvas.height / 2, 1);
    }
  },
  {
    name: 'Bubble Wrap',
    emoji: '🫧',
    description: 'Pop pop pop! Satisfying but useless.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles, canvas) {
      for (let i = 0; i < 10; i++) {
        addParticles('bubble', Math.random() * canvas.width, Math.random() * canvas.height, 1);
      }
    }
  },
  {
    name: 'Compliment',
    emoji: '💬',
    description: '"Nice armor!" The enemies blush.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles) {
      monsters.forEach(m => {
        if (!m.dead) addParticles('blush', m.x, m.y - 15, 2);
      });
    }
  },
  {
    name: 'Confetti Cannon',
    emoji: '🎉',
    description: 'Party time! Nothing happens though.',
    type: 'useless',
    power: 0,
    tier: 'useless',
    execute(monsters, addParticles, canvas) {
      addParticles('confetti', canvas.width / 2, canvas.height / 2, 30);
    }
  },
  {
    name: 'Tiny Fireball',
    emoji: '🕯️',
    description: 'A very small fire. Deals 1 damage to one enemy.',
    type: 'damage',
    power: 1,
    tier: 'useless',
    execute(monsters, addParticles) {
      const alive = monsters.filter(m => !m.dead);
      if (alive.length > 0) {
        const target = alive[0];
        target.hp -= 1;
        addParticles('fire', target.x, target.y, 2);
      }
    }
  }
];

export function getRandomSpell(combo) {
  const powerfulChance = Math.min(0.6 + combo * 0.05, 0.9);
  const isPowerful = Math.random() < powerfulChance;
  
  const pool = SPELLS.filter(s => isPowerful ? s.tier === 'powerful' : s.tier === 'useless');
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getAllSpells() {
  return SPELLS;
}
