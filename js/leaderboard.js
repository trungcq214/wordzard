// ============================================
// LEADERBOARD.JS — Score Tracking, Daily Mode
// ============================================

const STORAGE_KEY = 'wordzard_leaderboard';
const DAILY_KEY_PREFIX = 'wordzard_daily_';
const DAILY_PLAYED_KEY = 'wordzard_daily_played';

export function saveScore(name, score, wave) {
  const scores = getTopScores(100);
  scores.push({ name: name.substring(0, 16), score, wave, date: new Date().toLocaleDateString() });
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 10);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(top)); } catch {}
  return top;
}

export function getTopScores(limit = 10) {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data).slice(0, limit) : [];
  } catch { return []; }
}

export function isHighScore(score) {
  const scores = getTopScores(10);
  return scores.length < 10 || score > scores[scores.length - 1].score;
}

// --- Daily Challenge ---
export function getDailyKey() {
  const d = new Date();
  return `${DAILY_KEY_PREFIX}${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function saveDailyScore(name, score, wave) {
  const key = getDailyKey();
  const scores = getDailyScores();
  scores.push({ name: name.substring(0, 16), score, wave, date: new Date().toLocaleDateString() });
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 10);
  try {
    localStorage.setItem(key, JSON.stringify(top));
    localStorage.setItem(DAILY_PLAYED_KEY, getDailyKey());
  } catch {}
  return top;
}

export function getDailyScores(limit = 10) {
  try {
    const data = localStorage.getItem(getDailyKey());
    return data ? JSON.parse(data).slice(0, limit) : [];
  } catch { return []; }
}

export function hasPlayedToday() {
  try {
    return localStorage.getItem(DAILY_PLAYED_KEY) === getDailyKey();
  } catch { return false; }
}

export function isDailyHighScore(score) {
  const scores = getDailyScores(10);
  return scores.length < 10 || score > scores[scores.length - 1].score;
}

export function clearScores() {
  localStorage.removeItem(STORAGE_KEY);
}
