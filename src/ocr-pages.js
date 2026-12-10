import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { readTextFile } from './ingest.js';

function pageNumber(fileName) {
  const match = /^page-(\d+)\.txt$/i.exec(fileName);
  return match ? Number.parseInt(match[1], 10) : null;
}

export function readOcrPages(directory, options = {}) {
  const {
    startPage = Number.NEGATIVE_INFINITY,
    endPage = Number.POSITIVE_INFINITY,
  } = options;
  const pages = readdirSync(directory)
    .map((fileName) => ({ fileName, page: pageNumber(fileName) }))
    .filter((item) => item.page !== null)
    .filter((item) => item.page >= startPage && item.page <= endPage)
    .sort((left, right) => left.page - right.page);

  if (pages.length === 0) {
    throw new Error(`No OCR page files found in directory: ${directory}`);
  }

  const content = pages
    .map((item) => readTextFile(join(directory, item.fileName)))
    .filter(Boolean)
    .join('\n\n');

  if (!content) {
    throw new Error(`OCR page files are empty in directory: ${directory}`);
  }
  return content;
}

