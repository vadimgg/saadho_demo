import { existsSync, readFileSync } from 'node:fs';

/* YouTube's captions as it hands them out (json3): events, each with its start and its words. */

/** [{ at (seconds), text }] from a json3 caption file; the speaker marks (">>") and sound notes
    ("[music]", "[संगीत]") are left out. */
export function readCaptions(path) {
  const events = JSON.parse(readFileSync(path, 'utf8')).events ?? [];
  const lines = [];
  for (const event of events) {
    const text = (event.segs ?? [])
      .map((s) => s.utf8)
      .join('')
      .replace(/>>/g, ' ')
      .replace(/\[[^\]]*\]|♪/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text) lines.push({ at: (event.tStartMs ?? 0) / 1000, text });
  }
  return lines;
}

/** The first of these files that is there, or null. */
export const firstThere = (paths) => paths.find((p) => existsSync(p)) ?? null;
