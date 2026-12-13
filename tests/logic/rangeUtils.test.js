/**
 * Unit tests for src/logic/rangeUtils.js
 * Function under test: clamp
 *
 * Application context: an Inkscape-like editor limits values such as object
 * opacity (0-1), zoom level and export DPI to an allowed range. A value
 * outside the range must be pulled to the nearest limit.
 *
 * Contract (JSDoc): "Clamps a value between min and max."
 */
import { describe, it, expect } from 'vitest';
import { clamp } from '../../src/logic/rangeUtils.js';

describe('clamp', () => {
  describe('values inside the range', () => {
    it('returns the value unchanged', () => {
      expect(clamp(5, 0, 10)).toBe(5);
    });

    it('returns the value unchanged for decimals (opacity)', () => {
      expect(clamp(0.5, 0, 1)).toBe(0.5);
    });

    it('returns the value unchanged for negative ranges', () => {
      expect(clamp(-5, -10, -1)).toBe(-5);
    });
  });

  describe('values on the boundaries', () => {
    it('returns min when value equals min', () => {
      expect(clamp(0, 0, 10)).toBe(0);
    });

    it('returns max when value equals max', () => {
      expect(clamp(10, 0, 10)).toBe(10);
    });
  });

  describe('values below min', () => {
    it('returns min', () => {
      expect(clamp(-5, 0, 10)).toBe(0);
    });

    it('returns min for a value just below it', () => {
      expect(clamp(-0.0001, 0, 1)).toBe(0);
    });

    it('returns min for negative ranges', () => {
      expect(clamp(-20, -10, -1)).toBe(-10);
    });

    it('returns min for -Infinity', () => {
      expect(clamp(-Infinity, 0, 10)).toBe(0);
    });
  });

  describe('values above max', () => {
    it('returns max', () => {
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it('returns max for opacity above 1', () => {
      expect(clamp(1.2, 0, 1)).toBe(1);
    });

    it('returns max for a DPI value above the limit', () => {
      expect(clamp(5000, 1, 1200)).toBe(1200);
    });

    it('returns max for negative ranges', () => {
      expect(clamp(5, -10, -1)).toBe(-1);
    });

    it('returns max for Infinity', () => {
      expect(clamp(Infinity, 0, 10)).toBe(10);
    });
  });

  describe('degenerate range (min equals max)', () => {
    it.each([1, 3, 5])('always returns the single allowed value for input %s', (value) => {
      expect(clamp(value, 3, 3)).toBe(3);
    });
  });

  describe('properties', () => {
    const inputs = [];
    for (let v = -100; v <= 100; v += 7) inputs.push(v);

    it('always returns a result inside [min, max]', () => {
      for (const value of inputs) {
        const result = clamp(value, -20, 30);
        expect(result, `clamp(${value}, -20, 30) = ${result}`).toBeGreaterThanOrEqual(-20);
        expect(result, `clamp(${value}, -20, 30) = ${result}`).toBeLessThanOrEqual(30);
      }
    });

    it('is idempotent: clamping twice equals clamping once', () => {
      for (const value of inputs) {
        const once = clamp(value, -20, 30);
        expect(clamp(once, -20, 30)).toBe(once);
      }
    });

    it('is monotonic: a larger input never gives a smaller result', () => {
      let previous = clamp(inputs[0], -20, 30);
      for (const value of inputs.slice(1)) {
        const current = clamp(value, -20, 30);
        expect(current, `clamp(${value}, -20, 30)`).toBeGreaterThanOrEqual(previous);
        previous = current;
      }
    });
  });
});
