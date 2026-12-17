import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS } from '../data/chapters.js';
import { pickWeighted, prepare, isCorrect, mistakes } from '../lib/engine.js';
import { Header, Bar, QuestionCard, Explanation, toggle } from './ui.jsx';

// Practice session with instant feedback. Modes: practice (chapter), quick, mistakes.
export default function Quiz({ data, go, record, params }) {
  const asked = useMemo(() => {
    let pool = QUESTIONS;
    let n = params.size || 10;
    if (params.mode === 'practice' && params.ch) pool = QUESTIONS.filter((q) => q.ch === params.ch);
    if (params.mode === 'updates') { pool = QUESTIONS.filter((q) => q.current); n = pool.length; }
    if (params.mode === 'mistakes') { pool = mistakes(QUESTIONS, data.stats); n = Math.min(pool.length, 20); }
    return pickWeighted(pool, n, data.stats).map((q) => prepare(q));
    // Questions are fixed for the session even as stats change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [i, setI] = useState(0);
  const [selected, setSelected] = useState([]);
  const [checked, setChecked] = useState(false);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);

  const cur = asked[i];
  const ready = cur && selected.length === cur.correct.length;

  const check = () => {
    if (!ready || checked) return;
    const ok = isCorrect(cur, selected);
    record(cur.id, ok);
    if (ok) setRight((r) => r + 1);
    setChecked(true);
  };
  const next = () => {
    if (i + 1 >= asked.length) { setDone(true); return; }
    setI(i + 1); setSelected([]); setChecked(false);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (done || !cur) return;
      const n = '1234'.indexOf(e.key);
      if (!checked && n >= 0 && n < cur.options.length) setSelected((s) => toggle(cur, s, n));
      if (e.key === 'Enter') (checked ? next : check)();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  const title = params.mode === 'mistakes' ? 'Mistakes' : params.mode === 'updates' ? 'Since 2013' : params.mode === 'quick' ? 'Quick 10'
    : params.ch ? CHAPTERS.find((c) => c.id === params.ch)?.short : 'All chapters';

  if (!asked.length) {
    return (
      <div className="screen">
        <Header title={title} onBack={() => history.back()} />
        <p className="card">No questions here yet.</p>
      </div>
    );
  }

  if (done) {
    const pct = Math.round((100 * right) / asked.length);
    return (
      <div className="screen">
        <Header title={title} onBack={() => go('home', {}, { replace: true })} />
        <section className="card center">
          <div className={'ring big ' + (pct >= 75 ? 'good' : pct >= 60 ? 'mid' : 'low')}>{right}/{asked.length}</div>
          <h2>{pct >= 75 ? 'Well done' : 'Keep going'}</h2>
          <p className="muted">{pct}% correct. Wrong answers are saved to Review mistakes.</p>
        </section>
        <button className="primary big" onClick={() => go('quiz', { ...params, key: Date.now() }, { replace: true })}>Another round</button>
        <button className="secondary big" onClick={() => go('home', {}, { replace: true })}>Home</button>
      </div>
    );
  }

  const ok = checked && isCorrect(cur, selected);
  return (
    <div className="screen session">
      <Header title={title} onBack={() => history.back()} right={<span className="muted">{i + 1}/{asked.length}</span>} />
      <Bar value={i + (checked ? 1 : 0)} max={asked.length} />
      <QuestionCard asked={cur} selected={selected} reveal={checked} onToggle={(n) => setSelected((s) => toggle(cur, s, n))} />
      {checked && <Explanation asked={cur} ok={ok} title={ok ? 'Correct' : 'Not quite'} />}
      <div className="actions">
        {checked
          ? <button className="primary big" onClick={next}>{i + 1 >= asked.length ? 'See result' : 'Next question'}</button>
          : <button className="primary big" disabled={!ready} onClick={check}>Check answer</button>}
      </div>
    </div>
  );
}
