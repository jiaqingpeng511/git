import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { readOcrPages } from '../src/ocr-pages.js';

test('readOcrPages reads page files in numeric order and ignores other files', () => {
  const directory = mkdtempSync(join(tmpdir(), 'bookime-ocr-'));
  try {
    writeFileSync(join(directory, 'page-0010.txt'), '第十页', 'utf8');
    writeFileSync(join(directory, 'page-0002.txt'), '第二页', 'utf8');
    writeFileSync(join(directory, 'manifest.json'), '{}', 'utf8');

    assert.equal(readOcrPages(directory), '第二页\n\n第十页');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('readOcrPages fails clearly when no page files exist', () => {
  const directory = mkdtempSync(join(tmpdir(), 'bookime-empty-'));
  try {
    assert.throws(() => readOcrPages(directory), /no OCR page files/i);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('readOcrPages can restrict content to a page range', () => {
  const directory = mkdtempSync(join(tmpdir(), 'bookime-range-'));
  try {
    writeFileSync(join(directory, 'page-0001.txt'), '第一页', 'utf8');
    writeFileSync(join(directory, 'page-0002.txt'), '第二页', 'utf8');
    writeFileSync(join(directory, 'page-0003.txt'), '第三页', 'utf8');

    assert.equal(readOcrPages(directory, { startPage: 2, endPage: 3 }), '第二页\n\n第三页');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
