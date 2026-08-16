// ============================================
// WORDS.JS — Word Pool, Scramble, Special Types & Daily
// ============================================

const WORD_POOL = {
  easy: [
    'fire','burn','cast','dark','dust','fade','glow','haze','iron','jade',
    'keen','lava','mist','nova','oath','pale','rage','sage','veil','wand',
    'arch','bolt','claw','doom','echo','fang','grip','howl','jinx','knot',
    'lure','mage','null','orbs','pyre','rune','scar','tomb','urge','void',
    'ward','yell','zeal','bane','core','dusk','envy','flux','grim','hunt',
    'idol','jolt','kill','link','myth','nest','omen','peak','rift','soul',
    'tusk','unit','harm','luck'
  ],
  medium: [
    'blaze','charm','decay','elixir','frost','ghost','haunt','ignite',
    'jewel','knife','lunar','magic','nerve','ocean','phase','quest',
    'realm','shade','torch','vigor','wrath','abyss','beast','chaos',
    'demon','ember','flame','grail','haven','ivory','judge','karma',
    'light','manor','nexus','onset','prism','quake','royal','storm',
    'thorn','ultra','valor','witch','xenon','yield','zodiac','armor',
    'brain','crypt','drain','earth','forge','gleam','honor','index',
    'joust','kneel','leech','marsh','night','oxide','plume','reign',
    'skull','trial','unity','viper','wound','crown','devil','exile'
  ],
  hard: [
    'ancient','balance','cascade','destiny','element','furnace',
    'gateway','harmony','illusion','javelin','kingdom','lantern',
    'majestic','natural','obscure','phantom','quarrel','rampart',
    'sorcery','tempest','upheaval','voltage','whisper','alchemy',
    'baptism','chimera','dungeon','eclipse','freedom','garrison',
    'heretic','inferno','justice','keeping','loyalty','miracle',
    'nocturne','outcast','pilgrim','rebirth','shelter','thunder',
    'unleash','vampire','warrior','zealous','arcanum','bulwark',
    'conjure','dragoon','enchant','fortune','grimoire','harbinger',
    'impulse','journey','kindred','monarch','nemesis','paradox'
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

function getPoolForWave(wave) {
  if (wave <= 3) return WORD_POOL.easy;
  if (wave <= 7) return Math.random() < 0.3 ? WORD_POOL.easy : WORD_POOL.medium;
  if (wave <= 12) return Math.random() < 0.2 ? WORD_POOL.medium : WORD_POOL.hard;
  return WORD_POOL.hard;
}

function pickSpecialType(wave) {
  if (wave < 2) return 'normal';
  const r = Math.random();
  if (wave >= 2 && r < 0.08) return 'gold';
  if (wave >= 5 && r < 0.18) return 'red';
  if (wave >= 3 && r < 0.23) return 'bonus';
  return 'normal';
}

export function getWordForWave(wave) {
  const pool = getPoolForWave(wave);
  const word = pool[Math.floor(Math.random() * pool.length)];
  const type = pickSpecialType(wave);
  return {
    original: word.toLowerCase(),
    scrambled: scrambleWord(word),
    type
  };
}

export function getTimeLimitForWord(word, wave) {
  const baseTime = {
    easy: 12,
    medium: 10,
    hard: 9
  };
  const len = word.original.length;
  let category = len <= 4 ? 'easy' : len <= 6 ? 'medium' : 'hard';
  let time = baseTime[category];

  // Special types
  if (word.type === 'red') time = 5;
  if (word.type === 'gold') time += 3;

  // Harder with waves
  time = Math.max(4, time - Math.floor(wave / 8));
  return time;
}

// --- Seeded Random for Daily Challenge ---
function seededRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (s >>> 0) / 0xFFFFFFFF;
  };
}

function getDailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

export function getDailyWord(index) {
  const rand = seededRandom(getDailySeed() + index * 7919);
  const allWords = [...WORD_POOL.easy, ...WORD_POOL.medium, ...WORD_POOL.hard];
  const word = allWords[Math.floor(rand() * allWords.length)];
  
  const typeRoll = rand();
  let type = 'normal';
  if (typeRoll < 0.1) type = 'gold';
  else if (typeRoll < 0.2) type = 'red';
  else if (typeRoll < 0.25) type = 'bonus';

  return {
    original: word.toLowerCase(),
    scrambled: scrambleWord(word),
    type
  };
}

export function revealHint(scrambled, original, revealedIndices) {
  const chars = scrambled.split('');
  const origChars = original.toUpperCase().split('');
  
  // Find first unrevealed position
  for (let i = 0; i < origChars.length; i++) {
    if (!revealedIndices.includes(i)) {
      revealedIndices.push(i);
      chars[i] = origChars[i];
      return { newScrambled: chars.join(''), revealedIndices, letter: origChars[i] };
    }
  }
  return null;
}
