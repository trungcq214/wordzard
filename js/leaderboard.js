// ============================================
// LEADERBOARD.JS — Score Tracking & localStorage
// ============================================

const STORAGE_KEY = 'wordzard_leaderboard';

export function saveScore(name, score, wave) {
  const scores = getTopScores(100);
  scores.push({
    name: name.substring(0, 16),
    score,
    wave,
    date: new Date().toLocaleDateString()
  });
  scores.sort((a, b) => b.score - a.score);
  const top = scores.slice(0, 10);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(top));
  } catch (e) {
    console.warn('Could not save leaderboard:', e);
  }
  return top;
}

export function getTopScores(limit = 10) {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const scores = JSON.parse(data);
    return scores.slice(0, limit);
  } catch (e) {
    return [];
  }
}

export function clearScores() {
  localStorage.removeItem(STORAGE_KEY);
}

export function isHighScore(score) {
  const scores = getTopScores(10);
  if (scores.length < 10) return true;
  return score > scores[scores.length - 1].score;
}
