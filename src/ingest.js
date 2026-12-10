import { readFileSync } from 'node:fs';

function isPageMarker(line) {
  return (
    /^[-—–]\s*\d{1,4}\s*[-—–]$/.test(line) ||
    /^第?\s*\d{1,4}\s*页$/.test(line) ||
    /^\d{1,4}$/.test(line)
  );
}

export function cleanText(raw) {
  const normalized = raw
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');

  const lines = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => !isPageMarker(line));

  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function readTextFile(path) {
  return cleanText(readFileSync(path, 'utf8'));
}

