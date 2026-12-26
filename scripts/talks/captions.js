import { existsSync, readFileSync } from 'node:fs';

/* YouTube's captions as it hands them out (json3): events, each with its start and its words. */

/** [{ at, end, text }] (seconds) from a json3 caption file; speaker marks (">>") and sound notes
    ("[music]", "[संगीत]", "♪") are left out, and so is a cue that says the same as the one before. */
export function readCaptions(path) {
  const events = JSON.parse(readFileSync(path, 'utf8')).events ?? [];
  const cues = [];
  for (const event of events) {
    const text = (event.segs ?? [])
      .map((s) => s.utf8)
      .join('')
      .replace(/>>|&gt;&gt;/g, ' ')
      .replace(/\[[^\]]*\]|♪/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text || text === cues.at(-1)?.text) continue;
    const at = (event.tStartMs ?? 0) / 1000;
    cues.push({ at, end: at + (event.dDurationMs ?? 0) / 1000, text });
  }
  return cues;
}

/** The first of these files that is there, or null. */
export const firstThere = (paths) => paths.find((p) => existsSync(p)) ?? null;
