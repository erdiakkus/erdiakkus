import { describe, it, expect } from 'vitest';
import { QUESTIONS } from '../src/data/questions.js';
import {
  EXAM, MOCK_QUOTA, mulberry32, buildMock, prepare, restore, isCorrect, score,
  pickWeighted, updateStat, readiness, chapterProgress, mistakes, formatTime, weight,
} from '../src/lib/engine.js';
import { load, save, exportJson, importJson, EMPTY } from '../src/lib/store.js';
import { merge } from '../src/lib/cloud.js';

const rng = () => mulberry32(42);

describe('mock test', () => {
  it('has 24 distinct questions following the chapter quota', () => {
    const m = buildMock(QUESTIONS, {}, rng());
    expect(m).toHaveLength(EXAM.size);
    expect(new Set(m.map((q) => q.id)).size).toBe(EXAM.size);
    const count = {};
    m.forEach((q) => { count[q.ch] = (count[q.ch] || 0) + 1; });
    expect(count).toEqual(Object.fromEntries(Object.entries(MOCK_QUOTA).map(([k, v]) => [k, v])));
    expect(Object.values(MOCK_QUOTA).reduce((a, b) => a + b)).toBe(EXAM.size);
  });

  it('prefers unseen questions over mastered ones', () => {
    const pool = QUESTIONS.filter((q) => q.ch === 3);
    const stats = {};
    pool.slice(0, pool.length - 20).forEach((q) => { stats[q.id] = { seen: 5, streak: 5, last: Date.now() }; });
    const unseen = new Set(pool.slice(-20).map((q) => q.id));
    let total = 0;
    for (let seed = 1; seed <= 50; seed++) {
      total += pickWeighted(pool, 10, stats, mulberry32(seed)).filter((q) => unseen.has(q.id)).length;
    }
    expect(total / 50).toBeGreaterThanOrEqual(7.5);
  });

  it('weights wrong answers above mastered ones', () => {
    expect(weight({ seen: 1, lastWrong: true, last: Date.now() })).toBeGreaterThan(weight({ seen: 3, streak: 3, last: Date.now() }));
    expect(weight(undefined)).toBeGreaterThan(weight({ seen: 1, lastWrong: true, last: Date.now() }));
  });
});

describe('asking and marking', () => {
  it('shuffles options but keeps the right answer(s) right', () => {
    const r = rng();
    for (const q of QUESTIONS) {
      const a = prepare(q, r);
      const rightTexts = q.correct.map((i) => q.options[i]).sort();
      expect(a.correct.map((i) => a.options[i]).sort()).toEqual(rightTexts);
      expect(isCorrect(a, a.correct)).toBe(true);
      if (q.type === 'tf') expect(a.options).toEqual(['True', 'False']);
      expect(restore(q, a.order)).toEqual(a);
    }
  });

  it('needs both answers for a two-answer question', () => {
    const q = prepare(QUESTIONS.find((x) => x.type === 'two'), rng());
    expect(isCorrect(q, [q.correct[0]])).toBe(false);
    expect(isCorrect(q, [q.correct[1], q.correct[0]])).toBe(true);
    const wrong = [0, 1, 2, 3].find((i) => !q.correct.includes(i));
    expect(isCorrect(q, [q.correct[0], wrong])).toBe(false);
  });

  it('passes at 18 of 24, fails at 17', () => {
    const asked = buildMock(QUESTIONS, {}, rng()).map((q) => prepare(q, rng()));
    const answers = asked.map((a, i) => (i < 18 ? a.correct : []));
    expect(score(asked, answers)).toEqual({ right: 18, total: 24, passed: true });
    answers[0] = [];
    expect(score(asked, answers).passed).toBe(false);
  });
});

describe('progress', () => {
  it('tracks streaks and mistakes', () => {
    let s = updateStat(undefined, false, 1);
    expect(s).toMatchObject({ seen: 1, wrong: 1, streak: 0, lastWrong: true });
    s = updateStat(s, true, 2);
    expect(s).toMatchObject({ seen: 2, right: 1, streak: 1, lastWrong: false });
    const q = QUESTIONS[0];
    expect(mistakes(QUESTIONS, { [q.id]: { seen: 1, lastWrong: true } })).toEqual([q]);
    expect(chapterProgress(QUESTIONS, { [q.id]: s })[q.ch].mastered).toBe(1);
  });

  it('shows readiness only after three mocks', () => {
    expect(readiness([{ right: 20, total: 24 }, { right: 20, total: 24 }])).toBeNull();
    const r = readiness([{ right: 24, total: 24 }, { right: 22, total: 24 }, { right: 23, total: 24 }]);
    expect(r.label).toBe('Ready');
    expect(readiness([{ right: 10, total: 24 }, { right: 12, total: 24 }, { right: 14, total: 24 }]).label).toBe('Keep practising');
  });

  it('formats the timer', () => {
    expect(formatTime(45 * 60)).toBe('45:00');
    expect(formatTime(61)).toBe('01:01');
    expect(formatTime(-3)).toBe('00:00');
  });
});

describe('store', () => {
  const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

  it('round-trips data and backups', () => {
    const st = mem();
    expect(load(st)).toEqual(EMPTY);
    const d = { ...structuredClone(EMPTY), stats: { a: { seen: 1 } }, mocks: [{ date: 1, right: 20, total: 24 }] };
    save(d, st);
    expect(load(st)).toEqual(d);
    expect(importJson(exportJson(d))).toEqual(d);
  });

  it('rejects a file that is not a backup and survives corrupt storage', () => {
    expect(() => importJson('{"hello":1}')).toThrow();
    const st = mem(); st.setItem('lituk_v1', '{broken');
    expect(load(st)).toEqual(EMPTY);
  });
});

describe('sync merge', () => {
  it('keeps the more practised record and joins mocks', () => {
    const local = { v: 1, stats: { a: { seen: 3, last: 5 }, b: { seen: 1, last: 1 } }, mocks: [{ date: 2 }, { date: 3 }], settings: { theme: 'dark' } };
    const cloud = { v: 1, stats: { a: { seen: 2, last: 9 }, c: { seen: 4 } }, mocks: [{ date: 1 }, { date: 2 }], settings: { theme: 'auto' } };
    const m = merge(local, cloud);
    expect(m.stats).toEqual({ a: { seen: 3, last: 5 }, b: { seen: 1, last: 1 }, c: { seen: 4 } });
    expect(m.mocks.map((x) => x.date)).toEqual([1, 2, 3]);
    expect(merge(local, null)).toBe(local);
  });
});
