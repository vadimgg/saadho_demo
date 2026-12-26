/*
  Small helpers every content checker shares (navContent.js, programContent.js): editor input
  is trimmed, turned into ids that are safe in HTML, and warned about in development only.
*/

/** A trimmed string, or '' for anything else. */
export const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** Lowercase letters, digits and single dashes: safe as an id or a key. */
export const slug = (v) =>
  text(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** `base`, or `base-2`, `base-3`… for the first name that isTaken() lets through. */
export function uniqueKey(base, isTaken) {
  let key = base;
  for (let n = 2; isTaken(key); n++) key = `${base}-${n}`;
  return key;
}

/** A warn() for one checker: development only, and never throws. */
export const warnIn =
  (scope) =>
  (...args) => {
    if (import.meta.env?.DEV) console.warn(`[${scope}]`, ...args);
  };
