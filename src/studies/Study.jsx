import { useLayoutEffect } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { DAYBREAKS, SHRINES, isShrine } from './paintings.js';
import { MARK_SET_NAMES, THEMES, choose, chosen, useChoices, useSections } from './study.js';
import { StudySwitcher } from './StudySwitcher.jsx';
import { TRAYS, showTray } from './trays/trays.js';
import './theme-studies.css';

const scrollTo = (el, block = 'start') => el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block });

/** Where a row's name takes you: its section, the top of the page (the hero), or its end. */
const goTo = ({ kind, id }) => {
  if (kind === 'hero') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  else if (kind === 'closing') scrollTo(document.getElementById('main'), 'end');
  else scrollTo(document.getElementById(id));
};

/**
 * A study page's own controls: puts the theme the address asks for on <html>, as a page's layout
 * does, shows the bar's card it asks for, and draws the switcher: the page's look first, then its sections in
 * order, the first of each kind.
 * page: { theme, marks }: the page's own look
 */
export default function Study({ page }) {
  const choices = useChoices();
  const sections = useSections();
  const theme = chosen(choices, 'theme', THEMES, page.theme);
  const tray = chosen(choices, 'tray', TRAYS, 'ink');

  useLayoutEffect(() => {
    // A page may wear no theme: the site's own colours
    if (theme) document.documentElement.dataset.theme = theme;
  }, [theme]);
  useLayoutEffect(() => showTray(tray), [tray]);

  const row = (key, label, names, own, go) => ({
    key,
    label,
    choices: names,
    current: chosen(choices, key, names, own),
    onChoose: (name) => choose(key, name),
    onLabel: go,
  });
  const rows = [
    row('theme', 'Theme', THEMES, page.theme),
    row('marks', 'Marks', MARK_SET_NAMES, page.marks),
    row('tray', 'Bar card', TRAYS, 'ink'),
  ];
  const seen = new Set();
  for (const s of sections) {
    if (isShrine(s.content)) rows.push(row('shrine', 'Shrine', SHRINES, SHRINES[0], () => goTo(s)));
    if (seen.has(s.kind)) continue;
    seen.add(s.kind);
    rows.push(row(s.kind, s.kind, s.designs, s.design, () => goTo(s)));
    if (s.kind === 'flow' && s.content.backdrop) rows.push(row('daybreak', 'Daybreak', DAYBREAKS, DAYBREAKS[0], () => goTo(s)));
  }
  return <StudySwitcher label="Study" rows={rows} />;
}
