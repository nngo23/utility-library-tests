/**
 * Unit tests for src/misc/fileUtils.js
 * Functions under test: getExtension, removeExtension
 *
 * Application context: an Inkscape-like editor picks the export format from
 * the file extension and builds export and autosave file names from the
 * drawing name (for example "logo.2026-12-13.svg"). Drawing names often
 * contain several dots, so the last dot, not the first, marks the extension.
 *
 * Contracts (JSDoc): "Extracts file extension from filename." and
 * "Removes file extension." Reference convention: Node's path.extname/basename
 * treat only the part after the LAST dot as the extension, and treat a leading
 * dot (".gitignore") as part of the name, not as an extension.
 */
import { describe, it, expect } from 'vitest';
import { getExtension, removeExtension } from '../../src/misc/fileUtils.js';

describe('getExtension', () => {
  it.each([
    ['drawing.svg', 'svg'],
    ['export.png', 'png'],
    ['document.pdf', 'pdf'],
    ['a.b', 'b']
  ])('returns the extension of %s', (name, expected) => {
    expect(getExtension(name)).toBe(expected);
  });

  it('keeps the original letter case', () => {
    expect(getExtension('PHOTO.PNG')).toBe('PNG');
  });

  it('returns only the last part for double extensions', () => {
    expect(getExtension('archive.tar.gz')).toBe('gz');
  });

  it('uses the last dot when the name contains several dots', () => {
    expect(getExtension('my.drawing.v2.svg')).toBe('svg');
    expect(getExtension('logo.2026-12-13.svg')).toBe('svg');
  });

  it('returns an empty string when there is no extension', () => {
    expect(getExtension('README')).toBe('');
    expect(getExtension('drawing')).toBe('');
  });

  it('returns an empty string for an empty filename', () => {
    expect(getExtension('')).toBe('');
  });

  it('returns an empty string when the name ends with a dot', () => {
    expect(getExtension('file.')).toBe('');
  });

  it('treats a leading-dot file as having no extension', () => {
    expect(getExtension('.gitignore')).toBe('');
  });

  it('handles file names with spaces', () => {
    expect(getExtension('my drawing final.svg')).toBe('svg');
  });
});

describe('removeExtension', () => {
  it.each([
    ['drawing.svg', 'drawing'],
    ['export.png', 'export'],
    ['a.b', 'a']
  ])('removes the extension from %s', (name, expected) => {
    expect(removeExtension(name)).toBe(expected);
  });

  it('keeps the original letter case', () => {
    expect(removeExtension('PHOTO.PNG')).toBe('PHOTO');
  });

  it('returns the name unchanged when there is no extension', () => {
    expect(removeExtension('README')).toBe('README');
    expect(removeExtension('drawing')).toBe('drawing');
  });

  it('returns an empty string for an empty filename', () => {
    expect(removeExtension('')).toBe('');
  });

  it('removes only the last extension and keeps the rest of the name', () => {
    expect(removeExtension('archive.tar.gz')).toBe('archive.tar');
    expect(removeExtension('my.drawing.v2.svg')).toBe('my.drawing.v2');
  });

  it('keeps a date stamp in an autosave style name', () => {
    expect(removeExtension('logo.2026-12-13.svg')).toBe('logo.2026-12-13');
  });

  it('removes a trailing dot', () => {
    expect(removeExtension('file.')).toBe('file');
  });

  it('keeps a leading-dot file name intact', () => {
    expect(removeExtension('.gitignore')).toBe('.gitignore');
  });

  it('handles file names with spaces', () => {
    expect(removeExtension('my drawing final.svg')).toBe('my drawing final');
  });
});

describe('getExtension and removeExtension together', () => {
  it.each(['drawing.svg', 'my.drawing.v2.svg', 'logo.2026-12-13.svg', 'archive.tar.gz'])(
    'rebuild the original name %s',
    (name) => {
      expect(`${removeExtension(name)}.${getExtension(name)}`).toBe(name);
    }
  );
});
