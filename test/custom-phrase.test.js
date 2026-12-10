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

test('createCustomPhrase can append term-plus-definition candidates', () => {
  const output = createCustomPhrase(
    [
      {
        term: '七出三不去',
        code: 'qi chu san bu qu',
        score: 1000,
      },
    ],
    {
      definitions: {
        七出三不去: '七出包括无子、淫佚等；三不去包括有所娶无所归等。',
      },
    },
  );

  assert.match(output, /七出三不去\tqi chu san bu qu\t1000\.0000/);
  assert.match(output, /七出三不去：七出包括无子、淫佚等；三不去包括有所娶无所归等。\tqi chu san bu qu\t999\.0000/);
});
