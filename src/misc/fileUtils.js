/**
 * Extracts file extension from filename.
 * @param {string} filename
 * @returns {string}
 */
export function getExtension(filename) {
  const index = filename.lastIndexOf(".");
  return index <= 0 ? "" : filename.slice(index + 1);
}

/**
 * Removes file extension.
 * @param {string} filename
 * @returns {string}
 */
export function removeExtension(filename) {
  const index = filename.lastIndexOf(".");
  return index <= 0 ? filename : filename.slice(0, index);
}

/**
 * Checks if filename has extension.
 * @param {string} filename
 * @returns {boolean}
 */
export function hasExtension(filename) {
  return filename.includes(".");
}

/**
 * Normalizes filename (lowercase).
 * @param {string} filename
 * @returns {string}
 */
export function normalizeFilename(filename) {
  return filename.toLowerCase();
}

