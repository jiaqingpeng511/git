function sentenceScore(sentence, term) {
  const compact = sentence
    .replace(/\s+/g, '')
    .replaceAll('“', '"')
    .replaceAll('”', '"');
  let score = 0;
  if (compact.includes(`称作${term}`)) score += 120;
  if (compact.includes(`所谓${term}`)) score += 110;
  if (compact.includes(`${term}是指`)) score += 100;
  if (compact.includes(`${term}是`)) score += 90;
  if (compact.includes(`${term}，即`)) score += 80;
  if (compact.includes(`${term}即`)) score += 70;
  if (compact.includes(`即"${term}"`)) score += 80;
  if (sentence.length <= 100) score += 20;
  if (sentence.indexOf(term) <= 30) score += 10;
  if (/出版社|年版|第\s*\d+\s*页|参考文献|试论|论述|简析|思考题/.test(sentence)) {
    score -= 200;
  }
  return score;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function cleanDefinition(sentence, term) {
  let clean = sentence
    .replace(/\s+/g, ' ')
    .replace(/(?<=[\p{Script=Han}]) (?=[\p{Script=Han}])/gu, '')
    .replace(/\s+([，。；：！？、）》」』】])/gu, '$1')
    .replace(/([（《「『【])\s+/gu, '$1')
    .trim();

  clean = clean.replace(
    /^(?:[\d一二三四五六七八九十]+[，,、.]|[（(][一二三四五六七八九十]+[）)]|第[一二三四五六七八九十]+(?:则|节|章)?)\s*/u,
    '',
  );
  const termIndex = clean.indexOf(term);
  if (termIndex > 0 && termIndex <= 12 && /[、，,.]/u.test(clean.slice(0, termIndex))) {
    clean = clean.slice(termIndex);
  }
  clean = clean.replace(/^["'“”]+\s*/u, '');
  clean = clean.replace(
    new RegExp(`^${escapeRegExp(term)}(?=${escapeRegExp(term)})`, 'u'),
    '',
  );
  return clean;
}

function clipAroundTerm(sentence, term, maxLength) {
  if (sentence.length <= maxLength) {
    return sentence;
  }

  const index = sentence.indexOf(term);
  const lead = Math.max(0, Math.min(index - 18, sentence.length - maxLength));
  const end = Math.min(sentence.length, lead + maxLength);
  return `${lead > 0 ? '…' : ''}${sentence.slice(lead, end)}${end < sentence.length ? '…' : ''}`;
}

export function findDefinition(text, term, options = {}) {
  const { maxLength = 72 } = options;
  const sentences = text
    .split(/(?<=[。！？；])/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.includes(term));

  if (sentences.length === 0) {
    return null;
  }

  const best = sentences
    .map((sentence) => ({
      sentence,
      score: sentenceScore(sentence, term),
    }))
    .sort((left, right) => right.score - left.score || left.sentence.length - right.sentence.length)[0]
    .sentence;

  if (sentenceScore(best, term) < 60) {
    return null;
  }

  return clipAroundTerm(cleanDefinition(best, term), term, maxLength);
}

function escapeLuaString(value) {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('\r', '')
    .replaceAll('\n', ' ');
}

export function createLuaDefinitions(definitions) {
  const entries = Object.entries(definitions)
    .filter(([, definition]) => definition && definition.trim())
    .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0));

  const lines = ['return {'];
  for (const [term, definition] of entries) {
    lines.push(`  ["${escapeLuaString(term)}"] = "${escapeLuaString(definition)}",`);
  }
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

export function parseGlossary(text) {
  const glossary = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const tab = trimmed.indexOf('\t');
    if (tab <= 0) {
      continue;
    }
    const term = trimmed.slice(0, tab).trim();
    const definition = trimmed.slice(tab + 1).trim();
    if (term && definition) {
      glossary[term] = definition;
    }
  }
  return glossary;
}

