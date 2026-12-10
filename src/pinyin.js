import { pinyin } from 'pinyin-pro';

export function encodeTerm(term) {
  const syllables = pinyin(term, {
    toneType: 'none',
    type: 'array',
    v: true,
  }).filter(Boolean);

  if (syllables.length === 0) {
    throw new Error(`Cannot generate pinyin for term: ${term}`);
  }

  return {
    term,
    code: syllables.join(' '),
    abbreviation: syllables.map((syllable) => syllable[0]).join(''),
  };
}

