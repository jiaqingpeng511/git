# BookIME MVP Review

## Scope

Reviewed the first TXT-to-Rime prototype against `design.md` and `plan.md`.

## Verification

- `npm test`: 29 tests passed.
- `node --check`: all source and test JavaScript files passed.
- CLI help rendered successfully.
- Example legal-history text generated a Rime dictionary.
- A 589-page scanned PDF was OCRed locally in about 11 minutes.
- A 300-term `custom_phrase` file was generated from the full book and deployed
  to Weasel with exit code 0.
- Ancient-history pages 39-372 were selected and the previous full-book custom
  phrase list was replaced with an ancient-history-only list.
- A high-confidence textbook definition table was generated and installed as a
  Rime Lua candidate-comment filter; deployment exited 0.
- `node_modules` and `build` are ignored by Git.

## Findings

### Critical

None.

### Major

None.

### Minor

- Term extraction is heuristic and may include narrative phrases. A seed term
  list is supported to make important concepts deterministic.
- The generic n-gram strategy can truncate a very long proper name. Domain
  dictionaries and user overrides should be added in a later iteration.
- The prototype only generates a dictionary file; it does not patch the Rime
  schema automatically.
- Candidate comments have been deployed but still require a visual typing test
  in WPS after Weasel reloads the configuration.
- Rime candidate comments disappear after a candidate is committed by design.
  Term-plus-definition candidates are generated as a persistent alternative.

## Decision

The MVP is ready to publish as a technical preview. It should not yet be
described as a finished WPS add-in or a fully automatic input method.
