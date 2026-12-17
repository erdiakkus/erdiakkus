// On-device storage: one versioned JSON document in localStorage.
const KEY = 'lituk_v1';
export const EMPTY = { v: 1, stats: {}, mocks: [], settings: { theme: 'auto' } };

export function load(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return structuredClone(EMPTY);
    return normalise(JSON.parse(raw));
  } catch {
    return structuredClone(EMPTY);
  }
}

export function save(data, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ }
}

export function normalise(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) throw new Error('Not a Life in the UK backup file');
  return {
    v: 1,
    stats: d.stats && typeof d.stats === 'object' ? d.stats : {},
    mocks: Array.isArray(d.mocks) ? d.mocks.slice(-200) : [],
    settings: { ...EMPTY.settings, ...(d.settings || {}) },
  };
}

export const exportJson = (data) => JSON.stringify({ ...data, exported: new Date().toISOString() }, null, 1);
export const importJson = (text) => normalise(JSON.parse(text));
