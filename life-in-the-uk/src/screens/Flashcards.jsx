import { useMemo, useState } from 'react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS } from '../data/chapters.js';
import { pickWeighted } from '../lib/engine.js';
import { Header, Bar } from './ui.jsx';

// Flip cards built from the one-answer questions: read, recall, then reveal.
export default function Flashcards({ data, go, record, params }) {
  const [ch, setCh] = useState(params.ch || 0);
  const cards = useMemo(() => {
    const pool = QUESTIONS.filter((q) => q.type === 'single' && (!ch || q.ch === ch));
    return pickWeighted(pool, 20, data.stats);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ch]);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const [known, setKnown] = useState(0);

  const answer = (ok) => {
    record(cards[i].id, ok);
    if (ok) setKnown((k) => k + 1);
    setOpen(false);
    setI(i + 1);
  };
  const pickChapter = (id) => { setCh(id); setI(0); setKnown(0); setOpen(false); };

  const done = i >= cards.length;
  const card = cards[i];

  return (
    <div className="screen">
      <Header title="Flashcards" onBack={() => history.back()} right={!done && <span className="muted">{i + 1}/{cards.length}</span>} />
      <div className="chips">
        <button className={!ch ? 'on' : ''} onClick={() => pickChapter(0)}>All</button>
        {CHAPTERS.map((c) => <button key={c.id} className={ch === c.id ? 'on' : ''} onClick={() => pickChapter(c.id)}>{c.short}</button>)}
      </div>
      {done ? (
        <section className="card center">
          <h2>{known} of {cards.length} known</h2>
          <p className="muted">Cards you did not know will come back sooner.</p>
          <button className="primary big" onClick={() => go('flashcards', { ch, key: Date.now() }, { replace: true })}>Next 20 cards</button>
        </section>
      ) : (
        <>
          <Bar value={i} max={cards.length} />
          <button className={'flash' + (open ? ' open' : '')} onClick={() => setOpen(true)} aria-live="polite">
            <span className="qtext">{card.q}</span>
            {open ? (
              <>
                <span className="flash-answer">{card.options[0]}</span>
                <span className="muted small">{card.x}</span>
                {card.handbook && <span className="hb small"><b>Handbook note:</b> {card.handbook}</span>}
              </>
            ) : <span className="muted small">Think of the answer, then tap to reveal</span>}
          </button>
          {open && (
            <div className="actions row">
              <button className="secondary big" onClick={() => answer(false)}>Didn’t know</button>
              <button className="primary big" onClick={() => answer(true)}>Knew it</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
