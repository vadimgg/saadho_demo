/* Prototype: the type specimen's copy (?specimen=type). Saadho's own words, one sample
   per role, from ref/Satsang 1.1.docx and the Satsang page's copy, then one line of
   IAST under each, to judge a face's diacritics across the whole hierarchy. */
import { hero, satsangPanelCopy } from '../satsang/content.js';

export const specimen = {
  eyebrow: 'Prototype',
  title: 'Type',
  intro:
    'Every role in the type system, as this screen shows it. The large roles grow with the screen, from a 360px phone to a 1440px laptop; the values beside each are read from the page as it is.',
  // {width}: the screen's width now; {serif}: the serif on show
  now: '{width}px wide · serif: {serif}',
  serifs: 'Try another serif',
  // The default face, for the link back to it
  defaultSerif: 'Literata',
  // The words around each role's readings
  values: { tracking: 'tracking', untracked: 'no tracking', capitals: 'capitals' },
  iast: 'Sādhanā · Śiva · Pañcākṣarī · Ṛṣi · Oṃ Namaḥ',
  // role: the class t-<role> and the tokens --type-<role>-* (tokens.css)
  roles: [
    { role: 'display', use: 'The hero’s title', sample: hero.title },
    { role: 'title', use: 'A section’s name: a page section, the phone menu', sample: 'Meet Gurudev' },
    { role: 'heading', use: 'A sheet’s or a card’s title', sample: satsangPanelCopy.join.title },
    { role: 'statement-l', use: 'A large quote; the phone menu’s pages', sample: 'Come home to your own truth.' },
    {
      role: 'statement-m',
      use: 'A lede or a name in the phone menu',
      sample: 'In Satsang, even a small glimpse of your own truth dissolves many of these layers.',
    },
    { role: 'statement-s', use: 'Rows of pages, names, facts', sample: 'Panchakshari Naad Meditation' },
    { role: 'statement-xs', use: 'Rows in a small card; facts on a phone', sample: 'Live · Online · Free' },
    { role: 'lede', use: 'The sans line under a page’s title', sample: hero.lede },
    {
      role: 'body',
      use: 'Reading text',
      sample:
        'What you call yourself is mostly impressions gathered since childhood: borrowed beliefs, borrowed dreams, borrowed ideas of what success should look like. They are not you. Underneath, you are very pure.',
    },
    { role: 'body-s', use: 'Notes, a sheet’s intro, the footer', sample: satsangPanelCopy.join.intro },
    { role: 'meta', use: 'Hints, times, a field’s name', sample: 'The live link opens after 7:30 AM on Satsang Sundays.' },
    { role: 'label', use: 'Things you act on; small titles', sample: hero.join },
  ],
};
