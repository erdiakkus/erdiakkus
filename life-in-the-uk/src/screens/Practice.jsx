import { useState } from 'react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS } from '../data/chapters.js';
import { chapterProgress } from '../lib/engine.js';
import { Header, Bar } from './ui.jsx';

const SIZES = [10, 20, 40];

export default function Practice({ data, go }) {
  const [size, setSize] = useState(20);
  const prog = chapterProgress(QUESTIONS, data.stats);

  const start = (ch) => go('quiz', { mode: 'practice', ch, size, key: Date.now() });

  return (
    <div className="screen">
      <Header title="Practise" />
      <div className="seg" role="radiogroup" aria-label="Questions per session">
        {SIZES.map((n) => (
          <button key={n} role="radio" aria-checked={size === n} className={size === n ? 'on' : ''} onClick={() => setSize(n)}>{n} questions</button>
        ))}
      </div>
      <button className="card chapter all" onClick={() => start(0)}>
        <div><b>All chapters</b><span className="muted">{QUESTIONS.length} questions · unseen and weak first</span></div>
      </button>
      <button className="card chapter updates" onClick={() => go('quiz', { mode: 'updates', key: Date.now() })}>
        <div><b>What has changed since 2013</b><span className="muted">{QUESTIONS.filter((q) => q.current).length} questions · King Charles III, Brexit, Senedd, voter ID and more</span></div>
      </button>
      {CHAPTERS.map((c) => {
        const p = prog[c.id] || { total: 0, seen: 0, mastered: 0 };
        return (
          <button key={c.id} className="card chapter" onClick={() => start(c.id)}>
            <div>
              <b>{c.id}. {c.title}</b>
              <span className="muted">{p.mastered} / {p.total} answered right · {p.total - p.seen} unseen</span>
            </div>
            <Bar value={p.mastered} max={p.total} tone="good" />
          </button>
        );
      })}
    </div>
  );
}
