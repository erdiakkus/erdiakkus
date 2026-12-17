import { QUESTIONS } from '../data/questions.js';
import { EXAM, readiness, mistakes, chapterProgress } from '../lib/engine.js';
import { Bar } from './ui.jsx';

export default function Home({ data, go }) {
  const ready = readiness(data.mocks);
  const wrong = mistakes(QUESTIONS, data.stats).length;
  const prog = Object.values(chapterProgress(QUESTIONS, data.stats));
  const seen = prog.reduce((t, c) => t + c.seen, 0);
  const mastered = prog.reduce((t, c) => t + c.mastered, 0);
  const last = data.mocks.at(-1);

  return (
    <div className="screen">
      <div className="hero">
        <p className="eyebrow">Life in the UK</p>
        <h1>Test practice</h1>
        <p className="muted">{EXAM.size} questions · {EXAM.minutes} minutes · pass with {EXAM.passMark}</p>
      </div>

      <section className="card readiness">
        {ready ? (
          <>
            <div className="ready-row">
              <div className={'ring ' + (ready.value >= 85 ? 'good' : ready.value >= 70 ? 'mid' : 'low')}>{ready.value}%</div>
              <div>
                <h2>{ready.label}</h2>
                <p className="muted">Last 5 mocks: average {ready.avg}%, passed {ready.passRate}%</p>
              </div>
            </div>
          </>
        ) : (
          <>
            <h2>Readiness</h2>
            <p className="muted">Take {3 - Math.min(3, data.mocks.length)} more mock test{3 - data.mocks.length === 1 ? '' : 's'} to see your readiness score.</p>
          </>
        )}
        <div className="stat-row">
          <div><b>{seen}</b><span>seen of {QUESTIONS.length}</span></div>
          <div><b>{mastered}</b><span>answered right</span></div>
          <div><b>{data.mocks.length}</b><span>mock tests</span></div>
        </div>
        <Bar value={mastered} max={QUESTIONS.length} tone="good" />
      </section>

      <button className="primary big" onClick={() => go('exam')}>Start a mock test</button>
      {last && <p className="muted center small">Last mock: {last.right}/{last.total} {last.right >= EXAM.passMark ? '— passed' : '— not passed'}</p>}

      <div className="grid2">
        <button className="tile" onClick={() => go('practice')}><b>Practise by chapter</b><span>Instant feedback and explanations</span></button>
        <button className="tile" disabled={!wrong} onClick={() => go('quiz', { mode: 'mistakes', key: Date.now() })}>
          <b>Review mistakes</b><span>{wrong ? `${wrong} question${wrong === 1 ? '' : 's'} to fix` : 'Nothing to fix yet'}</span>
        </button>
        <button className="tile" onClick={() => go('quiz', { mode: 'quick', key: Date.now() })}><b>Quick 10</b><span>Ten questions, weakest first</span></button>
        <button className="tile" onClick={() => go('flashcards', { key: Date.now() })}><b>Flashcards</b><span>Question, then answer</span></button>
      </div>

      <button className="link" onClick={() => go('about')}>About this app</button>
    </div>
  );
}
