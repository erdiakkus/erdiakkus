import { useCallback, useEffect, useState } from 'react';
import { load, save } from './lib/store.js';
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

export default function App() {
  const [data, setData] = useState(load);
  const [route, setRoute] = useState({ name: 'home', params: {} });

  useEffect(() => { save(data); }, [data]);

  useEffect(() => {
    const t = data.settings.theme;
    document.documentElement.dataset.theme = t === 'auto' ? '' : t;
  }, [data.settings.theme]);

  // Each navigation adds a history entry, so the browser and Android back button work.
  useEffect(() => {
    history.replaceState({ name: 'home', params: {} }, '');
    const onPop = (e) => setRoute(e.state?.name ? e.state : { name: 'home', params: {} });
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);

  const go = useCallback((name, params = {}, { replace = false } = {}) => {
    const r = { name, params };
    if (replace) history.replaceState(r, ''); else history.pushState(r, '');
    setRoute(r);
    window.scrollTo(0, 0);
  }, []);

  const record = useCallback((id, correct) => {
    setData((d) => ({ ...d, stats: { ...d.stats, [id]: updateStat(d.stats[id], correct) } }));
  }, []);

  const Screen = SCREENS[route.name] || Home;
  const inSession = (route.name === 'exam' && route.params.started) || route.name === 'quiz';

  return (
    <div className="app">
      <main className="main" key={route.name + (route.params.key || '')}>
        <Screen data={data} setData={setData} go={go} record={record} params={route.params} />
      </main>
      {!inSession && (
        <nav className="tabs" aria-label="Main">
          {TABS.map(([name, label, icon]) => (
            <button key={name} className={route.name === name ? 'tab on' : 'tab'} onClick={() => go(name)} aria-current={route.name === name ? 'page' : undefined}>
              <span aria-hidden="true" className="tab-icon">{icon}</span>{label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
