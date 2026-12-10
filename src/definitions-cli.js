#!/usr/bin/env node

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { createLuaDefinitions, findDefinition, parseGlossary } from './definitions.js';
import { readOcrPages } from './ocr-pages.js';

const help = `
BookIME definitions - extract short book explanations for dictionary terms

Usage:
  bookime-definitions <ocr-page-dir> <custom-phrase-file> [options]

Options:
  -o, --output       Output Lua definitions file
  -r, --report       Optional JSON report path
  -g, --glossary     Optional tab-separated glossary overrides
  --json             Optional JSON definition map path
  --start-page       First OCR page to read
  --end-page         Last OCR page to read
  --max-length       Maximum explanation length (default: 72)
  -h, --help         Show this help
`.trim();

function parsePositiveInteger(value, option) {
  const number = Number.parseInt(value, 10);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`${option} must be a positive integer`);
  }
  return number;
}

function readTerms(path) {
  return [...new Set(readFileSync(path, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.split('\t')[0].trim())
    .filter((line) => line && !line.startsWith('#')))];
}

function run() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: 'string', short: 'o', default: 'build/bookime_defs.lua' },
      report: { type: 'string', short: 'r' },
      glossary: { type: 'string', short: 'g' },
      json: { type: 'string' },
      'start-page': { type: 'string' },
      'end-page': { type: 'string' },
      'max-length': { type: 'string', default: '72' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    console.log(help);
    return;
  }
  if (positionals.length !== 2) {
    throw new Error('Expected an OCR page directory and a custom phrase file. Use --help for usage.');
  }

  const startPage = values['start-page'] === undefined
    ? undefined
    : parsePositiveInteger(values['start-page'], '--start-page');
  const endPage = values['end-page'] === undefined
    ? undefined
    : parsePositiveInteger(values['end-page'], '--end-page');
  const maxLength = parsePositiveInteger(values['max-length'], '--max-length');

  const text = readOcrPages(resolve(positionals[0]), { startPage, endPage });
  const terms = readTerms(resolve(positionals[1]));
  const glossary = values.glossary
    ? parseGlossary(readFileSync(values.glossary, 'utf8'))
    : {};
  const definitions = {};
  const report = [];

  for (const term of terms) {
    const definition = glossary[term] ?? findDefinition(text, term, { maxLength });
    if (definition) {
      definitions[term] = definition;
    }
    report.push({ term, definition });
  }

  const outputPath = resolve(values.output);
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, createLuaDefinitions(definitions), 'utf8');

  if (values.report) {
    const reportPath = resolve(values.report);
    mkdirSync(dirname(reportPath), { recursive: true });
    writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }
  if (values.json) {
    const jsonPath = resolve(values.json);
    mkdirSync(dirname(jsonPath), { recursive: true });
    writeFileSync(jsonPath, `${JSON.stringify(definitions, null, 2)}\n`, 'utf8');
  }

  const found = Object.keys(definitions).length;
  console.log(`Terms checked: ${terms.length}`);
  console.log(`Definitions found: ${found}`);
  console.log(`Output: ${outputPath}`);
}

try {
  run();
} catch (error) {
  console.error(`bookime-definitions: ${error.message}`);
  process.exitCode = 1;
}

