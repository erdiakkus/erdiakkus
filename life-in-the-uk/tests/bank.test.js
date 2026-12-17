import { describe, it, expect } from 'vitest';
import { QUESTIONS } from '../src/data/questions.js';
import { CHAPTERS } from '../src/data/chapters.js';

describe('question bank', () => {
  it('has enough questions in every chapter for a mock test', () => {
    const byCh = Object.groupBy(QUESTIONS, (q) => q.ch);
    for (const c of CHAPTERS) expect(byCh[c.id]?.length ?? 0).toBeGreaterThanOrEqual(10);
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(400);
  });

  it('has unique ids', () => {
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
  });

  it.each(QUESTIONS.map((q) => [q.id, q]))('question %s is well formed', (_, q) => {
    expect(q.q.trim().length).toBeGreaterThan(8);
    expect(q.x?.trim().length, 'needs an explanation').toBeGreaterThan(10);
    expect(new Set(q.options).size, 'options must differ').toBe(q.options.length);
    q.options.forEach((o) => expect(o.trim().length).toBeGreaterThan(0));
    const shape = { single: [4, 1], tf: [2, 1], two: [4, 2], statement: [2, 1] }[q.type];
    expect(shape, 'known type').toBeDefined();
    expect(q.options.length).toBe(shape[0]);
    expect(q.correct.length).toBe(shape[1]);
    q.correct.forEach((c) => expect(c).toBeLessThan(q.options.length));
    if (q.type === 'two') expect(q.q).toMatch(/TWO/);
  });

  it('keeps time-sensitive topics in the updates file, where they are dated and explained', () => {
    const stale = /European Union|EU member|Queen Elizabeth II is|current monarch|Prince Charles|God Save the (Queen|King)|\b108\b|£5,000|jury service|TV licence|Lottery/i;
    for (const q of QUESTIONS.filter((x) => !x.current)) expect(`${q.q} ${q.options.join(' ')}`).not.toMatch(stale);
  });

  it('tells the learner what the handbook says for every updated answer', () => {
    const updated = QUESTIONS.filter((q) => q.updated);
    expect(updated.length).toBeGreaterThanOrEqual(20);
    for (const q of updated) {
      expect(q.current).toBe(true);
      expect(q.handbook).toMatch(/handbook/i);
    }
  });

  it('does not repeat a question text with the same answer', () => {
    const seen = new Set();
    for (const q of QUESTIONS.filter((x) => x.type === 'single')) {
      const k = q.q.toLowerCase();
      expect(seen.has(k), q.q).toBe(false);
      seen.add(k);
    }
  });
});
