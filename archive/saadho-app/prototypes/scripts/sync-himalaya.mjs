/*
  Draws the footer's scene (background/himalaya-bg.js in ../saadho-animations): the end of
  the Himalaya descent, with its evening sky, ranges, clouds, the ashram on its knoll and the
  lit lamp, as ONE still SVG, into src/archive/footer/footer-scene.svg. The footer shows
  it as an image, so there is no script, scroll work or parallax on the site.

  The front ridge is drawn in the footer's own colour, read from --bark in theme.css, so it
  runs into the footer without a seam. Re-run this when the design or --bark changes.

  Run from prototypes/:  node scripts/sync-himalaya.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../../../saadho-animations/background/himalaya-bg.js');
const TOKENS = path.resolve(here, '../src/styles/theme.css');
const OUT = path.resolve(here, '../src/archive/footer/footer-scene.svg');

const bark = /--bark:\s*(#[0-9a-f]{6})\b/i.exec(fs.readFileSync(TOKENS, 'utf8'));
if (!bark) throw new Error(`expected a six-digit --bark colour in ${TOKENS}`);
const { footerSceneSvg } = createRequire(import.meta.url)(SRC);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, footerSceneSvg({ footerColor: bark[1] }));
console.log(`Wrote ${path.relative(process.cwd(), OUT)} (footer ${bark[1]})`);
