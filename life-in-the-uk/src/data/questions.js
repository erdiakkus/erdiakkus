import { assemble } from './bank.js';
import { CH1, CH2 } from './q-values-uk.js';
import { CH3 } from './q-history.js';
import { CH4 } from './q-society.js';
import { CH5 } from './q-government.js';
import { UP1, UP2, UP3, UP4, UP5 } from './q-updates.js';

// Questions from q-updates.js carry `current: true`: facts as they are today, some of
// which differ from the 2013 handbook (those also carry `updated` and a `handbook` note).
const cur = (list) => list.map((q) => ({ ...q, current: true }));

export const QUESTIONS = assemble([
  [1, [...CH1, ...cur(UP1)]],
  [2, [...CH2, ...cur(UP2)]],
  [3, [...CH3, ...cur(UP3)]],
  [4, [...CH4, ...cur(UP4)]],
  [5, [...CH5, ...cur(UP5)]],
]);

export const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
