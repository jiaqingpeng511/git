const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });

const functionWords = new Set([
  '的',
  '了',
  '是',
  '在',
  '和',
  '与',
  '及',
  '或',
  '而',
  '为',
  '以',
  '于',
  '对',
  '将',
  '把',
  '被',
  '这',
  '那',
  '其',
  '之',
  '从',
  '由',
  '等',
  '个',
  '种',
  '些',
  '上',
  '下',
  '中',
  '里',
]);

const genericTerms = new Set([
  '中国',
  '法律',
  '历史',
  '制度',
  '研究',
  '重要',
  '基础',
  '思想',
  '社会',
  '秩序',
  '传统',
  '共同',
  '维持',
  '强调',
]);

const lowSignalWords = new Set([
  '研究',
  '重要',
  '强调',
  '共同',
  '维持',
]);

const hanOnly = /^\p{Script=Han}+$/u;

function addCount(map, term, amount = 1) {
  map.set(term, (map.get(term) ?? 0) + amount);
}

function compareCandidates(left, right) {
  if (right.score !== left.score) {
    return right.score - left.score;
  }
  if (right.count !== left.count) {
    return right.count - left.count;
  }
  return left.term < right.term ? -1 : left.term > right.term ? 1 : 0;
}

export function extractTerms(text, options = {}) {
  const {
    limit = 100,
    minLength = 2,
    maxLength = 8,
    maxWordSpan = 3,
  } = options;

  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('limit must be a positive integer');
  }

  const counts = new Map();
  const titleTerms = new Set();

  for (const match of text.matchAll(/《([^》\n]{2,20})》/g)) {
    const title = match[1].trim();
    if (hanOnly.test(title) && title.length >= minLength && title.length <= maxLength) {
      titleTerms.add(title);
      addCount(counts, title);
    }
  }

  const sentences = text.split(/[。！？!?；;\n]+/u);
  for (const sentence of sentences) {
    if (!sentence.trim()) {
      continue;
    }

    const words = [];
    for (const part of segmenter.segment(sentence)) {
      const value = part.segment.trim();
      if (part.isWordLike && hanOnly.test(value)) {
        words.push(value);
      }
    }

    const seen = new Set();
    for (let span = 1; span <= Math.min(maxWordSpan, words.length); span += 1) {
      for (let start = 0; start <= words.length - span; start += 1) {
        const slice = words.slice(start, start + span);
        if (slice.some((word) => functionWords.has(word) || lowSignalWords.has(word))) {
          continue;
        }

        const term = slice.join('');
        if (
          term.length < minLength ||
          term.length > maxLength ||
          genericTerms.has(term) ||
          !hanOnly.test(term)
        ) {
          continue;
        }
        seen.add(term);
      }
    }

    for (const term of seen) {
      addCount(counts, term);
    }
  }

  const ranked = [...counts.entries()]
    .map(([term, count]) => {
      const titleBonus = titleTerms.has(term) ? 100 : 0;
      const lengthBonus = Math.max(0, term.length - 1) * 0.8;
      return {
        term,
        count,
        score: count * 10 + lengthBonus + titleBonus,
      };
    })
    .sort(compareCandidates);

  const filtered = ranked.filter((candidate, index) => {
    return !ranked.some((other, otherIndex) => {
      if (otherIndex === index || other.count < candidate.count) {
        return false;
      }
      return other.term.length > candidate.term.length && other.term.includes(candidate.term);
    });
  });

  return filtered.slice(0, limit);
}

