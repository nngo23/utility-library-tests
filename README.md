# Unit tests for the AT00CK37-3004 utility library

[![Coverage Status](https://coveralls.io/repos/github/nngo23/utility-library-tests/badge.svg?branch=main)](https://coveralls.io/github/nngo23/utility-library-tests?branch=main)

Unit tests for a JavaScript utility library, written for a university software-testing exercise.
The tests are designed around an imaginary Inkscape-like vector editor: ten functions were
selected using the MoSCoW method, and only those are tested.

## Library under test

The code in `src/` is the unmodified [AT00CK37-3004 utility library](https://github.com/petri-rantanen/AT00CK37-3004) by Petri Rantanen, licensed under the Apache License 2.0 (see `LICENSE`).
The identified test failures have been corrected through updates to `src/logic/rangeUtils.js`, `src/misc/colorUtils.js`, `src/misc/fileUtils.js` and `src/dates/formatDateUtils.js`, covering issues #1–#8. The floating-point accuracy problem affecting `roundTo` (issue #9) is still present, and its associated test has been disabled.

## Tested functions

| File                                      | Functions                            |
| ----------------------------------------- | ------------------------------------ |
| `src/misc/colorUtils.js`                  | `rgbToHex`, `hexToRgb`, `isHexColor` |
| `src/logic/rangeUtils.js`                 | `clamp`                              |
| `src/math/roundingUtils.js`               | `roundTo`                            |
| `src/misc/fileUtils.js`                   | `getExtension`, `removeExtension`    |
| `src/dates/formatDateUtils.js`            | `formatDate`, `formatTime`           |
| `src/validation/numberValidationUtils.js` | `inRange`                            |

Coverage is measured only for these six files. The remaining library files are intentionally not tested.

## Running the tests

Requires Node.js (tested with v24).

```
npm ci
npm test
```

`npm test` runs Vitest and prints a coverage table; an `lcov` report is written to `coverage/`.
The GitHub Actions workflow in `.github/workflows/test.yml` runs the same command on every push
and uploads the coverage to Coveralls.
