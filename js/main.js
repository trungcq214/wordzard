// ============================================
// MAIN.JS — Game Loop, State & All Systems (v2)
// ============================================

import { getWordForWave, getTimeLimitForWord, getDailyWord, revealHint } from './words.js';
import { getSpellChoices } from './spells.js';
import { spawnWave, updateMonster, speedUpMonsters } from './monsters.js';
import { render, addParticles, updateParticles, clearParticles, triggerShake, showSpellAnnouncement, getGroundY, queueAchievementPopup } from './renderer.js';
import { saveScore, getTopScores, isHighScore, saveDailyScore, getDailyScores, hasPlayedToday } from './leaderboard.js';
import { checkAchievements, createDefaultStats } from './achievements.js';
import { initAudio, playCorrect, playWrong, playSpellPowerful, playSpellUseless, playMonsterDeath, playDamage, playExplosion, playWaveComplete, playGameOver, playUIClick, playHint, playTimerWarning, toggleSfx, isSfxEnabled } from './audio.js';

// --- Canvas ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
function resizeCanvas() { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- DOM Elements ---
const wordDisplay = document.getElementById('wordDisplay');
const wordInput = document.getElementById('wordInput');
const hud = document.getElementById('hud');
const hudWave = document.getElementById('hudWave');
const hudScore = document.getElementById('hudScore');
const hudCombo = document.getElementById('hudCombo');
const fpsDisplay = document.getElementById('fpsDisplay');
const menuScreen = document.getElementById('menuScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const dailyBtn = document.getElementById('dailyBtn');
const restartBtn = document.getElementById('restartBtn');
const finalScore = document.getElementById('finalScore');
const finalWave = document.getElementById('finalWave');
const nameInput = document.getElementById('nameInput');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const leaderboardList = document.getElementById('leaderboardList');
const inputSection = document.getElementById('inputSection');
const spellHint = document.getElementById('spellHint');
const timerBar = document.getElementById('timerBar');
const timerFill = document.getElementById('timerFill');
const wordTypeIndicator = document.getElementById('wordTypeIndicator');
const hintBtn = document.getElementById('hintBtn');
const hintCount = document.getElementById('hintCount');
const pauseBtn = document.getElementById('pauseBtn');
const resumeBtn = document.getElementById('resumeBtn');
const soundBtn = document.getElementById('soundBtn');
const spellCardsContainer = document.getElementById('spellCards');
const upgradeContainer = document.getElementById('upgradeScreen');
const upgradeOptions = document.getElementById('upgradeOptions');
const dailyBadge = document.getElementById('dailyBadge');
const pauseOverlay = document.getElementById('pauseOverlay');

// --- Upgrades Pool ---
const UPGRADES = [
  { id: 'hp', name: '+1 Max HP', emoji: '🛡️', desc: 'Increase max HP by 1', apply: g => { g.maxHp++; g.hp = Math.min(g.hp + 1, g.maxHp); } },
  { id: 'time', name: '+3s Timer', emoji: '⏱️', desc: 'Extra 3 seconds per word', apply: g => { g.bonusTime += 3; } },
  { id: 'spell', name: 'Spell Luck +10%', emoji: '💎', desc: 'More powerful spells', apply: g => { g.spellBonus += 0.1; } },
  { id: 'hint', name: '+1 Hint', emoji: '💡', desc: 'One extra hint per word', apply: g => { g.maxHints++; } },
  { id: 'combo', name: 'Combo Shield', emoji: '🔰', desc: "Wrong answer won't break combo", apply: g => { g.comboShield = true; } },
  { id: 'score', name: '2x Score', emoji: '💰', desc: 'Double score for next wave', apply: g => { g.scoreMultiplier = 2; } },
  { id: 'heal', name: 'Full Heal', emoji: '❤️‍🩹', desc: 'Restore all HP', apply: g => { g.hp = g.maxHp; } },
  { id: 'slow', name: 'Slow Aura', emoji: '🐌', desc: 'Monsters 20% slower next wave', apply: g => { g.slowAura = true; } },
];

// --- Game State ---
let gameState = createFreshState();
let lastTime = 0, frameCount = 0, currentFps = 0;
let wordStartTime = 0; // for speed tracking
let _pausedWordText = ''; // stored securely in closure

function createFreshState() {
  return {
    state: 'menu',
    hp: 5, maxHp: 5,
    score: 0, wave: 1, combo: 0,
    monsters: [],
    currentWord: null,
    spellChoices: null,
    lastSpell: null,
    waveCleared: false, waveDelay: 0,
    wordsCompleted: 0,
    hintsUsed: 0, maxHints: 2,
    revealedIndices: [],
    bonusTime: 0, spellBonus: 0,
    comboShield: false, scoreMultiplier: 1, slowAura: false,
    wordTimer: 0, wordTimerMax: 0,
    timerWarningPlayed: false,
    isDaily: false, dailyWordIndex: 0,
    uselessStreak: 0,
    hintsUsedThisWave: false,
    wavesNoHints: 0,
    stats: createDefaultStats()
  };
}

// --- Start Game ---
function startGame(daily = false) {
  initAudio();
  gameState = createFreshState();
  gameState.state = 'playing';
  gameState.isDaily = daily;

  if (daily) {
    gameState.dailyWordIndex = 0;
    dailyBadge.classList.remove('hidden');
  } else {
    dailyBadge.classList.add('hidden');
  }

  clearParticles();
  spawnNewWave();
  generateWord();

  menuScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  inputSection.classList.remove('hidden');
  pauseBtn.classList.remove('hidden');
  spellCardsContainer.classList.add('hidden');
  upgradeContainer.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  wordInput.value = '';
  wordInput.focus();
  playUIClick();
}

function spawnNewWave() {
  const groundY = getGroundY(canvas);
  const newMonsters = spawnWave(gameState.wave, canvas.width, groundY);
  if (gameState.slowAura) {
    newMonsters.forEach(m => m.speed *= 0.8);
    gameState.slowAura = false;
  }
  gameState.monsters.push(...newMonsters);
  gameState.waveCleared = false;
}

function generateWord() {
  if (gameState.isDaily) {
    gameState.currentWord = getDailyWord(gameState.dailyWordIndex++);
  } else {
    gameState.currentWord = getWordForWave(gameState.wave);
  }
  const timeLimit = getTimeLimitForWord(gameState.currentWord, gameState.wave) + gameState.bonusTime;
  gameState.wordTimer = timeLimit * 60;
  gameState.wordTimerMax = timeLimit * 60;
  gameState.revealedIndices = [];
  gameState.hintsUsed = 0;
  gameState.timerWarningPlayed = false;
  wordStartTime = performance.now();

  updateWordDisplay();
  updateHintUI();
  wordInput.value = '';
}

function updateWordDisplay() {
  if (gameState.state === 'paused') {
    wordDisplay.textContent = '⏸ PAUSED';
    wordDisplay.className = 'scrambled-word paused-word';
    return;
  }
  if (!gameState.currentWord) return;

  wordDisplay.textContent = gameState.currentWord.scrambled;
  wordDisplay.className = 'scrambled-word';

  // Word type styling
  const typeColors = { gold: 'word-gold', red: 'word-red', bonus: 'word-bonus', normal: '' };
  if (typeColors[gameState.currentWord.type]) {
    wordDisplay.classList.add(typeColors[gameState.currentWord.type]);
  }

  // Type indicator
  const typeLabels = { gold: '✨ Golden Word', red: '🔴 Speed Word!', bonus: '💚 Bonus HP', normal: '' };
  wordTypeIndicator.textContent = typeLabels[gameState.currentWord.type] || '';
  wordTypeIndicator.className = 'word-type ' + (gameState.currentWord.type !== 'normal' ? 'visible' : '');
}

function updateHintUI() {
  const remaining = gameState.maxHints - gameState.hintsUsed;
  hintCount.textContent = remaining;
  hintBtn.disabled = remaining <= 0 || !gameState.currentWord;
}

// --- Pause System (anti-cheat: word removed from DOM) ---
function togglePause() {
  if (gameState.state === 'playing') {
    gameState.state = 'paused';
    _pausedWordText = gameState.currentWord?.scrambled || '';
    wordDisplay.textContent = '⏸ PAUSED';
    wordDisplay.className = 'scrambled-word paused-word';
    wordInput.disabled = true;
    wordInput.value = '';
    pauseOverlay.classList.remove('hidden');
    pauseBtn.textContent = '▶';
    playUIClick();
  } else if (gameState.state === 'paused') {
    resumeGame();
  }
}

function resumeGame() {
  gameState.state = 'playing';
  if (gameState.currentWord) {
    gameState.currentWord.scrambled = _pausedWordText;
  }
  _pausedWordText = '';
  updateWordDisplay();
  wordInput.disabled = false;
  wordInput.focus();
  pauseOverlay.classList.add('hidden');
  pauseBtn.textContent = '⏸';
  playUIClick();
}

// --- Hint System ---
function useHint() {
  if (gameState.hintsUsed >= gameState.maxHints || !gameState.currentWord) return;
  if (gameState.state !== 'playing') return;

  const result = revealHint(
    gameState.currentWord.scrambled,
    gameState.currentWord.original,
    gameState.revealedIndices
  );
  if (result) {
    gameState.currentWord.scrambled = result.newScrambled;
    gameState.revealedIndices = result.revealedIndices;
    gameState.hintsUsed++;
    gameState.hintsUsedThisWave = true;
    gameState.score = Math.max(0, gameState.score - 20);
    updateWordDisplay();
    updateHintUI();
    playHint();
  }
}

// --- Spell Card Selection ---
function showSpellCards(choices) {
  gameState.state = 'spell_select';
  gameState.spellChoices = choices;
  spellCardsContainer.innerHTML = '';
  spellCardsContainer.classList.remove('hidden');

  choices.forEach((spell, i) => {
    const card = document.createElement('button');
    card.className = `spell-card ${spell.tier}`;
    card.innerHTML = `
      <span class="spell-emoji">${spell.emoji}</span>
      <span class="spell-name">${spell.name}</span>
      <span class="spell-desc">${spell.description}</span>
    `;
    card.addEventListener('click', () => selectSpell(i));
    card.style.animationDelay = `${i * 0.1}s`;
    spellCardsContainer.appendChild(card);
  });
}

function selectSpell(index) {
  const spell = gameState.spellChoices[index];
  gameState.state = 'playing';
  gameState.lastSpell = spell;
  spellCardsContainer.classList.add('hidden');

  showSpellAnnouncement(spell);
  spell.execute(gameState.monsters, addParticles, canvas, gameState);

  if (spell.tier === 'powerful') {
    triggerShake(spell.power * 2);
    playSpellPowerful();
    gameState.uselessStreak = 0;
  } else {
    playSpellUseless();
    gameState.uselessStreak++;
    if (spell.name === 'Summon Chicken') gameState.stats.chickensThisRun++;
  }

  gameState.monsters.forEach(m => {
    if (m.hp < m.maxHp && !m.dead) m.hitFlash = 15;
  });

  // Check achievements for useless streak
  gameState.stats.uselessStreak = Math.max(gameState.stats.uselessStreak, gameState.uselessStreak);
  checkAndShowAchievements();

  wordInput.focus();
  generateWord();
}

// --- Upgrade System ---
function showUpgradeScreen() {
  gameState.state = 'upgrade_select';
  upgradeContainer.classList.remove('hidden');
  upgradeOptions.innerHTML = '';

  const available = [...UPGRADES].sort(() => Math.random() - 0.5).slice(0, 3);
  available.forEach((upg, i) => {
    const card = document.createElement('button');
    card.className = 'upgrade-card';
    card.innerHTML = `
      <span class="upgrade-emoji">${upg.emoji}</span>
      <span class="upgrade-name">${upg.name}</span>
      <span class="upgrade-desc">${upg.desc}</span>
    `;
    card.addEventListener('click', () => {
      upg.apply(gameState);
      upgradeContainer.classList.add('hidden');
      gameState.state = 'playing';
      gameState.wave++;
      gameState.monsters = [];
      spawnNewWave();
      generateWord();
      wordInput.focus();
      playUIClick();
    });
    card.style.animationDelay = `${i * 0.1}s`;
    upgradeOptions.appendChild(card);
  });
}

// --- Word Check ---
function checkWord() {
  const input = wordInput.value.trim().toLowerCase();
  if (!gameState.currentWord || !input || gameState.state !== 'playing') return;

  if (input === gameState.currentWord.original) {
    // CORRECT
    gameState.combo++;
    gameState.wordsCompleted++;
    wordDisplay.classList.add('correct');
    playCorrect();

    // Track speed
    const solveTime = (performance.now() - wordStartTime) / 1000;
    gameState.stats.fastestSolve = Math.min(gameState.stats.fastestSolve, solveTime);

    // Score
    const baseScore = gameState.currentWord.original.length * 10 * (1 + gameState.combo * 0.1);
    gameState.score += Math.floor(baseScore * gameState.scoreMultiplier);

    // Special word bonuses
    if (gameState.currentWord.type === 'bonus') {
      gameState.hp = Math.min(gameState.hp + 1, gameState.maxHp);
      addParticles('heal', 70, canvas.height * 0.45, 10);
    }
    if (gameState.currentWord.type === 'gold') {
      gameState.stats.goldWordsSolved++;
    }

    // Get spell choices
    const effectiveCombo = gameState.combo + (gameState.spellBonus * 10);
    const isGoldWord = gameState.currentWord.type === 'gold';
    let choices;
    if (isGoldWord) {
      // Gold word: all powerful spells
      choices = getSpellChoices(100, 3);
    } else {
      choices = getSpellChoices(effectiveCombo, 3);
    }

    setTimeout(() => {
      if (gameState.state === 'playing' || gameState.state === 'spell_select') {
        showSpellCards(choices);
      }
    }, 200);

  } else {
    // WRONG
    if (!gameState.comboShield) gameState.combo = 0;
    wordDisplay.classList.add('wrong');
    triggerShake(3);
    playWrong();
    setTimeout(() => wordDisplay.classList.remove('wrong'), 400);
    wordInput.value = '';
  }
}

// --- Word Timer Expired ---
function wordTimerExpired() {
  gameState.combo = 0;
  if (gameState.currentWord?.type === 'red') {
    speedUpMonsters(gameState.monsters, 1.5, 180);
    triggerShake(5);
  }
  playWrong();
  generateWord();
}

// --- Achievement System ---
function checkAndShowAchievements() {
  gameState.stats.score = gameState.score;
  gameState.stats.maxCombo = Math.max(gameState.stats.maxCombo, gameState.combo);
  gameState.stats.maxWave = Math.max(gameState.stats.maxWave, gameState.wave);

  const newAch = checkAchievements(gameState.stats);
  newAch.forEach(a => queueAchievementPopup(a));
}

// --- Game Over ---
function gameOver() {
  gameState.state = 'gameover';
  hud.classList.add('hidden');
  inputSection.classList.add('hidden');
  pauseBtn.classList.add('hidden');
  spellCardsContainer.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');

  finalScore.textContent = gameState.score.toLocaleString();
  finalWave.textContent = gameState.wave;
  playGameOver();

  // Final achievement check
  if (gameState.isDaily) gameState.stats.dailyCompleted = true;
  checkAndShowAchievements();

  const checkHighScore = gameState.isDaily ? true : isHighScore(gameState.score);
  if (checkHighScore) {
    nameInput.parentElement.classList.remove('hidden');
    saveScoreBtn.classList.remove('hidden');
  } else {
    nameInput.parentElement.classList.add('hidden');
    saveScoreBtn.classList.add('hidden');
  }
  renderLeaderboard();
}

function renderLeaderboard() {
  const scores = gameState.isDaily ? getDailyScores(10) : getTopScores(10);
  leaderboardList.innerHTML = '';
  if (scores.length === 0) {
    leaderboardList.innerHTML = '<li class="empty">No scores yet. Be the first!</li>';
    return;
  }
  const medals = ['🥇','🥈','🥉'];
  scores.forEach((s, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="rank">${i<3?medals[i]:(i+1)+'.'}</span><span class="lb-name">${s.name}</span><span class="lb-info">Wave ${s.wave}</span><span class="lb-score">${s.score.toLocaleString()}</span>`;
    leaderboardList.appendChild(li);
  });
}

// --- Game Loop ---
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 16.67, 3);
  lastTime = timestamp;

  frameCount++;
  if (frameCount % 30 === 0) {
    currentFps = Math.round(1000 / (timestamp - lastTime + dt * 16.67 || 16.67));
    fpsDisplay.textContent = `${currentFps} FPS`;
  }

  if (gameState.state === 'playing') {
    // Update monsters
    gameState.monsters.forEach(m => updateMonster(m, dt));

    // Monster reaches tower
    const towerX = 85;
    gameState.monsters.forEach(m => {
      if (!m.dead && m.x <= towerX) {
        m.dead = true; m.deathTimer = 0;
        gameState.hp--;
        triggerShake(10);
        addParticles('explosion', towerX, m.y, 8);
        playDamage();
        if (gameState.hp === 1) gameState.stats.survivedAt1HP = true;
        if (gameState.hp <= 0) { gameOver(); return; }
      }
    });

    // Score for killed monsters
    gameState.monsters.forEach(m => {
      if (m.dead && m.deathTimer === 0) {
        gameState.score += m.scoreValue * gameState.scoreMultiplier;
        gameState.stats.totalKills++;
        if (m.type === 'dragon') gameState.stats.dragonsKilled++;
        playMonsterDeath();
      }
    });

    // Clean up dead
    gameState.monsters = gameState.monsters.filter(m => !m.dead || m.deathTimer < 30);

    // Word timer
    if (gameState.currentWord && gameState.wordTimer > 0) {
      gameState.wordTimer -= dt;
      const ratio = gameState.wordTimer / gameState.wordTimerMax;
      timerFill.style.width = `${ratio * 100}%`;
      timerFill.className = ratio > 0.3 ? 'timer-fill' : ratio > 0.15 ? 'timer-fill timer-warn' : 'timer-fill timer-danger';

      if (ratio < 0.25 && !gameState.timerWarningPlayed) {
        playTimerWarning();
        gameState.timerWarningPlayed = true;
      }

      if (gameState.wordTimer <= 0) wordTimerExpired();
    }

    // Wave cleared
    const aliveMonsters = gameState.monsters.filter(m => !m.dead);
    if (aliveMonsters.length === 0 && !gameState.waveCleared) {
      gameState.waveCleared = true;
      gameState.waveDelay = 120;
      gameState.scoreMultiplier = 1; // Reset per-wave multiplier
      playWaveComplete();
      if (!gameState.hintsUsedThisWave) gameState.wavesNoHints++;
      gameState.hintsUsedThisWave = false;
      gameState.stats.wavesNoHints = gameState.wavesNoHints;
      checkAndShowAchievements();
    }

    if (gameState.waveCleared) {
      gameState.waveDelay -= dt;
      if (gameState.waveDelay <= 0) {
        showUpgradeScreen();
        gameState.waveCleared = false;
      }
    }

    // HUD
    hudWave.textContent = gameState.wave;
    hudScore.textContent = gameState.score.toLocaleString();
    hudCombo.textContent = gameState.combo > 0 ? `${gameState.combo}x` : '';
    hudCombo.className = gameState.combo >= 5 ? 'combo-fire' : gameState.combo >= 3 ? 'combo-hot' : '';
    if (gameState.lastSpell) spellHint.textContent = `Last: ${gameState.lastSpell.emoji} ${gameState.lastSpell.name}`;
  }

  updateParticles(dt);
  render(ctx, canvas, gameState, gameState.monsters);
  requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
wordInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') checkWord();
  if (e.key === 'Tab') { e.preventDefault(); useHint(); }
  if (e.key === 'Escape') togglePause();
});

startBtn.addEventListener('click', () => startGame(false));
dailyBtn.addEventListener('click', () => {
  if (hasPlayedToday()) {
    dailyBtn.textContent = '📅 Already played today!';
    setTimeout(() => { dailyBtn.textContent = '📅 Daily Challenge'; }, 2000);
    return;
  }
  startGame(true);
});
restartBtn.addEventListener('click', () => startGame(gameState.isDaily));
pauseBtn.addEventListener('click', togglePause);
resumeBtn.addEventListener('click', resumeGame);
hintBtn.addEventListener('click', useHint);

soundBtn.addEventListener('click', () => {
  const enabled = toggleSfx();
  soundBtn.textContent = enabled ? '🔊' : '🔇';
});

saveScoreBtn.addEventListener('click', () => {
  const name = nameInput.value.trim() || 'Wizard';
  if (gameState.isDaily) saveDailyScore(name, gameState.score, gameState.wave);
  else saveScore(name, gameState.score, gameState.wave);
  nameInput.parentElement.classList.add('hidden');
  saveScoreBtn.classList.add('hidden');
  renderLeaderboard();
  playUIClick();
});

canvas.addEventListener('mousedown', e => {
  if (gameState.state === 'playing') { e.preventDefault(); wordInput.focus(); }
});
document.addEventListener('click', () => {
  if (gameState.state === 'playing') wordInput.focus();
});

// Prevent external un-blur via DevTools
// The pause word is stored in JS closure only, not in DOM
Object.defineProperty(window, '__wordzardWord', { get: () => '🚫 Nice try!' });

// --- Init ---
renderLeaderboard();
requestAnimationFrame(gameLoop);
