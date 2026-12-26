import { cx } from '#lib/cx.js';
import { Avatar } from '#components/Avatar.jsx';
import { Button } from '#components/Button.jsx';
import { useNavContent } from '#nav/navContent.js';
import './menu.css';

/**
 * The menu's first level: the sections in the light serif (.t-title), with air between them,
 * resting in the middle of the page (the current one in clay); Donate and the account at the
 * foot, the same pair as at the header's right end (the tint pill, and your circle, which answers as it does there).
 * Tapping Donate fills the pill with clay, which spills out over the menu as a ripple,
 * followed by a ripple of the paper (menu.css), and then opens Donate's level, or, without
 * pages of its own, its page.
 *
 * A section (or Donate) with pages opens its own level, as it opens a panel on laptops;
 * one without pages is simply a link. All of it comes from the navigation content.
 *
 * view: the level on show (null here); go(key): opens a level; onNavigate: closes the
 * menu as a link is followed; word(key, 'root'): a section name's travel props
 * (useMenuSteps); openerRef('open:' + key): a ref for what opens each level, so focus
 * can come back to it; exitLink(href): props for a link that leaves with the pulse
 * (usePulseExit). live: see MenuOverlay.
 */
export function MenuRoot({ view, active, live, user, go, word, openerRef, exitLink, onNavigate }) {
  const nav = useNavContent();
  const liveKey = live ? nav.live.section : null;
  const { donate, account, signIn } = nav;

  return (
    <div className={cx('menu__level', 'menu__root', view === null && 'is-shown')} inert={view !== null}>
      <ul className="menu__sections">
        {nav.sections.map((s, i) => {
          const className = cx('menu__section', 'menu__word', 't-title', active === s.key && 'is-current');
          const label = (
            <>
              {s.label}
              {liveKey === s.key && <span className="menu__live t-label">{nav.live.label}</span>}
            </>
          );
          // A section with pages carries its name to the head of its level
          const w = s.items.length > 0 ? word(s.key, 'root') : null;
          return (
            <li key={s.key} className="menu__rise" ref={w?.ref} data-flight={w?.['data-flight']} style={{ '--i': i, ...w?.style }}>
              {s.items.length > 0 ? (
                <button ref={openerRef(`open:${s.key}`)} className={className} aria-controls={`menu-${s.key}`} aria-expanded={view === s.key} onClick={() => go(s.key)}>
                  {label}
                </button>
              ) : (
                <a className={className} href={s.href} onClick={onNavigate}>
                  {label}
                </a>
              )}
            </li>
          );
        })}
      </ul>

      <div className="menu__foot menu__rise" style={{ '--i': nav.sections.length + 1 }}>
        {donate.items.length > 0 ? (
          <Button
            ref={openerRef(`open:${donate.key}`)}
            variant="tint"
            size="sm"
            pour
            poured={view === donate.key}
            className="menu__donate"
            aria-controls={`menu-${donate.key}`}
            aria-expanded={view === donate.key}
            onClick={() => go(donate.key)}
          >
            {donate.label}
          </Button>
        ) : (
          <Button variant="tint" size="sm" className="menu__donate" {...exitLink(donate.href)}>
            {donate.label}
          </Button>
        )}
        {user ? (
          <button
            ref={openerRef('open:account')}
            className="menu__account t-label avatar-host"
            aria-controls="menu-account"
            aria-expanded={view === 'account'}
            onClick={() => go('account')}
          >
            {/* The header's figure in its fine circle; who you are waits inside */}
            <Avatar pressable open={view === 'account'} aria-hidden="true" />
            {account.label}
          </button>
        ) : (
          <button
            ref={openerRef('open:signin')}
            className="menu__account menu__account--label t-label"
            aria-controls="menu-signin"
            aria-expanded={view === 'signin'}
            onClick={() => go('signin')}
          >
            {signIn.label}
          </button>
        )}
      </div>
    </div>
  );
}
