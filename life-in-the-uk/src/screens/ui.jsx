// Shared pieces: question card, progress bar, header.
export function Header({ title, onBack, right }) {
  return (
    <header className="header">
      {onBack ? <button className="icon-btn" onClick={onBack} aria-label="Back">‹</button> : <span className="icon-spacer" />}
      <h1>{title}</h1>
      <div className="header-right">{right}</div>
    </header>
  );
}

export function Bar({ value, max, tone }) {
  const pct = max ? Math.round((100 * value) / max) : 0;
  return (
    <div className={'bar ' + (tone || '')} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <span style={{ width: pct + '%' }} />
    </div>
  );
}

export function instruction(asked) {
  if (asked.type === 'two') return 'Select TWO answers';
  if (asked.type === 'tf') return 'Is the statement TRUE or FALSE?';
  if (asked.type === 'statement') return 'Select one statement';
  return 'Select one answer';
}

// selected: array of option indices. reveal: show right/wrong colouring.
export function QuestionCard({ asked, selected, onToggle, reveal }) {
  const multi = asked.type === 'two';
  return (
    <section className="qcard">
      <p className="qhint">{instruction(asked)}{asked.updated && <span className="badge">Updated since the 2013 handbook</span>}</p>
      <h2 className="qtext">{asked.q}</h2>
      <div className="options" role={multi ? 'group' : 'radiogroup'}>
        {asked.options.map((opt, i) => {
          const on = selected.includes(i);
          let cls = 'option' + (on ? ' on' : '');
          if (reveal) {
            if (asked.correct.includes(i)) cls += ' right';
            else if (on) cls += ' wrong';
          }
          return (
            <button key={i} className={cls} role={multi ? 'checkbox' : 'radio'} aria-checked={on} disabled={reveal} onClick={() => onToggle(i)}>
              <span className="mark" aria-hidden="true">{multi ? (on ? '☑' : '☐') : String.fromCharCode(65 + i)}</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Explanation shown after answering, plus what the handbook says when the fact has changed.
export function Explanation({ asked, title, ok }) {
  return (
    <section className={'feedback ' + (ok ? 'ok' : 'bad')} role="status">
      <b>{title}</b>
      <p>{asked.x}</p>
      {asked.handbook && <p className="hb"><b>Handbook note:</b> {asked.handbook} The official test is based on the handbook, so know both.</p>}
    </section>
  );
}

// Selection rules: one answer replaces the last; two-answer questions keep at most two.
export function toggle(asked, selected, i) {
  if (asked.type !== 'two') return [i];
  if (selected.includes(i)) return selected.filter((x) => x !== i);
  return selected.length >= 2 ? [selected[1], i] : [...selected, i];
}
