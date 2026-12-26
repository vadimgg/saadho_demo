/*
  Copies the footer's painting (footer/footer-painting.svg in ../saadho-animations) into
  src/components/backdrop/. The study's build.py draws it from the watercolour concept; never
  edit the copy by hand. Its paper is --paper-painted in theme.css.

  Run from prototypes/:  node scripts/sync-footer-painting.mjs
*/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../../../saadho-animations/footer/footer-painting.svg');
const OUT = path.resolve(here, '../src/components/backdrop/footer-painting.svg');

fs.copyFileSync(SRC, OUT);
console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
