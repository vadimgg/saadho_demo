/* Prototype: what the gallery's exhibits are drawn with (ArchivePage): a section of each kind
   from a real page's content, checked as the page checks it, with the fields put back that only
   designs in the archive read, so each draws as it did when it was under study. Those fields
   left the pages' content when their designs were set aside; their words are kept here. */
import { GOLD_ICONS } from '../assets.js';
import { CLOSING_DESIGNS, SECTION_DESIGNS } from '../components/program/sections.js';
import { mahashivratri } from '../pages/program/mahashivratri.js';
import { normalizeProgram } from '../pages/program/programContent.js';
import { panchakshari } from '../pages/program/panchakshari.js';
import { LISTENING, PAINTED_ICONS, TEAL_GOLD_ICONS } from './assets.js';

// The pages a sample is taken from, in the order they are looked through (most designs set
// aside were made with Panchakshari's content), with where each is (routes.js)
const PAGES = [
  { name: 'Panchakshari', href: '#/programs/panchakshari', content: normalizeProgram(panchakshari, SECTION_DESIGNS, CLOSING_DESIGNS) },
  { name: 'Mahashivratri', href: '#/', content: normalizeProgram(mahashivratri, SECTION_DESIGNS, CLOSING_DESIGNS) },
];

const hasKind = (page, kind) => page.content.sections.some((s) => s.kind === kind);

/**
 * A kind's live designs (components/program/sections.js), in order, each with the pages that
 * wear it ([] for one only the study tries) and where to see it in place: on the first page
 * wearing it, or else on the first page with the kind, tried from the address (?<kind>=).
 */
export function liveDesigns(kind) {
  return live(
    SECTION_DESIGNS[kind],
    kind,
    (p, design) => p.content.sections.some((s) => s.kind === kind && s.design === design),
    (p) => hasKind(p, kind),
  );
}

/** The closing call's live designs (CLOSING_DESIGNS), the same way (?closing=) */
export function liveClosings() {
  return live(CLOSING_DESIGNS, 'closing', (p, design) => p.content.closing?.design === design, (p) => Boolean(p.content.closing));
}

/** `designs`' names, each with the pages that `wear` it and where to see it: the first page
    wearing it, or else the first that `has` a place for it, tried from the address (?<key>=) */
function live(designs, key, wear, has) {
  return Object.keys(designs ?? {}).map((design) => {
    const pages = PAGES.filter((p) => wear(p, design));
    const at = pages[0] ?? PAGES.find(has);
    return { design, pages: pages.map((p) => p.name), href: at && `?study=1&${key}=${design}${at.href}` };
  });
}

/** The pages wearing each theme, by its name ({ dusk: ['Panchakshari'] }), and where each is */
export const PAGE_THEMES = PAGES.reduce((by, p) => {
  (by[p.content.theme] ??= []).push({ name: p.name, href: p.href });
  return by;
}, {});

/** The program's call, for a section navigator's Join */
export const SAMPLE_CTA = PAGES[0].content.cta;

// Each experience's word in Devanagari (the list's `tag`), by its icon's key
const TAGS = {
  innerPeace: 'शान्ति',
  focus: 'एकाग्रता',
  harmony: 'समरसता',
  releaseKarma: 'कर्म-क्षय',
  devotion: 'भक्ति',
  sattvicFoods: 'सात्विक',
  restfulSleep: 'विश्राम',
};
// Each element's form as the tattva yantras draw it (a syllable's `form`, TattvaForm), by sound
const FORMS = { Na: 'square', Ma: 'crescent', Shi: 'triangle', Va: 'circle', Ya: 'egg' };
// Each batch's word for the hour it sits in, in India (a batch's `tag`): dawn and dusk
const BATCH_TAGS = { hindi: 'उषा', english: 'सन्ध्या' };

const iconKey = (src) => Object.keys(GOLD_ICONS).find((key) => GOLD_ICONS[key] === src);

/** The fields only archived designs of a kind read, put back over a page's section */
const RESTORE = {
  // The folio's opening photograph
  prose: (s) => ({ photo: LISTENING }),
  // The section's emblem (the lotus, opening); each item's word, its painted icon, and its gold
  // as painted on teal (the gold-on-teal designs never drew the lit ones)
  list: (s) => ({
    emblem: 'sadhana',
    items: s.items.map((item) => {
      const key = iconKey(item.gold);
      return key ? { ...item, tag: TAGS[key], painting: PAINTED_ICONS[key], gold: TEAL_GOLD_ICONS[key] } : item;
    }),
  }),
  mantra: (s) => ({ syllables: s.syllables.map((syl) => ({ ...syl, form: FORMS[syl.sound] })) }),
  schedule: (s) => ({ batches: s.batches.map((b) => ({ ...b, tag: BATCH_TAGS[b.id] })) }),
};

/**
 * An exhibit of `kind`: the first section of that kind in the pages, with the fields only
 * archived designs read, as the props a design of the kind takes, its id `id`; and the page
 * it came from. Undefined props when no page has the kind.
 */
export function sectionSample(kind, id) {
  for (const { name, content } of PAGES) {
    const section = content.sections.find((s) => s.kind === kind);
    if (!section) continue;
    const { kind: _kind, design: _design, ...props } = section;
    return { page: name, props: { ...props, ...RESTORE[kind]?.(section), id } };
  }
  return { props: { id } };
}

/** A closing call's exhibit: the first page's, with the days the mala strings as beads and the
    deadline the counting designs follow */
export function closingSample() {
  const { name, content } = PAGES[0];
  // Its design is the page's choice, not a prop
  const { design, ...closing } = content.closing;
  return {
    page: name,
    props: { ...closing, days: 42, deadline: { on: '2027-01-20', label: 'Registration closes' } },
  };
}
