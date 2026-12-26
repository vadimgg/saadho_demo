import { parse } from 'yaml';
import own from '../../assets/images.yaml?raw';
import studied from './assets/images.yaml?raw';

/* The paintings a study may put in place of a page's own, by name: the site's
   (assets/images.yaml) and those only the studies use (assets/images.yaml here). */
const URLS = {
  ...import.meta.glob('/assets/paintings/*.{png,webp,svg}', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob('/src/studies/assets/paintings/*.{png,webp}', { eager: true, query: '?url', import: 'default' }),
};
const named = (list, folder) =>
  Object.fromEntries(
    Object.entries(parse(list))
      .filter(([, { file }]) => file.startsWith('paintings/'))
      .map(([name, { file, focus, ...about }]) => {
        const [x, y] = focus?.split(' ') ?? [];
        return [name, { src: URLS[`${folder}/${file}`], ...about, ...(focus && { focus: { x, y } }) }];
      }),
  );
const PAINTINGS = { ...named(own, '/assets'), ...named(studied, '/src/studies/assets') };
/** A painting by its name, for a design that is given names. */
export const paintingOf = (name) => PAINTINGS[name];
const same = (painting, name) => painting?.src === PAINTINGS[name].src;

/** What the passage over Ardhanarishvara may be set over instead. */
export const SHRINES = ['ardhanarishvara', 'linga'];

/**
 * How the night's flow ends, in the painting at its foot:
 *   wide      the page's own: the sunrise and the daybreak in one wide painting
 *   together  the same, in the earlier painting of it
 *   apart     the sunrise a scene of its own by the last moment, then a daybreak of clouds
 *   off       no daybreak: the night ends where the section below begins
 */
export const DAYBREAKS = ['wide', 'together', 'apart', 'off'];

/** Whether a section's painting is the one a shrine choice replaces. */
export const isShrine = (content) => same(content.backdrop, 'ardhanarishvara');

/** The poem's first dawn, which the earlier daybreaks were painted with. */
const FIRST_DAWN = { together: 'grace-of-shiva-dawn', apart: 'grace-of-shiva-dawn' };

/**
 * A section's content with the paintings the study asks for in place of its own.
 * look: { theme, shrine, daybreak }
 */
export function repainted(kind, content, { theme, shrine, daybreak }) {
  // The Shivalinga and the tripundra were each painted twice: for Dusk, on its slate, and before it
  const dusk = theme === 'dusk';
  if (kind === 'prose' && isShrine(content) && shrine === 'linga') {
    return { ...content, backdrop: PAINTINGS[dusk ? 'linga-glow-dusk' : 'linga-glow'] };
  }
  if (kind === 'steps' && !dusk) {
    return { ...content, steps: content.steps.map((s) => (same(s.backdrop, 'tripundra-mist-dusk') ? { ...s, backdrop: PAINTINGS['tripundra-mist'] } : s)) };
  }
  // The misty Himalaya, lent to a process without a painting, for the designs that lay one
  if (kind === 'process' && !content.backdrop) return { ...content, backdrop: PAINTINGS['misty-mountains'] };
  if (kind === 'verse' && content.backdrop && FIRST_DAWN[daybreak]) return { ...content, backdrop: PAINTINGS[FIRST_DAWN[daybreak]] };
  if (kind === 'flow' && content.backdrop && daybreak !== 'wide') {
    if (daybreak === 'off') return { ...content, backdrop: undefined };
    if (daybreak === 'together') return { ...content, backdrop: PAINTINGS['night-flow-daybreak-sunrise'] };
    const last = content.moments.length - 1;
    return {
      ...content,
      backdrop: PAINTINGS['night-flow-daybreak'],
      moments: content.moments.map((m, i) => (i === last ? { ...m, backdrop: PAINTINGS['night-flow-sunrise'] } : m)),
    };
  }
  return content;
}
