import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { spawnSync } from 'node:child_process';

/* What YouTube says of each film (its language, its length), kept in a file so that it is asked
   once: one line of JSON for each, { id, language, duration }. A file from elsewhere can seed it. */

export const CACHE = 'node_modules/.cache/talks/youtube.jsonl';
const PAUSE_MS = 4000;

/** Map of film → { language, duration }, from the files given (the later one wins). */
export function readFacts(...files) {
  const facts = new Map();
  for (const file of files) {
    if (!file || !existsSync(file)) continue;
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      try {
        const { id, language, duration } = JSON.parse(line);
        if (id) facts.set(id, { language: language ?? null, duration: duration ?? null });
      } catch {
        // A line cut short by a stopped run is only skipped
      }
    }
  }
  return facts;
}

/**
 * Asks YouTube, one film at a time and unhurried, for the films in `ids`, adding each answer to the
 * cache. Stops at the first refusal, so that it is not asked for again until later. Returns the
 * answers and why it stopped (or null).
 */
export async function askYouTube(ids, facts, cache = CACHE) {
  mkdirSync(dirname(cache), { recursive: true });
  for (const id of ids) {
    const run = spawnSync('yt-dlp', ['--skip-download', '--no-warnings', '--print', '%(language)s|%(duration)s', `https://www.youtube.com/watch?v=${id}`], { encoding: 'utf8' });
    if (run.status !== 0) return { stoppedAt: id, why: (run.stderr || run.error?.message || 'no answer').trim().split('\n').pop() };
    const [language, duration] = run.stdout.trim().split('|');
    const fact = { id, language: language === 'NA' ? null : language, duration: Number(duration) || null };
    appendFileSync(cache, `${JSON.stringify(fact)}\n`);
    facts.set(id, fact);
    await new Promise((done) => setTimeout(done, PAUSE_MS));
  }
  return { stoppedAt: null };
}
