// ============================================
// WORDS.JS — Word Pool & Scramble Logic
// ============================================

const WORD_POOL = {
  easy: [
    'fire', 'burn', 'cast', 'dark', 'dust', 'fade', 'glow', 'haze', 'iron',
    'jade', 'keen', 'lava', 'mist', 'nova', 'oath', 'pale', 'rage', 'sage',
    'veil', 'wand', 'arch', 'bolt', 'claw', 'doom', 'echo', 'fang', 'grip',
    'howl', 'jinx', 'knot', 'lure', 'mage', 'null', 'orbs', 'pyre', 'rune',
    'scar', 'tomb', 'urge', 'void', 'ward', 'yell', 'zeal', 'bane', 'core',
    'dusk', 'envy', 'flux', 'grim', 'hunt', 'idol', 'jolt', 'kill', 'link',
    'myth', 'nest', 'omen', 'peak', 'rift', 'soul', 'tusk', 'unit', 'venom'
  ],
  medium: [
    'blaze', 'charm', 'decay', 'elixir', 'frost', 'ghost', 'haunt', 'ignite',
    'jewel', 'knife', 'lunar', 'magic', 'nerve', 'ocean', 'phase', 'quest',
    'realm', 'shade', 'torch', 'vigor', 'wrath', 'abyss', 'beast', 'chaos',
    'demon', 'ember', 'flame', 'grail', 'haven', 'ivory', 'judge', 'karma',
    'light', 'manor', 'nexus', 'onset', 'prism', 'quake', 'royal', 'storm',
    'thorn', 'ultra', 'valor', 'witch', 'xenon', 'yield', 'zodiac', 'armor',
    'brain', 'crypt', 'drain', 'earth', 'forge', 'gleam', 'honor', 'index',
    'joust', 'kneel', 'leech', 'marsh', 'night', 'oxide', 'plume', 'reign',
    'skull', 'trial', 'unity', 'viper', 'wound', 'crown', 'devil', 'exile'
  ],
  hard: [
    'ancient', 'balance', 'cascade', 'destiny', 'element', 'furnace',
    'gateway', 'harmony', 'illusion', 'javelin', 'kingdom', 'lantern',
    'majestic', 'natural', 'obscure', 'phantom', 'quarrel', 'rampart',
    'sorcery', 'tempest', 'upheaval', 'voltage', 'whisper', 'alchemy',
    'baptism', 'chimera', 'dungeon', 'eclipse', 'freedom', 'garrison',
    'heretic', 'inferno', 'justice', 'keeping', 'loyalty', 'miracle',
    'nocturne', 'outcast', 'pilgrim', 'rebirth', 'shelter', 'thunder',
    'unleash', 'vampire', 'warrior', 'zealous', 'arcanum', 'bulwark',
    'conjure', 'dragoon', 'enchant', 'fortune', 'grimoire', 'harbinger',
    'impulse', 'journey', 'kindred', 'labyrinth', 'monarch', 'nemesis'
  ]
};

export function scrambleWord(word) {
  const letters = word.split('');
  let scrambled;
  let attempts = 0;
  do {
    scrambled = [...letters];
    for (let i = scrambled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
    }
    attempts++;
  } while (scrambled.join('') === word && attempts < 20);
  return scrambled.join('').toUpperCase();
}

export function getWordForWave(wave) {
  let pool;
  if (wave <= 3) {
    pool = WORD_POOL.easy;
  } else if (wave <= 7) {
    pool = Math.random() < 0.3 ? WORD_POOL.easy : WORD_POOL.medium;
  } else if (wave <= 12) {
    pool = Math.random() < 0.2 ? WORD_POOL.medium : WORD_POOL.hard;
  } else {
    pool = WORD_POOL.hard;
  }
  const word = pool[Math.floor(Math.random() * pool.length)];
  return {
    original: word.toLowerCase(),
    scrambled: scrambleWord(word)
  };
}
