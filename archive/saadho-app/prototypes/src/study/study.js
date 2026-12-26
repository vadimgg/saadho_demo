/* Prototype: the study layer. A program page's content names its theme and each section's
   design; the address tries others over them, and ?study=1 shows a switcher to choose with
   (StudySwitcher, from StudyProgramPage):
     ?<kind>=<design>  every section of that kind in another of its designs (?faq=ask), one of
                       the kind's in components/program/sections.js (a process section is lent
                       the misty Himalaya for the design that lays it: withProcessGround)
     ?closing=<design> the closing call in another of its designs (CLOSING_DESIGNS there)
     ?hero=<design>    the hero in another of its designs (HERO_DESIGNS in
                       components/hero/heroes.js)
     ?theme=<name>     the whole site in another colour theme (THEMES)
     ?marks=<name>     every flame and bead on the page, and in the bar's cards, in another mark
                       set (MARK_SETS in components/icons/markSets.js)
     ?shrine=<name>    the passage's Shivalinga in another painting (SHRINES)
     ?daybreak=<name>  the night's flow's daybreak, the painting its foot runs out through into
                       the section below: apart from the culmination's sunrise (the
                       content's), together with it in one painting, or off (DAYBREAKS)
     ?tz=<zone>        the schedule as a viewer in another time zone would see it
     ?tray=<design>    the bottom bar's card of pages in another of its designs (TRAY_DESIGNS in
                       components/nav/tabbar/trays/trays.js), on every page (App.jsx reads it)
   The routes draw the program pages through StudyProgramPage, which reads this; ProgramPage
   and the content never do. Once a study is decided, the winner goes into the content (or
   styles/theme.css), the rest into src/archive, and its entries here go. */
import { PAINTINGS } from '../assets.js';
import { TRAY_DESIGNS } from '../components/nav/tabbar/trays/trays.js';
import { HERO_DESIGNS } from '../components/hero/heroes.js';
import { DEFAULT_MARK_SET, MARK_SETS } from '../components/icons/markSets.js';
import { CLOSING_DESIGNS, SECTION_DESIGNS } from '../components/program/sections.js';
import { DEFAULT_PAGE_THEME } from '../lib/pageTheme.js';
import { isZone } from '../lib/viewerZone.js';

/** The design ?<key>= asks for, when `designs` has one by that name; else null (the content's own). */
function askedDesign(key, params, designs = SECTION_DESIGNS[key]) {
  const asked = params.get(key);
  return asked && Object.hasOwn(designs ?? {}, asked) ? asked : null;
}

/** `content` with every section of a kind the address names, and the closing call and the hero
    if it names them, in the design it asks for. */
export function withDesigns(content, params) {
  const closing = content.closing && askedDesign('closing', params, CLOSING_DESIGNS);
  const hero = content.hero && askedDesign('hero', params, HERO_DESIGNS);
  return {
    ...content,
    hero: hero ? { ...content.hero, design: hero } : content.hero,
    sections: Array.isArray(content.sections)
      ? content.sections.map((s) => {
          const design = askedDesign(s?.kind, params);
          return design ? { ...s, design } : s;
        })
      : content.sections,
    closing: closing ? { ...content.closing, design: closing } : content.closing,
  };
}

/* The colour themes to try (?theme=valley), over the page's own. Dusk and Nightfall are the
   pages' themes (styles/theme.css, Page themes); Valley is under study (theme-studies.css). If
   it is chosen, its values go into theme.css; if not, into src/archive/themes.css. */
export const THEMES = ['dusk', 'nightfall', 'valley'];

/** The colour theme `params` names; an unknown name, or none, is the page's own (`fallback`,
    its content's `theme`), or else the default. */
export function themeOf(params, fallback) {
  const asked = params.get('theme');
  return THEMES.includes(asked) ? asked : fallback || DEFAULT_PAGE_THEME;
}

/* The page's markers in another set (?marks=leaf), over the page's own: the brush's flame and
   bead, or the client's in gold leaf, each in ink or in its leaf (MARK_SETS). If one is chosen,
   the page names it in its content (`marks`) or it becomes the default; the rest go to
   src/archive, with the drawings only they use. */
export const MARK_SET_NAMES = Object.keys(MARK_SETS);

/** The mark set `params` names; an unknown name, or none, is the page's own (`fallback`, its
    content's `marks`), or else the brush's. */
export function marksOf(params, fallback) {
  const asked = params.get('marks');
  return MARK_SET_NAMES.includes(asked) ? asked : fallback || DEFAULT_MARK_SET;
}

/* Paintings a theme has repainted in its own colours, each in place of the one it repaints,
   by that one's src; the theme's block (styles/theme.css) sets the night they are painted in
   (--night-painted). Dusk is a page's theme now, so its paintings can go into that page's
   content, and this with them. */
const THEME_PAINTINGS = {
  dusk: new Map([
    [PAINTINGS.lingaGlow.src, PAINTINGS.lingaGlowDusk],
    [PAINTINGS.tripundraMist.src, PAINTINGS.tripundraMistDusk],
  ]),
};

/** `content` with each backdrop, a passage's or a step's, in `theme`'s painting of it, where the theme has one. */
export function withThemePaintings(content, theme) {
  const repainted = THEME_PAINTINGS[theme];
  if (!repainted || !Array.isArray(content.sections)) return content;
  const repaint = (part) => {
    const painting = repainted.get(part?.backdrop?.src);
    return painting ? { ...part, backdrop: { ...part.backdrop, ...painting } } : part;
  };
  return {
    ...content,
    sections: content.sections.map((section) => {
      const shown = repaint(section);
      return Array.isArray(shown?.steps) ? { ...shown, steps: shown.steps.map(repaint) } : shown;
    }),
  };
}

/* The painting the passage's shrine is set over (ProseShrine), chosen the same way
   (?shrine=ardhanarishvara): each in place of the content's Shivalinga, found by its src. The
   first is the default, the client's choice; `linga` is the content's own painting. A choice
   wins over the theme: the theme repaints the Shivalinga only (THEME_PAINTINGS), so once it is replaced there is nothing to
   repaint, and the choice brings its own night (shrine-studies.css). If one is chosen, its
   painting goes into the content in place of the Shivalinga, and this goes. */
export const SHRINES = { ardhanarishvara: PAINTINGS.ardhanarishvara, linga: null };

/** The shrine's painting `params` names; an unknown name falls back to the first. */
export function shrineOf(params) {
  const asked = params.get('shrine');
  return Object.hasOwn(SHRINES, asked) ? asked : Object.keys(SHRINES)[0];
}

/** Whether a section is set over the Shivalinga, the painting a shrine choice replaces. */
export function isShrineSection(section) {
  return section?.backdrop?.src === PAINTINGS.lingaGlow.src;
}

/** `content` with the Shivalinga a passage is set over in `shrine`'s painting, when it names one. */
export function withShrine(content, shrine) {
  const painting = SHRINES[shrine];
  if (!painting || !Array.isArray(content.sections)) return content;
  return {
    ...content,
    sections: content.sections.map((s) => (isShrineSection(s) ? { ...s, backdrop: { ...painting } } : s)),
  };
}

/* The night's daybreak (a flow's `backdrop`, which the scenes design runs its foot out through
   into the section below), and the poem's dawn after it, tried four ways (?daybreak=together):
     wide      the content's: the sunrise and the daybreak in one painting, painted wide so it
               lies low on a laptop, and the poem after it on its own wide dawn, the sun risen
               higher; the culmination without a scene of its own
     together  the same in the earlier pair: the daybreak painted 16:9
               (PAINTINGS.nightFlowDaybreakSunrise) and the poem's first dawn
               (PAINTINGS.graceOfShivaDawn)
     apart     the culmination's sunrise, a scene of its own (PAINTINGS.nightFlowSunrise),
               then the daybreak of clouds alone (PAINTINGS.nightFlowDaybreak), and the poem's
               first dawn
     off       no daybreak: the night ends on its own, where the section below begins
   Wide is the page's now; whichever stays goes into the content, and this goes. */
export const DAYBREAKS = ['wide', 'together', 'apart', 'off'];

/** The daybreak `params` names; an unknown name, or none, is the content's own (wide). */
export function daybreakOf(params) {
  const asked = params.get('daybreak');
  return DAYBREAKS.includes(asked) ? asked : DAYBREAKS[0];
}

/** Whether a page has a daybreak to change: a flow section with a backdrop. */
export function hasDaybreak(content) {
  return Array.isArray(content.sections) && content.sections.some((s) => s?.kind === 'flow' && s.backdrop);
}

/** `content` with the flow's daybreak, and the poem's dawn after it, as `daybreak` says. */
export function withDaybreak(content, daybreak) {
  if (daybreak === 'wide' || !Array.isArray(content.sections)) return content;
  const flow = (s) => {
    if (daybreak === 'off') return { ...s, backdrop: undefined };
    if (daybreak === 'together') return { ...s, backdrop: { ...PAINTINGS.nightFlowDaybreakSunrise } };
    const moments = Array.isArray(s.moments) ? s.moments : [];
    const last = moments.length - 1;
    return {
      ...s,
      backdrop: { ...PAINTINGS.nightFlowDaybreak },
      moments: moments.map((m, i) => (i === last ? { ...m, backdrop: { ...PAINTINGS.nightFlowSunrise } } : m)),
    };
  };
  // The earlier pairs were painted with the poem's first dawn
  const verse = (s) => (daybreak === 'off' ? s : { ...s, backdrop: { ...PAINTINGS.graceOfShivaDawn } });
  return {
    ...content,
    sections: content.sections.map((s) => {
      if (s?.kind === 'flow' && s.backdrop) return flow(s);
      if (s?.kind === 'verse' && s.backdrop) return verse(s);
      return s;
    }),
  };
}

/* The misty Himalaya (PAINTINGS.mistyMountains), lent to a process section that has no backdrop
   of its own, for the study that lays it along the section's foot (?process=path-misty). The
   other designs leave a process's backdrop out, so lending it changes nothing else. If that
   study is picked, the painting goes into the page's content, and this goes. */
export function withProcessGround(content) {
  if (!Array.isArray(content.sections)) return content;
  return {
    ...content,
    sections: content.sections.map((s) =>
      s?.kind === 'process' && !s.backdrop ? { ...s, backdrop: { ...PAINTINGS.mistyMountains } } : s,
    ),
  };
}

/* The bottom bar's card of pages, in another of its designs (?tray=grow), on <html data-tray>,
   which the app follows (App.jsx). The study switcher changes it in place (chooseTray), so the
   card changes at once, with the address kept in step. Once one is picked it becomes
   TRAY_DESIGN (barLook.js), the rest go to src/archive/nav, and this goes. */
export const TRAYS = Object.keys(TRAY_DESIGNS);

/** The card's design `params` names, or null (the site's own) when it names none there is. */
export function trayOf(params) {
  const asked = params.get('tray');
  return TRAYS.includes(asked) ? asked : null;
}

/** The card's design on show (<html data-tray>). */
export const shownTray = () => document.documentElement.dataset.tray;

/** Shows the card in `design` everywhere at once, and keeps it in the address. */
export function chooseTray(design) {
  document.documentElement.dataset.tray = design;
  const url = new URL(window.location.href);
  url.searchParams.set('tray', design);
  window.history.replaceState(window.history.state, '', url);
}

/* The viewer's time zone, over the device's, to see the schedule as a viewer
   elsewhere would: ?tz=America/New_York (any IANA zone; ?tz=Asia/Kolkata for India's). */

/** The zone ?tz= names, or null (the device's own) when it names none Intl knows. */
export function viewerZoneOf(params) {
  const zone = params.get('tz');
  return isZone(zone) ? zone : null;
}
