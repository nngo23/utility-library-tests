/**
 * Unit tests for src/dates/formatDateUtils.js
 * Functions under test: formatDate, formatTime
 *
 * Application context: an Inkscape-like editor stamps autosave and recovery
 * files with the time they were written, for example
 * "autosave-2026-12-13-09-05-03.svg", so that users can tell versions apart.
 *
 * Contracts (JSDoc): formatDate -> "YYYY-MM-DD", formatTime -> "HH:MM:SS".
 * Both use the date's local time. Test dates are built with the local-time
 * Date constructor, so the results do not depend on the machine's time zone.
 */
import { describe, it, expect } from 'vitest';
import { formatDate, formatTime } from '../../src/dates/formatDateUtils.js';

/** Runs fn and reports either its value or the error it threw. */
function outcome(fn) {
  try {
    return { value: fn() };
  } catch (error) {
    return { error };
  }
}

describe('formatDate', () => {
  it('formats a normal date as YYYY-MM-DD', () => {
    expect(formatDate(new Date(2026, 11, 13))).toBe('2026-12-13');
  });

  it('pads a single-digit month and day with zeros', () => {
    expect(formatDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('does not pad a two-digit month and day', () => {
    expect(formatDate(new Date(2026, 9, 10))).toBe('2026-10-10');
  });

  it('uses the 1-12 month numbering, not 0-11', () => {
    expect(formatDate(new Date(2026, 0, 31))).toBe('2026-01-31');
    expect(formatDate(new Date(2026, 11, 1))).toBe('2026-12-01');
  });

  it('handles a leap day', () => {
    expect(formatDate(new Date(2024, 1, 29))).toBe('2024-02-29');
  });

  it('handles the rollover from February 28 to March 1 in a non-leap year', () => {
    expect(formatDate(new Date(2026, 1, 28))).toBe('2026-02-28');
    expect(formatDate(new Date(2026, 1, 29))).toBe('2026-03-01');
  });

  it('handles the last second of the year', () => {
    expect(formatDate(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
  });

  it('handles the first second of the year', () => {
    expect(formatDate(new Date(2026, 0, 1, 0, 0, 0))).toBe('2026-01-01');
  });

  it('ignores the time of day', () => {
    expect(formatDate(new Date(2026, 5, 15, 3, 0, 0))).toBe(formatDate(new Date(2026, 5, 15, 21, 30, 0)));
  });

  it('does not modify the date it receives', () => {
    const date = new Date(2026, 5, 15, 12, 0, 0);
    const before = date.getTime();
    formatDate(date);
    expect(date.getTime()).toBe(before);
  });

  it('produces a string matching the YYYY-MM-DD pattern', () => {
    expect(formatDate(new Date(2026, 6, 4))).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  // An invalid date would otherwise end up inside an autosave file name.
  it('never returns a string containing NaN for an invalid date (throwing is acceptable)', () => {
    const result = outcome(() => formatDate(new Date('not a date')));
    expect(result.error !== undefined || !String(result.value).includes('NaN')).toBe(true);
  });
});

describe('formatTime', () => {
  it('formats a normal time as HH:MM:SS', () => {
    expect(formatTime(new Date(2026, 11, 13, 14, 30, 45))).toBe('14:30:45');
  });

  it('pads single-digit hours, minutes and seconds with zeros', () => {
    expect(formatTime(new Date(2026, 11, 13, 9, 5, 3))).toBe('09:05:03');
  });

  it('formats midnight as 00:00:00', () => {
    expect(formatTime(new Date(2026, 11, 13, 0, 0, 0))).toBe('00:00:00');
  });

  it('formats noon as 12:00:00', () => {
    expect(formatTime(new Date(2026, 11, 13, 12, 0, 0))).toBe('12:00:00');
  });

  it('uses the 24-hour clock', () => {
    expect(formatTime(new Date(2026, 11, 13, 13, 0, 0))).toBe('13:00:00');
    expect(formatTime(new Date(2026, 11, 13, 23, 59, 59))).toBe('23:59:59');
  });

  it('ignores milliseconds without rounding up', () => {
    expect(formatTime(new Date(2026, 0, 1, 12, 30, 45, 999))).toBe('12:30:45');
  });

  it('ignores the calendar date', () => {
    expect(formatTime(new Date(2020, 1, 29, 8, 15, 0))).toBe(formatTime(new Date(2026, 11, 13, 8, 15, 0)));
  });

  it('does not modify the date it receives', () => {
    const date = new Date(2026, 5, 15, 12, 34, 56);
    const before = date.getTime();
    formatTime(date);
    expect(date.getTime()).toBe(before);
  });

  it('produces a string matching the HH:MM:SS pattern', () => {
    expect(formatTime(new Date(2026, 6, 4, 1, 2, 3))).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('never returns a string containing NaN for an invalid date (throwing is acceptable)', () => {
    const result = outcome(() => formatTime(new Date('not a date')));
    expect(result.error !== undefined || !String(result.value).includes('NaN')).toBe(true);
  });
});
