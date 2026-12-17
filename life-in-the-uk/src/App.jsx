import { useCallback, useEffect, useRef, useState } from 'react';
import { load, save } from './lib/store.js';
import { connect, pull, push, merge } from './lib/cloud.js';
import { updateStat } from './lib/engine.js';
import Home from './screens/Home.jsx';
import Practice from './screens/Practice.jsx';
import Quiz from './screens/Quiz.jsx';
import Exam from './screens/Exam.jsx';
import Results from './screens/Results.jsx';
import Flashcards from './screens/Flashcards.jsx';
import Progress from './screens/Progress.jsx';
import About from './screens/About.jsx';

const SCREENS = { home: Home, practice: Practice, quiz: Quiz, exam: Exam, results: Results, flashcards: Flashcards, progress: Progress, about: About };
const TABS = [
  ['home', 'Home', '⌂'],
  ['practice', 'Practise', '✎'],
  ['exam', 'Mock test', '⏱'],
  ['progress', 'Progress', '▤'],
];
const HOME = { name: 'home', params: {} };

export default function App() {
  const [data, setData] = useState(load);
  const [stack, setStack] = useState([HOME]);
  const [dialog, setDialog] = useState(null);
  const [sync, setSync] = useState('local'); // local | loading | synced | error
  const cloud = useRef(null);
  const route = stack.at(-1);

  // Progress: always kept in localStorage; also in the viewer's private Claude storage
  // when available, so it follows them between devices.
  useEffect(() => { save(data); }, [data]);

  useEffect(() => {
    let live = true;
    (async () => {
      const c = await connect();
      if (!c || !live) return;
      setSync('loading');
      try {
        const remote = await pull(c);
        if (!live) return;
        cloud.current = c;
        setData((d) => merge(d, remote));
        setSync('synced');
      } catch {
        if (live) setSync('error');
      }
    })();
    return () => { live = false; };
  }, []);

  // Save to the cloud a moment after changes, one write at a time.
  const writing = useRef(false);
  const pending = useRef(null);
  useEffect(() => {
    if (!cloud.current) return;
    pending.current = data;
    const t = setTimeout(async function flush() {
      if (writing.current || !pending.current) return;
      const next = pending.current;
      pending.current = null;
      writing.current = true;
      try { await push(cloud.current, next); setSync('synced'); } catch { setSync('error'); }
      writing.current = false;
      if (pending.current) flush();
    }, 1200);
    return () => clearTimeout(t);
  }, [data]);

  useEffect(() => {
    const t = data.settings.theme;
    document.documentElement.dataset.theme = t === 'auto' ? '' : t;
  }, [data.settings.theme]);

  const go = useCallback((name, params = {}, { replace = false } = {}) => {
    const r = { name, params };
    setStack((s) => (name === 'home' ? [HOME] : replace ? [...s.slice(0, -1), r] : [...s, r]));
    window.scrollTo(0, 0);
  }, []);
  const back = useCallback(() => { setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); window.scrollTo(0, 0); }, []);

  // In-page confirmation (browser dialogs are blocked inside Claude artifacts).
  const ask = useCallback((text, okLabel = 'OK') => new Promise((resolve) => {
    setDialog({ text, okLabel, done: (v) => { setDialog(null); resolve(v); } });
  }), []);

  const record = useCallback((id, correct) => {
    setData((d) => ({ ...d, stats: { ...d.stats, [id]: updateStat(d.stats[id], correct) } }));
  }, []);

  const Screen = SCREENS[route.name] || Home;
  const inSession = (route.name === 'exam' && route.params.started) || route.name === 'quiz';

  return (
    <div className="app">
      <main className="main" key={stack.length + route.name + (route.params.key || '')}>
        <Screen data={data} setData={setData} go={go} back={back} ask={ask} record={record} params={route.params} sync={sync} />
      </main>
      {!inSession && (
        <nav className="tabs" aria-label="Main">
          {TABS.map(([name, label, icon]) => (
            <button key={name} className={route.name === name ? 'tab on' : 'tab'} onClick={() => go(name, {}, { replace: stack.length > 1 && name !== 'home' })} aria-current={route.name === name ? 'page' : undefined}>
              <span aria-hidden="true" className="tab-icon">{icon}</span>{label}
            </button>
          ))}
        </nav>
      )}
      {dialog && (
        <div className="scrim" role="presentation" onClick={() => dialog.done(false)}>
          <div className="dialog card" role="alertdialog" aria-modal="true" aria-label={dialog.text} onClick={(e) => e.stopPropagation()}>
            <p>{dialog.text}</p>
            <div className="actions row">
              <button className="secondary big" onClick={() => dialog.done(false)}>Cancel</button>
              <button className="primary big" autoFocus onClick={() => dialog.done(true)}>{dialog.okLabel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
