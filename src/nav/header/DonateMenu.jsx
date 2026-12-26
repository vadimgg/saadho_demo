import { Button } from '#components/Button.jsx';
import { SectionPanel } from './SectionPanel.jsx';
import './pair-pill.css';
import './donate.css';

/**
 * Donate: the tint pill. With pages, it opens its own panel like the section links: clay
 * pours into the pill from the top, behind the logo's wave, in step with the sheet
 * (Button's pour, paced in donate.css); opened from closed, its sheet spreads from the
 * pill as a ripple (navbar.css).
 * donate: a NavSection (navContent.js); menus: useNavMenus();
 * pillRef: on the pill, so the header can centre the ripple on it.
 * loadPhoto: its panel may fetch its photo (see Navbar); onPanelHeight: see NavSections.
 */
export function DonateMenu({ donate, menus, pillRef, loadPhoto, onPanelHeight }) {
  const hasPanel = donate.items.length > 0;
  const open = menus.openKey === donate.key;
  return (
    <div {...(hasPanel ? menus.itemProps(donate.key, { className: 'nav__item--donate' }) : { className: 'nav__item nav__item--donate' })}>
      <Button variant="tint" size="sm" href={donate.href} pour poured={open} className="nav__pair-pill nav__donate" ref={pillRef}>
        {donate.label}
      </Button>
      {hasPanel && <SectionPanel section={donate} open={open} loadPhoto={loadPhoto} onHeight={onPanelHeight} onNavigate={menus.close} />}
    </div>
  );
}
