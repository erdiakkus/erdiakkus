import { assemble } from './bank.js';
import { CH1, CH2 } from './q-values-uk.js';
import { CH3 } from './q-history.js';
import { CH4 } from './q-society.js';
import { CH5 } from './q-government.js';

export const QUESTIONS = assemble([
  [1, CH1], [2, CH2], [3, CH3], [4, CH4], [5, CH5],
]);

export const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));
