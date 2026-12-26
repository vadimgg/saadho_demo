import { useEffect, useLayoutEffect } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { NO_THEME, pageGroups, sectionGroups } from './choiceGroups.js';
import { offersStudies, showMenus, useMenusShown } from './menusShown.js';
import { findPlace, markPlace, otherAddress } from './place.js';
import { choose, chosen, takeBack, useChoices, useSections } from './study.js';
import { StudyMenu } from './StudyMenu.jsx';
import { TRAYS } from './trays/trays.js';
import './study-bar.css';
import './theme-studies.css';

/**
 * A study page's own controls, bottom left: the Studies button, which shows and hides every
 * menu, and beside it the menu of what is chosen for the whole page. Puts the theme and the bar's
 * card the address asks for on <html>, as a page's layout does.
 * page: { theme, marks, tray }: the page's own look
 */
export default function Study({ page }) {
  const choices = useChoices();
  const sections = useSections();
  const shown = useMenusShown();
  const looks = pageGroups(choices, page);
  const theme = looks.theme.current;
  const tray = chosen(choices, 'tray', TRAYS, page.tray);

  useLayoutEffect(() => {
    // A page may wear no theme: the site's own colours
    if (theme === NO_THEME) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.tray = tray;
  }, [theme, tray]);

  useEffect(() => {
    findPlace();
    // For when it is loaded again
    const leaving = () => markPlace(window.location.href);
    window.addEventListener('pagehide', leaving);
    return () => window.removeEventListener('pagehide', leaving);
  }, []);

  if (!offersStudies()) return null;
  const all = [...new Set([...Object.values(looks), ...sections.flatMap((s) => sectionGroups(choices, s, looks, sections))])];
  const changed = all.some((g) => g.current !== g.own);
  const finished = otherAddress(all.flatMap((g) => g.keys));
  return (
    <div className="study-bar">
      <button type="button" className="study-bar__switch t-label" aria-pressed={shown} onClick={() => showMenus(!shown)}>
        Studies
      </button>
      {shown && (
        <StudyMenu name="page" groups={[looks.theme, looks.marks, looks.tray]} onChoose={choose}>
          {changed && (
            <button
              type="button"
              className="study-bar__way t-meta"
              onClick={(e) => {
                // It goes, with nothing left to take back, so focus moves on to the link after it
                e.currentTarget.nextElementSibling.focus();
                takeBack(all);
              }}
            >
              Back to the page’s own looks
            </button>
          )}
          <a className="study-bar__way t-meta" href={finished} onClick={() => markPlace(finished)}>
            The finished page <ArrowIcon className="icon-arrow--sm" />
          </a>
        </StudyMenu>
      )}
    </div>
  );
}
