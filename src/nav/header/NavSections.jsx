import { useNavContent } from '#nav/navContent.js';
import { SectionPanel } from './SectionPanel.jsx';
import './nav-links.css';

/**
 * The section links (as many as the content has). Hovering (or focusing) one opens its
 * panel in the sheet; the link you're on fills with clay in step with the panel photo
 * gaining its colour. active: the current page's section key; activeHref: its own address
 * (its link is marked in its panel); menus: useNavMenus();
 * loadPhotos: the panels may fetch their photos (see Navbar); onPanelHeight: the open
 * panel reports its height (useNavSheet).
 */
export function NavSections({ active, activeHref, menus, loadPhotos, onPanelHeight }) {
  const { sections } = useNavContent();
  return (
    <nav className="nav__links" aria-label="Main">
      <ul>
        {sections.map((s) => {
          // A section without pages is simply its link (no panel to open)
          const hasPanel = s.items.length > 0;
          return (
            <li key={s.key} {...(hasPanel ? menus.itemProps(s.key) : { className: 'nav__item' })}>
              <a className="nav__link t-label" href={s.href} aria-current={active === s.key ? 'page' : undefined}>
                {s.label}
                {/* Clay copy that blooms in step with the panel photo's colour (nav-links.css) */}
                <span className="nav__link-bloom" aria-hidden="true">
                  {s.label}
                </span>
              </a>
              {hasPanel && (
                <SectionPanel
                  section={s}
                  current={activeHref}
                  open={menus.openKey === s.key}
                  loadPhoto={loadPhotos}
                  onHeight={onPanelHeight}
                  onNavigate={menus.close}
                />
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
