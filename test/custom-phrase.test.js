import assert from 'node:assert/strict';
import test from 'node:test';

import { createCustomPhrase } from '../src/custom-phrase.js';

test('createCustomPhrase writes Rime custom phrase entries', () => {
  const output = createCustomPhrase([
    {
      term: '唐律疏议',
      code: 'tang lv shu yi',
      score: 2164,
    },
  ]);

  assert.equal(output, '唐律疏议\ttang lv shu yi\t2164.0000\n');
});

test('createCustomPhrase rejects empty lists', () => {
  assert.throws(() => createCustomPhrase([]), /no terms/i);
});
