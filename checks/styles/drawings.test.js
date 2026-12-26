import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

/*
  Safari draws a filter inside an SVG picture or mask at a coarse resolution, and the drawing with
  it: the bar's icons came out smudged, with a haze round them, while Chrome drew them sharp. So a
  drawing's softness is in its shapes and their opacity. (The paper's grain, a filter written into
  the CSS, is noise with no edges to lose, and is right in both.)
*/
const drawings = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? drawings(join(dir, e.name)) : e.name.endsWith('.svg') ? [join(dir, e.name)] : [],
  );

test('no drawing holds a filter, which Safari would smudge', () => {
  const smudged = [...drawings('assets'), ...drawings('src')]
    .filter((path) => /<filter\b/.test(readFileSync(path, 'utf8')))
    .map((path) => `${path} holds a <filter>: Safari draws it blurred. Take the filter out of the drawing.`);
  expect(smudged).toEqual([]);
});
