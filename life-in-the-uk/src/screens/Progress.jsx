import { useRef, useState } from 'react';
import { QUESTIONS } from '../data/questions.js';
import { CHAPTERS } from '../data/chapters.js';
import { EXAM, chapterProgress, formatTime } from '../lib/engine.js';
import { exportJson, importJson, EMPTY } from '../lib/store.js';
import { Header, Bar } from './ui.jsx';

export default function Progress({ data, setData, go, ask, sync }) {
  const prog = chapterProgress(QUESTIONS, data.stats);
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');

  const download = async () => {
    const filename = `life-in-uk-backup-${new Date().toLocaleDateString('en-CA')}.json`;
    const json = exportJson(data);
    // Inside a Claude artifact, files are saved through the downloads capability.
    const dl = await globalThis.claude?.use?.('downloads').catch(() => null);
    if (dl) {
      try { await dl.save({ filename, data: json }); setMsg('Backup file saved.'); }
      catch (e) { setMsg(e?.code === 'declined' ? 'Backup not saved.' : 'Saving files is not available here. Your progress is still kept.'); }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Backup file saved.');
  };
  const restore = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const next = importJson(await f.text());
      if (await ask('Replace your current progress with this backup?', 'Replace')) { setData(next); setMsg('Backup restored.'); }
    } catch { setMsg('That file is not a backup from this app.'); }
    e.target.value = '';
  };
  const reset = async () => {
    if (await ask('Delete all progress and mock results? This cannot be undone.', 'Delete')) { setData(structuredClone(EMPTY)); setMsg('Progress reset.'); }
  };
  const setTheme = (theme) => setData((d) => ({ ...d, settings: { ...d.settings, theme } }));

  return (
    <div className="screen">
      <Header title="Progress" />
      <section className="card">
        <h3>Chapters</h3>
        {CHAPTERS.map((c) => {
          const p = prog[c.id] || { total: 0, seen: 0, mastered: 0 };
          return (
            <div key={c.id} className="prog-row">
              <div className="kv"><span>{c.short}</span><b>{p.mastered}/{p.total}</b></div>
              <Bar value={p.mastered} max={p.total} tone="good" />
            </div>
          );
        })}
      </section>

      <section className="card">
        <h3>Mock tests</h3>
        {data.mocks.length ? (
          <ul className="mock-list">
            {data.mocks.slice().reverse().slice(0, 20).map((m) => (
              <li key={m.date}>
                <button onClick={() => go('results', { at: m.date })}>
                  <span>{new Date(m.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · {formatTime(m.secs)}</span>
                  <b className={m.right >= EXAM.passMark ? 'pass' : 'fail'}>{m.right}/{m.total}</b>
                </button>
              </li>
            ))}
          </ul>
        ) : <p className="muted">No mock tests yet.</p>}
      </section>

      <section className="card">
        <h3>Settings and backup</h3>
        <div className="seg" role="radiogroup" aria-label="Theme">
          {['auto', 'light', 'dark'].map((t) => (
            <button key={t} role="radio" aria-checked={data.settings.theme === t} className={data.settings.theme === t ? 'on' : ''} onClick={() => setTheme(t)}>
              {t === 'auto' ? 'System' : t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <p className="muted small">{{
          synced: 'Progress is saved to your Claude account, privately, and follows you between devices.',
          loading: 'Loading your saved progress…',
          error: 'Could not reach your saved progress just now; it is kept on this device and will sync next time.',
        }[sync] || 'Progress is stored only on this device. Save a backup file to move it or keep it safe.'}</p>
        <div className="actions row">
          <button className="secondary" onClick={download}>Save backup</button>
          <button className="secondary" onClick={() => fileRef.current?.click()}>Restore backup</button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={restore} />
        <button className="link danger" onClick={reset}>Reset all progress</button>
        {msg && <p className="muted small" role="status">{msg}</p>}
      </section>
    </div>
  );
}
