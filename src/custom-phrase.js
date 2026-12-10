function assertSafeValue(value, label) {
  if (!value || /[\t\r\n]/.test(value)) {
    throw new Error(`${label} must be non-empty and contain no tabs or newlines`);
  }
}

export function createCustomPhrase(terms, options = {}) {
  if (!Array.isArray(terms) || terms.length === 0) {
    throw new Error('Cannot create custom_phrase entries with no terms');
  }

  const { definitions = {}, includeJoinedCodes = false } = options;
  const rows = [];
  for (const item of terms) {
    rows.push(item);
    const joinedCode = item.code.replaceAll(' ', '');
    if (includeJoinedCodes && joinedCode !== item.code) {
      rows.push({ ...item, code: joinedCode });
    }
    const definition = definitions[item.term];
    if (definition && definition.trim()) {
      const normalizedDefinition = definition.trim().startsWith(`${item.term}：`)
        ? definition.trim().slice(item.term.length + 1)
        : definition.trim();
      const explained = {
        ...item,
        term: `${item.term}：${normalizedDefinition.replace(/[\t\r\n]+/g, ' ').trim()}`,
        score: Math.max(1, item.score - 1),
      };
      rows.push(explained);
      if (includeJoinedCodes && joinedCode !== item.code) {
        rows.push({ ...explained, code: joinedCode });
      }
    }
  }

  return `${rows
    .map((item) => {
      assertSafeValue(item.term, 'term');
      assertSafeValue(item.code, 'code');
      if (!Number.isFinite(item.score)) {
        throw new Error(`Invalid score for term: ${item.term}`);
      }
      return `${item.term}\t${item.code}\t${item.score.toFixed(4)}`;
    })
    .join('\n')}\n`;
}

