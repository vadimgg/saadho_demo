/*
  Writes footer-scene.svg: the page's end state as one still picture (himalaya-bg.js,
  footerSceneSvg). Run:  node build-footer-scene.mjs [footerColor] [out.svg]
  The front ridge is drawn in the footer's colour so it meets the footer seamlessly; pass the
  footer's colour (default #2D221C). The Saadho site does this itself from its --bark token
  (prototypes/scripts/sync-himalaya.mjs); this copy is for viewing the design.
*/
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const { footerSceneSvg } = createRequire(import.meta.url)('./himalaya-bg.js');
const out = process.argv[3] || path.join(here, 'footer-scene.svg');
fs.writeFileSync(out, footerSceneSvg({ footerColor: process.argv[2] }));
console.log(`Wrote ${out}`);
