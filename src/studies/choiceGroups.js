import { isZone } from '#lib/viewerZone.js';
import { SITE_TRAY } from '#nav/tabbar/trayDesign.js';
import { MARK_SET_NAMES } from './marks.js';
import { DIYAS, FLAMES, LOTUSES } from './night/icons.js';
import { DAYBREAKS, SHRINES, isShrine } from './paintings.js';
import { PRICES, hasFigure } from './process/prices.js';
import { chosen } from './study.js';
import { TRAYS } from './trays/trays.js';

/*
  Everything a study page lets you choose, as groups of choices: what a menu (StudyMenu) lists
  and what the page is drawn by. A group:
    label     what is chosen ('Design', 'Time zone')
    options   [{ name, label, note, preview? }]: the name in the address and how it is listed
    current   the name on show;  own: the page's own
    keys      where the address may say it, the narrowest first
    key       where a choice is written;  unsaid: the name on show without it there
    low       it changes what stands low in its section, so the list is kept short, clear of it
*/

const OWN = 'page’s own';

/** labels: how to list names that don't speak for themselves; note: what is said of the own one, if anything */
function group(choices, { label, keys, key = keys[0], names, own, labels = {}, previews, note = OWN }) {
  const read = (from) => from.reduceRight((below, k) => chosen(choices, k, names, below), own);
  return {
    label,
    keys,
    key,
    own,
    current: read(keys),
    unsaid: read(keys.slice(keys.indexOf(key) + 1)),
    options: names.map((name) => ({ name, label: labels[name] ?? name, note: name === own ? note : null, preview: previews?.[name] })),
  };
}

/** The colour themes to try: the pages' own (styles/theme.css) and Valley (theme-studies.css). */
const THEMES = ['dusk', 'nightfall', 'valley'];
/** A page that names no theme wears the site's own colours. */
export const NO_THEME = 'none';

/** Where the reader may be, for the schedule; ?tz= takes any other zone too (?tz=Asia/Tokyo). */
export const OWN_ZONE = 'own';
const ZONES = {
  [OWN_ZONE]: 'where you are',
  'Asia/Kolkata': 'India',
  'America/New_York': 'New York',
  'Europe/London': 'London',
  'Australia/Sydney': 'Sydney',
};

/**
 * What is chosen once for the whole page, by its key in the address. The first three are the
 * page's own menu; the others are listed on the section they show in (sectionGroups).
 * page: { theme, marks }: the page's own look
 */
export function pageGroups(choices, page) {
  const one = (key, label, names, own, more) => group(choices, { label, keys: [key], names, own, ...more });
  const drawing = (key, label, previews) => one(key, label, ['original', ...Object.keys(previews)], 'original', { previews, note: null });
  const zone = choices.get('tz');
  return {
    theme: page.theme ? one('theme', 'Theme', THEMES, page.theme) : one('theme', 'Theme', [NO_THEME, ...THEMES], NO_THEME),
    marks: one('marks', 'Marks', MARK_SET_NAMES, page.marks),
    tray: one('tray', 'Bar card', TRAYS, SITE_TRAY.name),
    // The passage over Ardhanarishvara, over the Shivalinga instead
    shrine: one('shrine', 'Painting', SHRINES, SHRINES[0]),
    diya: drawing('diya', 'Diya', DIYAS),
    lotus: drawing('lotus', 'Lotus', LOTUSES),
    flame: drawing('flame', 'Flame', FLAMES),
    // How the night's flow ends
    daybreak: one('daybreak', 'Daybreak', DAYBREAKS, DAYBREAKS[0]),
    // How a step's figure, the contribution's amount, is set
    price: { ...one('price', 'Price', PRICES, PRICES[0]), low: true },
    tz: one('tz', 'Time zone', [...new Set([...Object.keys(ZONES), ...(isZone(zone) ? [zone] : [])])], OWN_ZONE, { labels: ZONES, note: null }),
  };
}

/**
 * The menus of one section: [{ part?, name, groups }]. Most have one, named by the kind. One of several
 * parts has one for each, named by the part (?card=opens), as its designs are given by part.
 */
export function sectionMenus(choices, section, page, sections) {
  const { kind, design, designs } = section;
  if (Array.isArray(designs)) return [{ name: kind, groups: sectionGroups(choices, section, page, sections) }];
  return Object.entries(designs).map(([part, names]) => ({
    part,
    name: part,
    groups: [group(choices, { label: 'Design', keys: [part], names, own: design[part] })],
  }));
}

/**
 * What can be tried on one section: its designs first, then whatever else shows in it.
 * section:  as the page's sections are kept (study.js)
 * page:     the page's groups (pageGroups)
 * sections: all of the page's, since a choice made on one of two of a kind is that one's alone
 */
function sectionGroups(choices, section, page, sections) {
  const { kind, id, design, designs, content } = section;
  const mine = `${kind}.${id}`;
  const alone = sections.filter((s) => s.kind === kind).length < 2 && !choices.has(mine);
  return [
    group(choices, { label: 'Design', keys: [mine, kind], key: alone || !id ? kind : mine, names: designs, own: design }),
    isShrine(content) && page.shrine,
    kind === 'prose' && content.emblem && content.quote && page.diya,
    kind === 'flow' && content.icon && content.moments.length > 1 && page.lotus,
    kind === 'flow' && content.icon && page.flame,
    kind === 'flow' && content.backdrop && page.daybreak,
    kind === 'process' && hasFigure(content) && page.price,
    kind === 'schedule' && page.tz,
  ].filter(Boolean);
}
