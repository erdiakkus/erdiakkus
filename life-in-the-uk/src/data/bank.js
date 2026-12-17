// Authoring helpers and the assembled question bank.
// In source files the correct option(s) come first; the app shuffles options when asking
// (true/false keeps True before False). Each question's id is a hash of its text, so
// progress survives reordering or adding questions.

export const TYPES = { single: 'single', tf: 'tf', two: 'two', statement: 'statement' };

const make = (type, q, options, correct, x) => ({ type, q, options, correct, x });

export const S = (q, correct, w1, w2, w3, x) => make('single', q, [correct, w1, w2, w3], [0], x);
export const T = (statement, isTrue, x) =>
  make('tf', statement, ['True', 'False'], [isTrue ? 0 : 1], x);
export const M = (q, right, wrong, x) => make('two', q, [...right, ...wrong], [0, 1], x);
// Marks a question whose answer has changed since the 2013 handbook; `handbook` says what the handbook says.
export const U = (item, handbook) => ({ ...item, updated: true, handbook });
export const C = (right, wrong, x) => make('statement', 'Which of these statements is correct?', [right, wrong], [0], x);

export function hashId(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}

export function assemble(byChapter) {
  const out = [];
  for (const [ch, list] of byChapter) {
    for (const item of list) {
      const key = item.type === 'statement' || item.type === 'tf' ? item.q + '|' + item.options.join('|') : item.q + '|' + item.options[0];
      out.push({ ...item, ch, id: hashId(key) });
    }
  }
  return out;
}
