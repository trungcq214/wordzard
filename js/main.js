// ============================================
// MAIN.JS — Game Loop, State & Event Handling
// ============================================

import { scrambleWord, getWordForWave } from './words.js';
import { getRandomSpell } from './spells.js';
import { createMonster, spawnWave, updateMonster } from './monsters.js';
import { render, addParticles, updateParticles, clearParticles, triggerShake, showSpellAnnouncement, getGroundY } from './renderer.js';
import { saveScore, getTopScores, isHighScore } from './leaderboard.js';

// --- Canvas Setup ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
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
const restartBtn = document.getElementById('restartBtn');
const finalScore = document.getElementById('finalScore');
const finalWave = document.getElementById('finalWave');
const nameInput = document.getElementById('nameInput');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const leaderboardList = document.getElementById('leaderboardList');
const leaderboardSection = document.getElementById('leaderboardSection');
const inputSection = document.getElementById('inputSection');
const spellHint = document.getElementById('spellHint');

// --- Game State ---
let gameState = {
  state: 'menu', // menu | playing | gameover
  hp: 5,
  score: 0,
  wave: 1,
  combo: 0,
  monsters: [],
  currentWord: null,
  lastSpell: null,
  waveCleared: false,
  waveDelay: 0,
  wordsCompleted: 0
};

let lastTime = 0;
let frameCount = 0;
let fpsTimer = 0;
let currentFps = 0;

// --- Game Functions ---
function startGame() {
  gameState = {
    state: 'playing',
    hp: 5,
    score: 0,
    wave: 1,
    combo: 0,
    monsters: [],
    currentWord: null,
    lastSpell: null,
    waveCleared: false,
    waveDelay: 0,
    wordsCompleted: 0
  };

  clearParticles();
  spawnNewWave();
  generateWord();
  
  menuScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  inputSection.classList.remove('hidden');
  wordInput.value = '';
  wordInput.focus();
}

function spawnNewWave() {
  const groundY = getGroundY(canvas);
  const newMonsters = spawnWave(gameState.wave, canvas.width, groundY);
  gameState.monsters.push(...newMonsters);
  gameState.waveCleared = false;
}

function generateWord() {
  gameState.currentWord = getWordForWave(gameState.wave);
  wordDisplay.textContent = gameState.currentWord.scrambled;
  wordDisplay.classList.remove('correct', 'wrong');
}

function checkWord() {
  const input = wordInput.value.trim().toLowerCase();
  if (!gameState.currentWord || !input) return;

  if (input === gameState.currentWord.original) {
    // Correct!
    gameState.combo++;
    gameState.wordsCompleted++;
    wordDisplay.classList.add('correct');

    // Get random spell
    const spell = getRandomSpell(gameState.combo);
    gameState.lastSpell = spell;
    showSpellAnnouncement(spell);

    // Execute spell
    spell.execute(gameState.monsters, addParticles, canvas, gameState);

    // Score
    const wordScore = gameState.currentWord.original.length * 10 * (1 + gameState.combo * 0.1);
    gameState.score += Math.floor(wordScore);

    // Add score particles
    addParticles('score', canvas.width / 2, canvas.height * 0.5, 1);

    // Trigger shake for powerful spells
    if (spell.tier === 'powerful') {
      triggerShake(spell.power * 2);
    }

    // Hit flash on damaged monsters
    gameState.monsters.forEach(m => {
      if (m.hp < m.maxHp && !m.dead) m.hitFlash = 15;
    });

    // Generate new word after brief delay
    setTimeout(() => {
      if (gameState.state === 'playing') {
        generateWord();
        wordInput.value = '';
        wordInput.focus();
      }
    }, 300);

  } else {
    // Wrong!
    gameState.combo = 0;
    wordDisplay.classList.add('wrong');
    triggerShake(3);
    setTimeout(() => {
      wordDisplay.classList.remove('wrong');
    }, 400);
    wordInput.value = '';
  }
}

function gameOver() {
  gameState.state = 'gameover';
  hud.classList.add('hidden');
  inputSection.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');

  finalScore.textContent = gameState.score;
  finalWave.textContent = gameState.wave;

  if (isHighScore(gameState.score)) {
    nameInput.parentElement.classList.remove('hidden');
    saveScoreBtn.classList.remove('hidden');
  } else {
    nameInput.parentElement.classList.add('hidden');
    saveScoreBtn.classList.add('hidden');
  }

  renderLeaderboard();
}

function renderLeaderboard() {
  const scores = getTopScores(10);
  leaderboardList.innerHTML = '';

  if (scores.length === 0) {
    leaderboardList.innerHTML = '<li class="empty">No scores yet. Be the first!</li>';
    return;
  }

  scores.forEach((s, i) => {
    const li = document.createElement('li');
    const medals = ['🥇', '🥈', '🥉'];
    const rank = i < 3 ? medals[i] : `${i + 1}.`;
    li.innerHTML = `<span class="rank">${rank}</span><span class="lb-name">${s.name}</span><span class="lb-info">Wave ${s.wave}</span><span class="lb-score">${s.score.toLocaleString()}</span>`;
    leaderboardList.appendChild(li);
  });
}

// --- Game Loop ---
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 16.67, 3); // Normalize to ~60fps
  lastTime = timestamp;

  // FPS counter
  frameCount++;
  fpsTimer += timestamp - (lastTime - dt * 16.67);
  if (frameCount % 30 === 0) {
    currentFps = Math.round(1000 / ((timestamp - (lastTime - dt * 16.67)) || 16.67));
    fpsDisplay.textContent = `${currentFps} FPS`;
  }

  if (gameState.state === 'playing') {
    // Update monsters
    gameState.monsters.forEach(m => updateMonster(m, dt));

    // Check for monsters reaching tower
    const towerX = 85;
    gameState.monsters.forEach(m => {
      if (!m.dead && m.x <= towerX) {
        m.dead = true;
        m.deathTimer = 0;
        gameState.hp--;
        triggerShake(10);
        addParticles('explosion', towerX, m.y, 8);

        if (gameState.hp <= 0) {
          gameOver();
          return;
        }
      }
    });

    // Remove fully dead monsters (death animation complete)
    gameState.monsters = gameState.monsters.filter(m => !m.dead || m.deathTimer < 30);

    // Check score for killed monsters
    gameState.monsters.forEach(m => {
      if (m.dead && m.deathTimer === 0) {
        gameState.score += m.scoreValue;
      }
    });

    // Check if wave cleared
    const aliveMonsters = gameState.monsters.filter(m => !m.dead);
    if (aliveMonsters.length === 0 && !gameState.waveCleared) {
      gameState.waveCleared = true;
      gameState.waveDelay = 120; // 2 seconds
    }

    // Wave delay countdown
    if (gameState.waveCleared) {
      gameState.waveDelay -= dt;
      if (gameState.waveDelay <= 0) {
        gameState.wave++;
        gameState.monsters = [];
        spawnNewWave();
        generateWord();
        gameState.waveCleared = false;
      }
    }

    // Update HUD
    hudWave.textContent = gameState.wave;
    hudScore.textContent = gameState.score.toLocaleString();
    hudCombo.textContent = gameState.combo > 0 ? `${gameState.combo}x` : '';
    hudCombo.className = gameState.combo >= 5 ? 'combo-fire' : gameState.combo >= 3 ? 'combo-hot' : '';

    // Spell hint
    if (gameState.lastSpell && gameState.wordsCompleted > 0) {
      spellHint.textContent = `Last: ${gameState.lastSpell.emoji} ${gameState.lastSpell.name}`;
    }
  }

  // Update particles
  updateParticles(dt);

  // Render
  render(ctx, canvas, gameState, gameState.monsters);

  requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
wordInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    checkWord();
  }
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

saveScoreBtn.addEventListener('click', () => {
  const name = nameInput.value.trim() || 'Wizard';
  saveScore(name, gameState.score, gameState.wave);
  nameInput.parentElement.classList.add('hidden');
  saveScoreBtn.classList.add('hidden');
  renderLeaderboard();
});

// Prevent canvas click from stealing focus
canvas.addEventListener('mousedown', (e) => {
  if (gameState.state === 'playing') {
    e.preventDefault();
    wordInput.focus();
  }
});

// Keep focus on input during gameplay
document.addEventListener('click', () => {
  if (gameState.state === 'playing') {
    wordInput.focus();
  }
});

// --- Initial leaderboard render ---
renderLeaderboard();

// --- Start loop ---
requestAnimationFrame(gameLoop);
