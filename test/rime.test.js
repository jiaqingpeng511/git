import assert from 'node:assert/strict';
import test from 'node:test';

import { createRimeDictionary } from '../src/rime.js';

test('createRimeDictionary writes deterministic UTF-8 Rime YAML', () => {
  const output = createRimeDictionary({
    name: 'bookime_example',
    terms: [
      {
        term: '唐律疏议',
        code: 'tang lv shu yi',
        score: 101,
      },
      {
        term: '礼法合一',
        code: 'li fa he yi',
        score: 21,
      },
    ],
  });

  assert.match(output, /^# Rime dictionary/m);
  assert.match(output, /name: bookime_example/);
  assert.match(output, /唐律疏议\ttang lv shu yi\t101\.0000/);
  assert.match(output, /礼法合一\tli fa he yi\t21\.0000/);
});

test('createRimeDictionary rejects empty term lists', () => {
  assert.throws(
    () => createRimeDictionary({ name: 'bookime_empty', terms: [] }),
    /no terms/i,
  );
});
