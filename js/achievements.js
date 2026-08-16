// ============================================
// ACHIEVEMENTS.JS — Achievement Tracking
// ============================================

const STORAGE_KEY = 'wordzard_achievements';

const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', emoji: '🗡️', desc: 'Kill your first monster', check: s => s.totalKills >= 1 },
  { id: 'combo_5', name: 'Getting Warmed Up', emoji: '🔥', desc: 'Reach 5x combo', check: s => s.maxCombo >= 5 },
  { id: 'combo_10', name: 'Unstoppable', emoji: '💥', desc: 'Reach 10x combo', check: s => s.maxCombo >= 10 },
  { id: 'wave_10', name: 'Apprentice Wizard', emoji: '🧙', desc: 'Reach wave 10', check: s => s.maxWave >= 10 },
  { id: 'wave_20', name: 'Grand Sorcerer', emoji: '🧙‍♂️', desc: 'Reach wave 20', check: s => s.maxWave >= 20 },
  { id: 'dragon_slayer', name: 'Dragon Slayer', emoji: '🐉', desc: 'Defeat a Dragon', check: s => s.dragonsKilled >= 1 },
  { id: 'chicken_fan', name: 'Chicken Enthusiast', emoji: '🐔', desc: 'Summon 3 chickens in one run', check: s => s.chickensThisRun >= 3 },
  { id: 'useless_streak', name: 'Cursed Luck', emoji: '🍀', desc: 'Get 5 useless spells in a row', check: s => s.uselessStreak >= 5 },
  { id: 'speed_demon', name: 'Speed Demon', emoji: '⚡', desc: 'Solve a word in under 2 seconds', check: s => s.fastestSolve < 2 },
  { id: 'survivor', name: 'Survivor', emoji: '💪', desc: 'Win a wave with only 1 HP left', check: s => s.survivedAt1HP },
  { id: 'no_hints', name: 'Purist', emoji: '🎯', desc: 'Complete 5 waves without using hints', check: s => s.wavesNoHints >= 5 },
  { id: 'daily_done', name: 'Daily Warrior', emoji: '📅', desc: 'Complete a Daily Challenge', check: s => s.dailyCompleted },
  { id: 'score_1000', name: 'Score Hunter', emoji: '🏅', desc: 'Score over 1000 points', check: s => s.score >= 1000 },
  { id: 'score_5000', name: 'Legend', emoji: '🏆', desc: 'Score over 5000 points', check: s => s.score >= 5000 },
  { id: 'gold_word', name: 'Golden Touch', emoji: '✨', desc: 'Solve a golden word', check: s => s.goldWordsSolved >= 1 },
];

function getUnlockedIds() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function saveUnlocked(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch (e) { /* ignore */ }
}

export function checkAchievements(stats) {
  const unlocked = getUnlockedIds();
  const newlyUnlocked = [];

  ACHIEVEMENTS.forEach(a => {
    if (!unlocked.includes(a.id) && a.check(stats)) {
      unlocked.push(a.id);
      newlyUnlocked.push(a);
    }
  });

  if (newlyUnlocked.length > 0) saveUnlocked(unlocked);
  return newlyUnlocked;
}

export function getUnlockedAchievements() {
  const ids = getUnlockedIds();
  return ACHIEVEMENTS.filter(a => ids.includes(a.id));
}

export function getAllAchievements() {
  const ids = getUnlockedIds();
  return ACHIEVEMENTS.map(a => ({ ...a, unlocked: ids.includes(a.id) }));
}

export function resetAchievements() {
  localStorage.removeItem(STORAGE_KEY);
}

export function createDefaultStats() {
  return {
    totalKills: 0,
    maxCombo: 0,
    maxWave: 0,
    dragonsKilled: 0,
    chickensThisRun: 0,
    uselessStreak: 0,
    fastestSolve: Infinity,
    survivedAt1HP: false,
    wavesNoHints: 0,
    dailyCompleted: false,
    score: 0,
    goldWordsSolved: 0
  };
}
