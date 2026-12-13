import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration.
 *
 * Coverage is measured only for the six library files that contain the ten
 * functions chosen for testing (see README). The lcov report is what the
 * Coveralls GitHub Action uploads from the CI pipeline.
 */
export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportOnFailure: true,
      include: [
        'src/misc/colorUtils.js',
        'src/logic/rangeUtils.js',
        'src/math/roundingUtils.js',
        'src/misc/fileUtils.js',
        'src/dates/formatDateUtils.js',
        'src/validation/numberValidationUtils.js'
      ]
    }
  }
});
