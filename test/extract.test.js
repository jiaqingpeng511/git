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

test('extractTerms prioritizes domain phrases over generic high-frequency words', () => {
  const generic = '司法规定国家人民立法行政时期发展政府通过主要制定经济原则内容。'.repeat(10);
  const domain = '《唐律疏议》体现礼法合一。中国法律史研究司法制度。礼法合一影响法律思想。';
  const terms = extractTerms(`${generic}${domain}`, { limit: 30 }).map((item) => item.term);

  assert.ok(terms.includes('唐律疏议'));
  assert.ok(terms.includes('中国法律史'));
  assert.ok(terms.includes('司法制度'));
  assert.ok(!terms.includes('规定'));
  assert.ok(!terms.includes('国家'));
  assert.ok(!terms.includes('人民'));
});

test('extractTerms suppresses fragments covered by a longer domain term', () => {
  const text = '特别行政区。特别行政区。特别行政。中国法律史。中国法律史。中国法律。';
  const terms = extractTerms(text, { limit: 20 }).map((item) => item.term);

  assert.ok(terms.includes('特别行政区'));
  assert.ok(terms.includes('中国法律史'));
  assert.ok(!terms.includes('特别行政'));
  assert.ok(!terms.includes('中国法律'));
});

test('extractTerms keeps four-part legal-history terms', () => {
  const text = '春秋决狱是汉朝司法原则。秋冬行刑体现古代司法制度。礼法合一是传统法律思想。';
  const terms = extractTerms(text, { limit: 30 }).map((item) => item.term);

  assert.ok(terms.includes('春秋决狱'));
  assert.ok(terms.includes('秋冬行刑'));
  assert.ok(terms.includes('礼法合一'));
});

test('extractTerms extracts emphasized phrases from OCR quotes', () => {
  const text = '汉代采用“春秋决狱”的司法原则。西周提出“以德配天”和“明德慎罚”的思想。';
  const terms = extractTerms(text, { limit: 30 }).map((item) => item.term);

  assert.ok(terms.includes('春秋决狱'));
  assert.ok(terms.includes('以德配天'));
  assert.ok(terms.includes('明德慎罚'));
});

test('extractTerms includes user-provided seed terms that occur in the text', () => {
  const text = '王夫之反对秋冬行刑制度。汉代实行春秋决狱。';
  const terms = extractTerms(text, {
    limit: 20,
    seedTerms: ['秋冬行刑', '春秋决狱', '不存在的词'],
  }).map((item) => item.term);

  assert.ok(terms.includes('秋冬行刑'));
  assert.ok(terms.includes('春秋决狱'));
  assert.ok(!terms.includes('不存在的词'));
});

test('extractTerms keeps rare judicial institution terms', () => {
  const text = '宋代实行鞫谳分司制度，并以翻异别勘制度纠正冤案。';
  const terms = extractTerms(text, { limit: 30 }).map((item) => item.term);

  assert.ok(terms.includes('鞫谳分司'));
  assert.ok(terms.includes('翻异别勘'));
});

