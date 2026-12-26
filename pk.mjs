import { readdirSync } from 'node:fs';
import { readCaptions } from './scripts/talks/captions.js';
import { linesOf } from './scripts/talks/lines.js';
const T = '/private/tmp/claude-501/s/398239322749/scratchpad/videos/tr/';
const [from, n, ...ids] = process.argv.slice(2);
for (const id of ids) {
  const f = readdirSync(T + 'all').find((x) => x.startsWith(id + '.'));
  const lines = linesOf(readCaptions(T + 'all/' + f));
  const i = Math.floor(lines.length * +from);
  console.log(`## ${f} (${lines.length} lines)\n` + lines.slice(i, i + +n).map((l) => l.slice(0, 330)).join('\n'));
}
