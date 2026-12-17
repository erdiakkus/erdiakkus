// Pure quiz logic: selection, option shuffling, scoring, readiness. No DOM, no storage.

export const EXAM = { size: 24, passMark: 18, minutes: 45 };

// Mock exams draw from every chapter, weighted towards the larger ones (history,
// society, government), as the real test does.
export const MOCK_QUOTA = { 1: 2, 2: 1, 3: 8, 4: 7, 5: 6 };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng = Math.random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Higher weight = more likely to be asked. Unseen questions first, then ones answered
// wrongly last time, then ones not seen for a while. Mastered ones still appear, rarely.
export function weight(stat, now = Date.now()) {
  if (!stat || !stat.seen) return 10;
  const days = Math.max(0, (now - (stat.last || 0)) / 86400000);
  if (stat.lastWrong) return 8 + Math.min(days, 4);
  const mastery = Math.min(stat.streak || 0, 4);
  return Math.max(0.1, 4 - mastery + Math.min(days / 3, 3));
}

// Weighted sampling without replacement (Efraimidis–Spirakis).
export function pickWeighted(pool, n, stats = {}, rng = Math.random, now = Date.now()) {
  return pool
    .map((q) => ({ q, k: Math.pow(rng() || 1e-12, 1 / weight(stats[q.id], now)) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, n)
    .map((x) => x.q);
}

export function buildMock(questions, stats = {}, rng = Math.random, now = Date.now()) {
  const chosen = [];
  for (const [ch, n] of Object.entries(MOCK_QUOTA)) {
    const pool = questions.filter((q) => q.ch === Number(ch));
    chosen.push(...pickWeighted(pool, n, stats, rng, now));
  }
  // Top up if a chapter is short, so a mock always has EXAM.size questions.
  if (chosen.length < EXAM.size) {
    const ids = new Set(chosen.map((q) => q.id));
    chosen.push(...pickWeighted(questions.filter((q) => !ids.has(q.id)), EXAM.size - chosen.length, stats, rng, now));
  }
  return shuffle(chosen, rng).slice(0, EXAM.size);
}

// Turns a bank question into an asked question with shuffled options.
// True/false keeps its order so "True" is always first.
export function prepare(q, rng = Math.random) {
  const order = q.type === 'tf' ? [0, 1] : shuffle(q.options.map((_, i) => i), rng);
  return {
    id: q.id,
    ch: q.ch,
    type: q.type,
    q: q.q,
    x: q.x,
    order,
    options: order.map((i) => q.options[i]),
    correct: order.map((i, pos) => (q.correct.includes(i) ? pos : -1)).filter((p) => p >= 0),
  };
}

// Rebuilds an asked question from the bank and a saved option order (for reviewing past mocks).
export function restore(q, order) {
  return {
    id: q.id, ch: q.ch, type: q.type, q: q.q, x: q.x, order,
    options: order.map((i) => q.options[i]),
    correct: order.map((i, pos) => (q.correct.includes(i) ? pos : -1)).filter((p) => p >= 0),
  };
}

export function isCorrect(asked, selected) {
  if (!selected || selected.length !== asked.correct.length) return false;
  return asked.correct.every((c) => selected.includes(c));
}

export function score(asked, answers) {
  let right = 0;
  asked.forEach((a, i) => { if (isCorrect(a, answers[i])) right++; });
  return { right, total: asked.length, passed: right >= Math.ceil(asked.length * 0.75) };
}

export function updateStat(stat, correct, now = Date.now()) {
  const s = { seen: 0, right: 0, wrong: 0, streak: 0, ...(stat || {}) };
  s.seen += 1;
  s.last = now;
  if (correct) { s.right += 1; s.streak += 1; s.lastWrong = false; }
  else { s.wrong += 1; s.streak = 0; s.lastWrong = true; }
  return s;
}

// Readiness from the last five mocks; null until three mocks are done.
export function readiness(mocks) {
  const recent = mocks.slice(-5);
  if (recent.length < 3) return null;
  const avg = recent.reduce((t, m) => t + m.right / m.total, 0) / recent.length;
  const passRate = recent.filter((m) => m.right >= EXAM.passMark * (m.total / EXAM.size)).length / recent.length;
  const value = Math.round(100 * (0.6 * avg + 0.4 * passRate));
  const label = value >= 85 ? 'Ready' : value >= 70 ? 'Nearly ready' : 'Keep practising';
  return { value, label, avg: Math.round(avg * 100), passRate: Math.round(passRate * 100) };
}

export function chapterProgress(questions, stats) {
  const out = {};
  for (const q of questions) {
    const c = (out[q.ch] ||= { total: 0, seen: 0, mastered: 0 });
    c.total++;
    const s = stats[q.id];
    if (s?.seen) c.seen++;
    if (s?.seen && !s.lastWrong && s.streak >= 1) c.mastered++;
  }
  return out;
}

export const mistakes = (questions, stats) => questions.filter((q) => stats[q.id]?.lastWrong);

export function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
