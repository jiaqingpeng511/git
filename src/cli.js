#!/usr/bin/env node

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { extractTerms } from './extract.js';
import { readTextFile } from './ingest.js';
import { encodeTerm } from './pinyin.js';
import { createRimeDictionary } from './rime.js';

const help = `
BookIME - turn a book into a Rime dictionary

Usage:
  bookime <book.txt> [--output <file>] [--name <dictionary_name>] [--limit <number>]

Options:
  -o, --output   Output .dict.yaml path (default: build/bookime.dict.yaml)
  -n, --name     Rime dictionary name (default: bookime)
  -l, --limit    Maximum number of terms (default: 300)
  -h, --help     Show this help
`.trim();

function run() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: 'string', short: 'o', default: 'build/bookime.dict.yaml' },
      name: { type: 'string', short: 'n', default: 'bookime' },
      limit: { type: 'string', short: 'l', default: '300' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    console.log(help);
    return;
  }

  if (positionals.length !== 1) {
    throw new Error('Expected exactly one input TXT file. Use --help for usage.');
  }

  const limit = Number.parseInt(values.limit, 10);
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error('--limit must be a positive integer');
  }

  const inputPath = resolve(positionals[0]);
  const outputPath = resolve(values.output);
  const text = readTextFile(inputPath);
  const candidates = extractTerms(text, { limit });
  if (candidates.length === 0) {
    throw new Error('No candidate terms were found in the input text');
  }

  const terms = candidates.map((candidate) => ({
    ...encodeTerm(candidate.term),
    score: candidate.score,
  }));

  const dictionary = createRimeDictionary({
    name: values.name,
    terms,
  });

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, dictionary, 'utf8');

  console.log(`Imported: ${inputPath}`);
  console.log(`Terms: ${terms.length}`);
  console.log(`Output: ${outputPath}`);
  console.log('Preview:');
  for (const item of terms.slice(0, 10)) {
    console.log(`  ${item.term}\t${item.code}\t${item.score.toFixed(2)}`);
  }
}

try {
  run();
} catch (error) {
  console.error(`bookime: ${error.message}`);
  process.exitCode = 1;
}
