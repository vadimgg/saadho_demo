import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

/*
  A `var(--name)` with no fallback needs the name set somewhere in src, or the value it stands in
  for is silently missing (a layer removed in one branch while another still used it). A name may
  be set in CSS (`--name:`), by script ('--name' in quotes) or by `@property`. Names built in
  script are listed in BUILT.
*/
const BUILT = [/^--hp-/]; // forms/sheet/unfoldSheet.js sets --hp-x, --hp-y … from a name it builds

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.(css|jsx?|astro|mdx)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
const src = files('src').map((path) => ({ path, text: readFileSync(path, 'utf8') }));

const set = new Set(
  src.flatMap(({ text }) => [
    ...text.matchAll(/(--[\w-]+)\s*:/g),
    ...text.matchAll(/['"`](--[\w-]+)['"`]/g),
    ...text.matchAll(/@property\s+(--[\w-]+)/g),
  ].map((m) => m[1])),
);

test('every custom property used without a fallback is set somewhere', () => {
  const unset = src.flatMap(({ path, text }) =>
    [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/var\((--[\w-]+)\s*\)/g)]
      .map((m) => m[1])
      .filter((name) => !set.has(name) && !BUILT.some((b) => b.test(name)))
      .map((name) => `${path}: ${name}`),
  );
  expect([...new Set(unset)]).toEqual([]);
});
