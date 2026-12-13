/**
 * Unit tests for src/validation/numberValidationUtils.js
 * Function under test: inRange
 *
 * Application context: an Inkscape-like editor validates user input such as
 * the export resolution (DPI), the autosave interval and the zoom level
 * against allowed limits before using it.
 *
 * Contract (JSDoc): "Checks if a value is within a range (inclusive)."
 */
import { describe, it, expect } from 'vitest';
import { inRange } from '../../src/validation/numberValidationUtils.js';

describe('inRange', () => {
  describe('inside the range', () => {
    it('returns true for a value in the middle', () => {
      expect(inRange(5, 0, 10)).toBe(true);
    });

    it('returns true for decimals', () => {
      expect(inRange(0.5, 0, 1)).toBe(true);
    });

    it('returns true for negative ranges', () => {
      expect(inRange(-5, -10, -1)).toBe(true);
    });

    it('returns true for a range spanning zero', () => {
      expect(inRange(0, -5, 5)).toBe(true);
    });
  });

  describe('boundaries are inclusive', () => {
    it('returns true when value equals min', () => {
      expect(inRange(0, 0, 10)).toBe(true);
    });

    it('returns true when value equals max', () => {
      expect(inRange(10, 0, 10)).toBe(true);
    });

    it('returns true when min equals max and value matches', () => {
      expect(inRange(3, 3, 3)).toBe(true);
    });
  });

  describe('outside the range', () => {
    it('returns false for a value below min', () => {
      expect(inRange(-1, 0, 10)).toBe(false);
    });

    it('returns false for a value above max', () => {
      expect(inRange(11, 0, 10)).toBe(false);
    });

    it('returns false for a value just outside the boundaries', () => {
      expect(inRange(-0.0001, 0, 10)).toBe(false);
      expect(inRange(10.0001, 0, 10)).toBe(false);
    });

    it('returns false when min equals max and value differs', () => {
      expect(inRange(4, 3, 3)).toBe(false);
    });
  });

  describe('export DPI example', () => {
    it('accepts the screen default of 96 DPI', () => {
      expect(inRange(96, 1, 1200)).toBe(true);
    });

    it('accepts 300 DPI', () => {
      expect(inRange(300, 1, 1200)).toBe(true);
    });

    it('rejects 0 DPI', () => {
      expect(inRange(0, 1, 1200)).toBe(false);
    });

    it('rejects 5000 DPI', () => {
      expect(inRange(5000, 1, 1200)).toBe(false);
    });
  });

  describe('special numeric values', () => {
    it('returns false for NaN', () => {
      expect(inRange(NaN, 0, 10)).toBe(false);
    });

    it('returns false for Infinity against a finite range', () => {
      expect(inRange(Infinity, 0, 10)).toBe(false);
      expect(inRange(-Infinity, 0, 10)).toBe(false);
    });

    it('returns true for Infinity against an unbounded range', () => {
      expect(inRange(Infinity, 0, Infinity)).toBe(true);
    });
  });

  describe('reversed range (min greater than max)', () => {
    it('contains no values', () => {
      expect(inRange(5, 10, 0)).toBe(false);
      expect(inRange(10, 10, 0)).toBe(false);
    });
  });

  it('always returns a boolean', () => {
    for (const value of [-1, 0, 5, 10, 11, NaN]) {
      expect(typeof inRange(value, 0, 10)).toBe('boolean');
    }
  });
});
