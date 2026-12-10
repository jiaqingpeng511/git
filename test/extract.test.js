import assert from 'node:assert/strict';
import test from 'node:test';

import { extractTerms } from '../src/extract.js';

const sample = `
中国法律史是中国法学的重要基础。中国法律史研究历史上的法律制度。
《唐律疏议》是唐代重要法律文献。礼法合一是中国传统法律思想。
礼法合一强调礼制与法律共同维持社会秩序。
`;

test('extractTerms finds professional words and book titles', () => {
  const terms = extractTerms(sample, { limit: 20 }).map((item) => item.term);

  assert.ok(terms.includes('中国法律史'));
  assert.ok(terms.includes('唐律疏议'));
  assert.ok(terms.includes('礼法合一'));
});

test('extractTerms gives a book title priority over an ordinary phrase', () => {
  const terms = extractTerms(sample, { limit: 20 });
  const title = terms.find((item) => item.term === '唐律疏议');
  const ordinary = terms.find((item) => item.term === '法律制度');

  assert.ok(title);
  assert.ok(ordinary);
  assert.ok(title.score > ordinary.score);
});

test('extractTerms is deterministic and respects the limit', () => {
  const first = extractTerms(sample, { limit: 5 });
  const second = extractTerms(sample, { limit: 5 });

  assert.deepEqual(first, second);
  assert.equal(first.length, 5);
});

