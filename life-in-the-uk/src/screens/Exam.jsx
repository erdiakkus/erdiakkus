import { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTIONS } from '../data/questions.js';
import { EXAM, buildMock, prepare, score, isCorrect, formatTime, updateStat } from '../lib/engine.js';
import { Header, QuestionCard, toggle } from './ui.jsx';

export default function Exam(props) {
  return props.params.started ? <Running {...props} /> : <Intro {...props} />;
}

function Intro({ go }) {
  return (
    <div className="screen">
      <Header title="Mock test" />
      <section className="card">
        <h2>Like the real test</h2>
        <ul className="rules">
          <li><b>{EXAM.size}</b> questions from all five chapters</li>
          <li><b>{EXAM.minutes} minutes</b>; the test ends when time runs out</li>
          <li>You need <b>{EXAM.passMark} correct</b> (75%) to pass</li>
          <li>Answers are shown only at the end</li>
          <li>You can flag questions and go back to them before you submit</li>
        </ul>
      </section>
      <button className="primary big" onClick={() => go('exam', { started: true, key: Date.now() }, { replace: true })}>Start the test</button>
    </div>
  );
}

function Running({ data, setData, go, back, ask }) {
  const asked = useMemo(() => buildMock(QUESTIONS, data.stats).map((q) => prepare(q)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []);
  const [answers, setAnswers] = useState(() => asked.map(() => []));
  const [flags, setFlags] = useState(() => asked.map(() => false));
  const [i, setI] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const started = useRef(Date.now());
  const deadline = useRef(started.current + EXAM.minutes * 60000);
  const [left, setLeft] = useState(EXAM.minutes * 60);
  const submitted = useRef(false);

  const submit = () => {
    if (submitted.current) return;
    submitted.current = true;
    const result = score(asked, answers);
    const now = Date.now();
    const mock = {
      date: now,
      secs: Math.round((now - started.current) / 1000),
      right: result.right,
      total: result.total,
      items: asked.map((a, k) => ({ id: a.id, order: a.order, sel: answers[k] })),
    };
    setData((d) => {
      const stats = { ...d.stats };
      asked.forEach((a, k) => { stats[a.id] = updateStat(stats[a.id], isCorrect(a, answers[k]), now); });
      return { ...d, stats, mocks: [...d.mocks, mock].slice(-200) };
    });
    go('results', { at: now }, { replace: true });
  };

  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.round((deadline.current - Date.now()) / 1000);
      setLeft(s);
      if (s <= 0) submit();
    }, 500);
    return () => clearInterval(t);
  });

  const cur = asked[i];
  const answered = answers.filter((a, k) => a.length === asked[k].correct.length).length;
  const setSel = (fn) => setAnswers((all) => all.map((a, k) => (k === i ? fn(a) : a)));

  const confirmSubmit = async () => {
    const missing = asked.length - answered;
    if (await ask(missing ? `${missing} question${missing === 1 ? ' is' : 's are'} not answered. Submit anyway?` : 'Submit your answers?', 'Submit')) submit();
  };
  const leave = async () => { if (await ask('Leave the test? Your answers will be lost.', 'Leave')) back(); };

  return (
    <div className="screen session">
      <Header title={`Question ${i + 1} of ${asked.length}`} onBack={leave}
        right={<span className={'timer' + (left < 300 ? ' low' : '')} aria-label="Time left">{formatTime(left)}</span>} />
      <div className="exam-tools">
        <button className="secondary small" onClick={() => setShowGrid((v) => !v)}>{answered}/{asked.length} answered ▾</button>
        <button className={'secondary small' + (flags[i] ? ' flagged' : '')} aria-pressed={flags[i]} onClick={() => setFlags((f) => f.map((x, k) => (k === i ? !x : x)))}>
          {flags[i] ? '⚑ Flagged' : '⚐ Flag'}
        </button>
      </div>
      {showGrid && (
        <div className="qgrid">
          {asked.map((a, k) => (
            <button key={k} onClick={() => { setI(k); setShowGrid(false); }}
              className={(k === i ? 'cur ' : '') + (answers[k].length === a.correct.length ? 'done ' : '') + (flags[k] ? 'flag' : '')}>
              {k + 1}
            </button>
          ))}
        </div>
      )}
      <QuestionCard asked={cur} selected={answers[i]} reveal={false} onToggle={(n) => setSel((s) => toggle(cur, s, n))} />
      <div className="actions row">
        <button className="secondary big" disabled={i === 0} onClick={() => setI(i - 1)}>Previous</button>
        {i + 1 < asked.length
          ? <button className="primary big" onClick={() => setI(i + 1)}>Next</button>
          : <button className="primary big" onClick={confirmSubmit}>Submit</button>}
      </div>
      {i + 1 < asked.length && <button className="link" onClick={confirmSubmit}>Submit test now</button>}
    </div>
  );
}
