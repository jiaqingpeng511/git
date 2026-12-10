function assertSafeValue(value, label) {
  if (!value || /[\t\r\n]/.test(value)) {
    throw new Error(`${label} must be non-empty and contain no tabs or newlines`);
  }
}

export function createCustomPhrase(terms) {
  if (!Array.isArray(terms) || terms.length === 0) {
    throw new Error('Cannot create custom_phrase entries with no terms');
  }

  return `${terms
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

