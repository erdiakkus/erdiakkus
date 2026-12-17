// Optional sync to the viewer's own private storage when the app runs as a Claude artifact
// (capabilities db + user). Anywhere else, connect() resolves null and the app keeps using
// localStorage only. Data lives in data/users/<id>/, which only that person can read.
import { normalise } from './store.js';

const TIMEOUT = 10000;

export async function connect() {
  const use = globalThis.claude?.use;
  if (!use) return null;
  try {
    const [db, user] = await Promise.all([use('db'), use('user')]);
    if (!db || !user) return null;
    const id = await user.id();
    if (!id) return null;
    return { db, base: `data/users/${id}` };
  } catch {
    return null;
  }
}

const withTimeout = (p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), TIMEOUT))]);

// Reads the saved progress. Resolves null when nothing is stored, throws when it could not
// tell (timeout, error, or only a cached answer), so callers never overwrite unseen data.
export async function pull({ db, base }) {
  const snap = await withTimeout(db.doc(`${base}/progress`).get());
  if (snap.metadata?.fromCache) throw new Error('cached');
  if (!snap.exists) return null;
  const d = snap.data();
  return normalise({ v: 1, stats: d.stats, mocks: d.mocks, settings: d.settings });
}

export async function push({ db, base }, data) {
  await db.doc(`${base}/progress`).set({
    stats: data.stats,
    mocks: data.mocks.slice(-60),
    settings: data.settings,
    saved: Date.now(),
  });
}

// Combines progress from this device and from storage: per question the record seen more
// often wins; mocks are joined by date.
export function merge(a, b) {
  if (!b) return a;
  const stats = { ...b.stats };
  for (const [id, s] of Object.entries(a.stats)) {
    const t = stats[id];
    if (!t || (s.seen || 0) > (t.seen || 0) || ((s.seen || 0) === (t.seen || 0) && (s.last || 0) > (t.last || 0))) stats[id] = s;
  }
  const byDate = new Map();
  for (const m of [...b.mocks, ...a.mocks]) byDate.set(m.date, m);
  const mocks = [...byDate.values()].sort((x, y) => x.date - y.date).slice(-200);
  return { v: 1, stats, mocks, settings: { ...a.settings, ...b.settings } };
}
