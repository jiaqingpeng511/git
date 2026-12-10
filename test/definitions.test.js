import assert from 'node:assert/strict';
import test from 'node:test';

import { createLuaDefinitions, findDefinition } from '../src/definitions.js';

test('findDefinition prefers an explicit explanatory sentence', () => {
  const text = [
    '宋代实行鞫谳分司。',
    '州级实行审、判分离，由不同官员分别负责审与判的制度，称作鞫谳分司制度。',
  ].join('');

  const definition = findDefinition(text, '鞫谳分司');

  assert.match(definition, /审、判分离/);
  assert.match(definition, /不同官员/);
});

test('findDefinition returns null when the term is absent', () => {
  assert.equal(findDefinition('宋代实行翻异别勘制度。', '鞫谳分司'), null);
});

test('findDefinition ignores incidental mentions and references', () => {
  const text = '参见《宋史》鞫谳分司研究，北京大学出版社 2020 年版，第 12 页。';
  assert.equal(findDefinition(text, '鞫谳分司'), null);
});

test('findDefinition recognizes an OCR-quoted definition after 即', () => {
  const text = '大理寺、刑部和御史台共同审理重大案件，即 “ 三司推事 " 。';
  const definition = findDefinition(text, '三司推事');

  assert.match(definition, /共同审理重大案件/);
});

test('findDefinition removes OCR list markers and duplicated headings', () => {
  const text = '1. 秋审 秋审是对在押死刑犯进行特别复核的制度。';
  assert.equal(findDefinition(text, '秋审'), '秋审是对在押死刑犯进行特别复核的制度。');
});

test('createLuaDefinitions escapes strings and skips empty definitions', () => {
  const output = createLuaDefinitions({
    鞫谳分司: '审、判由不同官员分工负责。',
    空词: '',
  });

  assert.match(output, /^return \{/);
  assert.match(output, /\["鞫谳分司"\] = "审、判由不同官员分工负责。"/);
  assert.doesNotMatch(output, /空词/);
});
