import { cx } from '../../../lib/cx.js';
import { ArrowIcon } from '../../icons/BrushIcons.jsx';
import './menu.css';

// The way back to the sections, named as the bottom bar names the menu (TabBar.jsx)
const BACK_LABEL = 'Menu';

/**
 * One level of the phone menu below the sections (a section's pages, Sign in, or
 * your Sadhana Space): its name above its contents, all centred. The logo's wave opens
 * under the name, pointing down to what it holds; tap the name, or the "← Menu" line at the
 * top left, to fold the level away again, as you tapped it to open (menu.css).
 *
 * id:      menu-<key>; the button that opens it points here (aria-controls)
 * shown:   the level on show (the others are inert)
 * word:    the name in the menu's large type, as among the sections, carrying the
 *          travel props from useMenuSteps (a section's level, and Donate's). Without it,
 *          the name is the small label you tapped at the foot (Sign in, your space).
 * clay:    its name in the logo's clay: the section you're in, or Donate (the clay pill)
 * plain:   no photo, so the group sits in the middle of the page
 * media:   laid edge to edge along the bottom (the section's photo)
 * headRef: on the name, so focus can follow you in (MenuOverlay)
 * Lines arrive one after another (.menu__rise with --i): the name is 0, so the
 * contents count on from 1.
 */
export function MenuLevel({ id, title, shown, word, clay = false, plain = false, headRef, onBack, media, children }) {
  return (
    <div id={id} className={cx('menu__level', 'menu__pages', plain && 'menu__pages--plain', shown && 'is-shown')} inert={!shown}>
      <button type="button" className="menu__return menu__rise t-label" style={{ '--i': 0 }} onClick={onBack}>
        <ArrowIcon className="menu__return-arrow" />
        {BACK_LABEL}
      </button>
      <div className="menu__group">
        <div
          className={cx('menu__head', 'menu__rise', word && 'menu__head--word')}
          ref={word?.ref}
          data-flight={word?.['data-flight']}
          style={{ '--i': 0, ...word?.style }}
        >
          <button
            ref={headRef}
            className={cx('menu__back', word ? 'menu__word t-title' : 't-label', word && clay && 'menu__word--clay')}
            aria-expanded="true"
            onClick={onBack}
          >
            {title}
          </button>
        </div>
        {children}
      </div>
      {media}
    </div>
  );
}
