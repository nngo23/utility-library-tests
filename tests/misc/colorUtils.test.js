/**
 * Unit tests for src/misc/colorUtils.js
 * Functions under test: rgbToHex, hexToRgb, isHexColor
 *
 * Application context: an Inkscape-like vector editor stores fill and stroke
 * colors as "#rrggbb" strings (as in SVG) and needs RGB channels for the
 * colour picker. Wrong conversions change the colours of a user's drawing.
 *
 * Expected values come from the JSDoc contract and the HEX colour format, not
 * from what the implementation currently returns.
 */
import { describe, it, expect } from 'vitest';
import { rgbToHex, hexToRgb, isHexColor } from '../../src/misc/colorUtils.js';

/** Runs fn and reports either its value or the error it threw. */
function outcome(fn) {
  try {
    return { value: fn() };
  } catch (error) {
    return { error };
  }
}

describe('isHexColor', () => {
  it.each(['#000000', '#ffffff', '#FFFFFF', '#a1B2c3', '#123456', '#abcdef'])(
    'accepts the valid 6-digit colour %s',
    (color) => {
      expect(isHexColor(color)).toBe(true);
    }
  );

  it.each([
    ['missing #', '000000'],
    ['5 digits', '#12345'],
    ['7 digits', '#1234567'],
    ['non-hex letters', '#GGGGGG'],
    ['non-hex symbol', '#12345!'],
    ['empty string', ''],
    ['only a hash', '#'],
    ['leading space', ' #ffffff'],
    ['trailing space', '#ffffff '],
    ['trailing newline', '#ffffff\n'],
    ['double hash', '##ffffff'],
    ['colour name', 'red']
  ])('rejects %s', (_label, value) => {
    expect(isHexColor(value)).toBe(false);
  });

  it.each([null, undefined, 123456, {}, [], true])(
    'rejects the non-string value %s without throwing',
    (value) => {
      expect(isHexColor(value)).toBe(false);
    }
  );
});

describe('rgbToHex', () => {
  it('converts white', () => {
    expect(rgbToHex(255, 255, 255)).toBe('#ffffff');
  });

  it('converts black to a full 6-digit colour', () => {
    expect(rgbToHex(0, 0, 0)).toBe('#000000');
  });

  it('converts pure red, green and blue', () => {
    expect(rgbToHex(255, 0, 0)).toBe('#ff0000');
    expect(rgbToHex(0, 255, 0)).toBe('#00ff00');
    expect(rgbToHex(0, 0, 255)).toBe('#0000ff');
  });

  it('converts a mixed colour whose channels all have two digits', () => {
    expect(rgbToHex(171, 205, 239)).toBe('#abcdef');
  });

  it('pads channel values below 16 with a leading zero', () => {
    expect(rgbToHex(1, 2, 3)).toBe('#010203');
    expect(rgbToHex(15, 15, 15)).toBe('#0f0f0f');
  });

  it('keeps channel boundary values 16 and 15 in the right position', () => {
    expect(rgbToHex(16, 15, 16)).toBe('#100f10');
  });

  it('always returns a string that isHexColor accepts', () => {
    const channels = [0, 1, 9, 10, 15, 16, 127, 128, 254, 255];
    for (const r of channels) {
      for (const g of channels) {
        for (const b of channels) {
          const hex = rgbToHex(r, g, b);
          expect(isHexColor(hex), `rgbToHex(${r}, ${g}, ${b}) = ${hex}`).toBe(true);
        }
      }
    }
  });

  it('returns the same result for repeated calls (pure function)', () => {
    expect(rgbToHex(10, 20, 30)).toBe(rgbToHex(10, 20, 30));
  });

  // The contract for invalid channels is not documented. Either rejecting
  // them or clamping them is acceptable; silently returning a malformed
  // colour is not, because it would end up inside the saved SVG file.
  it.each([
    ['above 255', [256, 0, 0]],
    ['negative', [-1, 0, 0]],
    ['fractional', [1.5, 2, 3]]
  ])('never returns a malformed colour for channel values %s', (_label, [r, g, b]) => {
    const result = outcome(() => rgbToHex(r, g, b));
    expect(result.error !== undefined || isHexColor(result.value)).toBe(true);
  });
});

describe('hexToRgb', () => {
  it('converts black and white', () => {
    expect(hexToRgb('#000000')).toEqual({ r: 0, g: 0, b: 0 });
    expect(hexToRgb('#ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('converts pure red, green and blue', () => {
    expect(hexToRgb('#ff0000')).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb('#00ff00')).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb('#0000ff')).toEqual({ r: 0, g: 0, b: 255 });
  });

  it('converts a mixed colour', () => {
    expect(hexToRgb('#abcdef')).toEqual({ r: 171, g: 205, b: 239 });
  });

  it('accepts uppercase and mixed-case digits', () => {
    expect(hexToRgb('#ABCDEF')).toEqual({ r: 171, g: 205, b: 239 });
    expect(hexToRgb('#aBcDeF')).toEqual({ r: 171, g: 205, b: 239 });
  });

  it('accepts a colour without the leading #', () => {
    expect(hexToRgb('ff8000')).toEqual({ r: 255, g: 128, b: 0 });
  });

  it('returns an object with exactly the keys r, g and b', () => {
    expect(Object.keys(hexToRgb('#102030')).sort()).toEqual(['b', 'g', 'r']);
  });

  it('returns a new object on every call', () => {
    expect(hexToRgb('#102030')).not.toBe(hexToRgb('#102030'));
  });

  it('round-trips with rgbToHex for channels of 16 or more', () => {
    for (const [r, g, b] of [[16, 32, 255], [128, 128, 128], [200, 100, 50]]) {
      expect(hexToRgb(rgbToHex(r, g, b))).toEqual({ r, g, b });
    }
  });

  it('round-trips with rgbToHex for dark colours (channels below 16)', () => {
    for (const [r, g, b] of [[0, 0, 0], [1, 2, 3], [15, 0, 15]]) {
      expect(hexToRgb(rgbToHex(r, g, b))).toEqual({ r, g, b });
    }
  });

  // Application requirement: SVG and CSS files commonly contain 3-digit
  // shorthand such as #fff or #f00, which a vector editor must be able to
  // read. This goes beyond the library's documented 6-digit format.
  describe('3-digit shorthand (application requirement)', () => {
    it('expands #fff to white', () => {
      expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('expands #f00 to red', () => {
      expect(hexToRgb('#f00')).toEqual({ r: 255, g: 0, b: 0 });
    });
  });

  describe('malformed input', () => {
    it.each([
      ['empty string', ''],
      ['non-hex digits', '#xyz123'],
      ['too short', '#12']
    ])('never returns NaN channels for %s (throwing or null is acceptable)', (_label, value) => {
      const result = outcome(() => hexToRgb(value));
      if (result.error !== undefined) return;
      if (result.value === null) return;
      for (const channel of Object.values(result.value)) {
        expect(Number.isNaN(channel)).toBe(false);
      }
    });

    it.each([null, undefined, 123])('does not silently accept the non-string value %s', (value) => {
      const result = outcome(() => hexToRgb(value));
      expect(result.error !== undefined || result.value === null).toBe(true);
    });
  });
});
