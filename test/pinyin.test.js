import assert from 'node:assert/strict';
import test from 'node:test';

import { encodeTerm } from '../src/pinyin.js';

test('encodeTerm returns full pinyin and initials', () => {
  assert.deepEqual(encodeTerm('中国法律史'), {
    term: '中国法律史',
    code: 'zhong guo fa lv shi',
    abbreviation: 'zgfls',
  });
});

test('encodeTerm supports book-title characters', () => {
  assert.deepEqual(encodeTerm('唐律疏议'), {
    term: '唐律疏议',
    code: 'tang lv shu yi',
    abbreviation: 'tlsy',
  });
});

