/* The registry of a program page's hero designs: the content names one (`hero.design`); the
   first is the default. Each takes PageHero's props (content, actions, facts), so a new design
   is one more entry here and nothing else changes. Chosen the same way as a section's design
   (components/program/sections.js), and tried with ?study=1&hero=<name>; one set aside moves
   to src/archive. */
import { variant } from '../../lib/variant.js';
import { PageHero } from './PageHero.jsx';

export const HERO_DESIGNS = {
  // The words on the left, beside the photo's subject, the program's call under them
  left: PageHero,
  // The words centred low over the photo's darkened foot, under its subject, and no call: the
  // opening is the program's name and its facts, and the call waits further down the page
  // (the closing's, and a section's that carries it)
  centred: variant(PageHero, { align: 'centre', actions: [] }),
};
