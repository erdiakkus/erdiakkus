import { useState } from 'react';
import { BY_ID } from '../data/questions.js';
import { CHAPTERS } from '../data/chapters.js';
import { EXAM, restore, isCorrect, formatTime } from '../lib/engine.js';
import { Header, QuestionCard } from './ui.jsx';

export default function Results({ data, go, params }) {
  const mock = data.mocks.find((m) => m.date === params.at) || data.mocks.at(-1);
  const [onlyWrong, setOnlyWrong] = useState(true);
  if (!mock) return <div className="screen"><Header title="Results" onBack={() => go('home')} /></div>;

  const items = mock.items
    .map((it) => ({ it, q: BY_ID.get(it.id) }))
    .filter((x) => x.q)
    .map(({ it, q }) => ({ asked: restore(q, it.order), sel: it.sel || [] }));
  const passed = mock.right >= EXAM.passMark * (mock.total / EXAM.size);

  const byCh = {};
  items.forEach(({ asked, sel }) => {
    const c = (byCh[asked.ch] ||= { right: 0, total: 0 });
    c.total++; if (isCorrect(asked, sel)) c.right++;
  });
  const shown = items.filter(({ asked, sel }) => !onlyWrong || !isCorrect(asked, sel));

  return (
    <div className="screen">
      <Header title="Results" onBack={() => go('home', {}, { replace: true })} />
      <section className={'card center result ' + (passed ? 'pass' : 'fail')}>
        <div className={'ring big ' + (passed ? 'good' : 'low')}>{mock.right}/{mock.total}</div>
        <h2>{passed ? 'Pass' : 'Not passed'}</h2>
        <p className="muted">You needed {EXAM.passMark}. Time used: {formatTime(mock.secs)}</p>
      </section>
      <section className="card">
        <h3>By chapter</h3>
        {Object.entries(byCh).sort((a, b) => a[0] - b[0]).map(([ch, c]) => (
          <div key={ch} className="kv"><span>{CHAPTERS.find((x) => x.id === Number(ch))?.short}</span><b>{c.right}/{c.total}</b></div>
        ))}
      </section>
      <div className="actions row">
        <button className="primary big" onClick={() => go('exam', { started: true, key: Date.now() }, { replace: true })}>New mock test</button>
        <button className="secondary big" onClick={() => go('home', {}, { replace: true })}>Home</button>
      </div>
      <div className="seg">
        <button className={onlyWrong ? 'on' : ''} onClick={() => setOnlyWrong(true)}>Wrong ({mock.total - mock.right})</button>
        <button className={!onlyWrong ? 'on' : ''} onClick={() => setOnlyWrong(false)}>All ({mock.total})</button>
      </div>
      {shown.map(({ asked, sel }, k) => {
        const ok = isCorrect(asked, sel);
        return (
          <div key={k} className="review">
            <QuestionCard asked={asked} selected={sel} reveal onToggle={() => {}} />
            <section className={'feedback ' + (ok ? 'ok' : 'bad')}>
              <b>{ok ? 'Correct' : sel.length ? 'Wrong' : 'Not answered'}</b>
              <p>{asked.x}</p>
            </section>
          </div>
        );
      })}
    </div>
  );
}
