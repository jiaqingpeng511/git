import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanText } from '../src/ingest.js';

test('cleanText removes BOM, normalizes line endings, and trims indentation', () => {
  const input = '\uFEFF第一行\r\n  第二行  \r第三行';

  assert.equal(cleanText(input), '第一行\n第二行\n第三行');
});

test('cleanText removes standalone page number lines', () => {
  const input = '第一章\n- 12 -\n第 13 页\n中国法律史';

  assert.equal(cleanText(input), '第一章\n中国法律史');
});

test('cleanText collapses repeated blank lines', () => {
  assert.equal(cleanText('甲\n\n\n\n乙'), '甲\n\n乙');
});

