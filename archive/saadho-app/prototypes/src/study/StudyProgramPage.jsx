import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { HERO_DESIGNS } from '../components/hero/heroes.js';
import { CLOSING_DESIGNS, SECTION_DESIGNS } from '../components/program/sections.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { ViewerZoneContext } from '../lib/viewerZone.js';
import { ProgramPage } from '../pages/program/ProgramPage.jsx';
import { normalizeProgram } from '../pages/program/programContent.js';
import { StudySwitcher } from './StudySwitcher.jsx';
import {
  DAYBREAKS,
  MARK_SET_NAMES,
  SHRINES,
  THEMES,
  TRAYS,
  chooseTray,
  daybreakOf,
  hasDaybreak,
  isShrineSection,
  marksOf,
  shownTray,
  shrineOf,
  themeOf,
  viewerZoneOf,
  withDaybreak,
  withDesigns,
  withProcessGround,
  withShrine,
  withThemePaintings,
} from './study.js';
import './theme-studies.css';
// After the themes, so a chosen shrine painting's night wins over the theme's
import './shrine-studies.css';

/**
 * Prototype: a program page with its content's choices tried over from the address (study.js):
 * a section kind in another of its designs (?faq=ask), the closing call and the hero in another
 * of theirs (?closing=, ?hero=), the whole site in another colour theme
 * (?theme=), every flame and bead in another mark set (?marks=, on <html data-marks>, which the
 * bar's cards follow too), the theme's repaintings of the content's paintings
 * (withThemePaintings), the passage's shrine over another painting with its own night (?shrine=, shrine-studies.css),
 * the night's flow with its daybreak apart from the sunrise, together with it, or off
 * (?daybreak=), the misty Himalaya lent to the registration's steps for the design that lays
 * it (withProcessGround) and the viewer's time zone (?tz=). With ?study=1 a switcher tries them
 * (StudySwitcher): one row for the theme, one for the marks, one for the bottom bar's card of pages (?tray=,
 * on <html data-tray>, which the bar follows at once), one for the hero, one for the shrine where the page has one, one per
 * section kind on the page that has more than one design, and the daybreak's after the flow's
 * where the page has one, then the closing call's. The routes draw program pages with this in place of ProgramPage
 * (src/routes.js); ProgramPage knows nothing of it.
 */
export function StudyProgramPage({ content }) {
  const [search, setSearch] = useState(() => window.location.search);
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const theme = themeOf(params, content.theme);
  const marks = marksOf(params, content.marks);
  const shrine = shrineOf(params);
  const daybreak = daybreakOf(params);
  // The shrine's painting is chosen before the theme repaints, so a chosen painting is not repainted
  const shown = useMemo(
    () => ({ ...withThemePaintings(withShrine(withDaybreak(withProcessGround(withDesigns(content, params)), daybreak), shrine), theme), theme, marks }),
    [content, params, shrine, theme, daybreak, marks],
  );

  // The chosen shrine painting's night, on <html> beside the theme it wins over; gone with the
  // page. Only where the page has the Shivalinga's passage, so it never paints another page's night.
  const hasShrine = useMemo(() => Array.isArray(content.sections) && content.sections.some(isShrineSection), [content]);
  useLayoutEffect(() => {
    if (!hasShrine || !SHRINES[shrine]) return;
    const root = document.documentElement;
    root.dataset.shrine = shrine;
    return () => delete root.dataset.shrine;
  }, [hasShrine, shrine]);

  // Keep the address in step with the choice, without a new history entry and with the
  // hash route (which page this is) left as it is
  const choose = useCallback((key, value) => {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    window.history.replaceState(window.history.state, '', url);
    setSearch(url.search);
  }, []);

  // The bar's card: on <html>, for the bar to follow; this keeps the switcher's row in step
  const [tray, setTray] = useState(shownTray);
  const pickTray = useCallback((name) => {
    chooseTray(name);
    setTray(name);
  }, []);

  const studying = params.get('study') === '1';
  const rows = useMemo(
    () => (studying ? studyRows(content, shown, { theme, marks, shrine, hasShrine, daybreak, tray }, choose, pickTray) : []),
    [studying, content, shown, theme, marks, shrine, hasShrine, daybreak, tray, choose, pickTray],
  );

  return (
    <ViewerZoneContext.Provider value={viewerZoneOf(params)}>
      <ProgramPage content={shown} />
      {studying && <StudySwitcher label="Study" rows={rows} />}
    </ViewerZoneContext.Provider>
  );
}

const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
// The hero and the closing call have no id of their own: the hero is the top of the page, the
// closing the end of the page's main, just before the footer
const scrollToTop = () => window.scrollTo({ top: 0, behavior: scrollBehavior() });
const scrollToEnd = () => document.getElementById('main')?.scrollIntoView({ behavior: scrollBehavior(), block: 'end' });

/** The switcher's rows: the theme, the marks, the bar's card, the hero, the shrine, then the first section
    of each kind, in page order, the flow's followed by its daybreak's, then the closing call. */
function studyRows(content, shown, { theme, marks, shrine, hasShrine, daybreak, tray }, choose, pickTray) {
  const rows = [
    { key: 'theme', label: 'Theme', choices: THEMES, current: theme, onChoose: (name) => choose('theme', name) },
    { key: 'marks', label: 'Marks', choices: MARK_SET_NAMES, current: marks, onChoose: (name) => choose('marks', name) },
    { key: 'tray', label: 'Bar card', choices: TRAYS, current: tray, onChoose: pickTray },
  ];
  const page = normalizeProgram(shown, SECTION_DESIGNS, CLOSING_DESIGNS, HERO_DESIGNS);
  if (page.hero) {
    rows.push({
      key: 'hero',
      label: 'hero',
      choices: Object.keys(HERO_DESIGNS),
      current: page.hero.design,
      onChoose: (name) => choose('hero', name),
      onLabel: scrollToTop,
    });
  }
  if (hasShrine) {
    // The passage set over the Shivalinga, found before the shrine's painting replaces it
    const at = normalizeProgram(content, SECTION_DESIGNS, CLOSING_DESIGNS).sections.find(isShrineSection)?.id;
    rows.push({
      key: 'shrine',
      label: 'Shrine',
      choices: Object.keys(SHRINES),
      current: shrine,
      onChoose: (name) => choose('shrine', name),
      onLabel: at && (() => scrollTo(at)),
    });
  }
  const seen = new Set();
  for (const s of page.sections) {
    if (seen.has(s.kind)) continue;
    seen.add(s.kind);
    rows.push({
      key: s.kind,
      label: s.kind,
      choices: Object.keys(SECTION_DESIGNS[s.kind]),
      current: s.design,
      onChoose: (name) => choose(s.kind, name),
      onLabel: () => scrollTo(s.id),
    });
    if (s.kind === 'flow' && hasDaybreak(content)) {
      rows.push({
        key: 'daybreak',
        label: 'Daybreak',
        choices: DAYBREAKS,
        current: daybreak,
        onChoose: (name) => choose('daybreak', name),
        onLabel: () => scrollTo(s.id),
      });
    }
  }
  if (page.closing) {
    rows.push({
      key: 'closing',
      label: 'closing',
      choices: Object.keys(CLOSING_DESIGNS),
      current: page.closing.design,
      onChoose: (name) => choose('closing', name),
      onLabel: scrollToEnd,
    });
  }
  return rows;
}
