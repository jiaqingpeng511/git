import assert from 'node:assert/strict';
import test from 'node:test';

import { parseGlossary } from '../src/definitions.js';

test('parseGlossary reads tab-separated term definitions', () => {
  const glossary = parseGlossary('# comment\n七出三不去\t七出包括无子等；三不去包括有所娶无所归等。\n');

  assert.equal(glossary['七出三不去'], '七出包括无子等；三不去包括有所娶无所归等。');
});
