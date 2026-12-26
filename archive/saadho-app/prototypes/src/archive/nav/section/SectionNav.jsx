import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MoreLink } from '../../../components/MoreLink.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { cx } from '../../../lib/cx.js';
import { useSurfaceUnder } from '../../../lib/hooks.js';
import { afterTransitions } from '../../../lib/motion.js';
import { useSectionJumpRequests } from './sectionJumpRequests.js';
import { useCurrentSection } from './useCurrentSection.js';
import { useSectionNavLayout } from './useSectionNavLayout.js';
import { useSectionSheet } from './useSectionSheet.js';
import { useSectionJump } from './useSectionJump.js';
import { useSectionNavDock } from './sectionNavDock.js';
import './section-nav.css';

// Where reading happens: this share of the screen below the bar (see `reading` below)
const READ_SHARE = 1 / 3;

/**
 * A long page's section navigator: the header's second line. A slim pane of the header's
 * glass hangs from its lower edge once the hero has gone, naming the section being read,
 * and goes again as you scroll back into the hero (or on past the last section, into the
 * page's close). Header and bar are then one pane of glass with one tone: the bar's pane
 * reaches up under the header, whose own glass steps back, and both turn smoky over dark
 * sections and the clay band by what lies at the bar's lower edge, what is about to be read
 * (sectionNavDock.js).
 *
 * Laptop (the header's full layout, when the names fit): every name in one centred row on a
 * slimmer bar, in the small sans (body-s) and a quieter ink, so it reads as a local index
 * beneath the site's navigation; the current one in clay, as Apple's local nav keeps a
 * product's parts in reach.
 * Otherwise (phones, or too many names): the current name, centred, between the two halves
 * of the brush divider (mark 'rules', the page's own divider gesture) or alone ('none');
 * the whole bar is the button, and tapping it unfolds a sheet of paper with every name,
 * centred as in the phone menu, the current one in clay. The bar's name and the sheet's rows
 * speak in one voice and size (statement-s), so a name looks the same in both. A name changes by light,
 * the old one fading as the new one comes; nothing slides along the bar.
 *
 * Choosing a name scrolls the page to that section (never the address: the app routes on
 * the hash) and moves focus to its heading; so does a link to a section elsewhere on the page
 * (lib/sectionJump.js), which the navigator takes as if its name had been chosen. The sheet folds on Esc, a tap outside and on
 * scroll; it sits under the header's sheets and the phone menu, which simply cover it.
 *
 * items: the sections, [{ id, label }] in page order (the content's, from the page).
 * label: what the navigator is, for screen readers ("On this page").
 * showAll: what the bar does, for screen readers ("Show all sections").
 * mark:  'rules' (the divider's halves either side of the name) | 'none'.
 * join:  { label, href } for an optional call at the bar's end (laptops) or the sheet's
 *        foot (phones, so the bar never crowds); left out, none.
 * Behaviour lives in hooks: useCurrentSection (which section), useSectionNavLayout (row or
 * sheet, and where the bar is), useSectionSheet (opening and folding), useSectionJump.
 */
export function SectionNav({ items, label, showAll, mark = 'rules', join }) {
  const root = useRef(null);
  const bar = useRef(null);
  const row = useRef(null);
  const toggleRef = useRef(null);
  const rows = useRef([]);
  rows.current.length = items.length;
  const sheetId = useId();

  const ids = useMemo(() => items.map((it) => it.id), [items]);
  const contentKey = useMemo(() => items.map((it) => `${it.id}\t${it.label}`).join('\n'), [items]);
  const { form, bottom } = useSectionNavLayout(bar, row, contentKey);
  // The bar's lower edge (just inside it) decides what lies under the glass: its tone, and
  // whether the bar is out at all (past the hero, before the closing call)
  const line = Math.max(0, Math.round(bottom) - 1);
  const current = useCurrentSection(ids, line);
  const tone = useSurfaceUnder(line, 'top');
  // The name follows where the eye is: a section is the one being read once it reaches a
  // third of the way down the screen below the bar, not only when its top slides under it
  // (a section's head and first lines would otherwise be read under the previous name)
  const reading = useCurrentSection(ids, line, READ_SHARE);
  const { hold, jump } = useSectionJump({ rootRef: root, barRef: bar, current });

  const under = current >= 0 && reading > current ? reading : current;
  const at = hold >= 0 ? hold : under;
  const shown = at >= 0;
  // The last name stays while the bar fades away
  const lastAt = useRef(0);
  if (at >= 0) lastAt.current = at;
  const named = at >= 0 ? at : lastAt.current;

  // Docked: the pane carries the header's glass. It docks as the bar unfolds, and hands the
  // glass back only once the bar has folded up into the header again
  const [docked, setDocked] = useState(false);
  if (shown && !docked) setDocked(true);
  useEffect(() => {
    if (shown || !docked) return;
    let live = true;
    // (the words fading and the fold: under reduced motion only the words fade)
    afterTransitions(bar.current, (t) => t.transitionProperty === 'clip-path' || t.transitionProperty === 'opacity').then(
      () => live && setDocked(false),
    );
    return () => {
      live = false;
    };
  }, [shown, docked]);

  const sheet = useSectionSheet({ rootRef: root, toggleRef, rowsRef: rows, current: named });
  // Nothing to unfold once the bar has gone, or the names all fit in its row
  if (sheet.open && (!shown || form === 'row')) sheet.setOpen(false);

  // Folding: the sheet folds, then its paper clears back to glass (as the header's own sheet
  // does, .nav--folding); the header keeps a sheet's pace until the paper has cleared
  const paper = useRef(null);
  const [folding, setFolding] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
  if (sheet.open !== wasOpen) {
    setWasOpen(sheet.open);
    setFolding(!sheet.open);
  }
  useEffect(() => {
    if (!folding) return;
    let live = true;
    afterTransitions(paper.current, (t) => t.transitionProperty === 'opacity').then(() => live && setFolding(false));
    return () => {
      live = false;
    };
  }, [folding]);
  // While the sheet is open, header and bar are its paper, whatever lies beneath
  useSectionNavDock(docked, sheet.open ? 'light' : tone, sheet.open ? 'open' : folding ? 'folding' : null);

  const go = (i, id) => {
    sheet.setOpen(false);
    jump(i, id);
  };
  // A link elsewhere on the page to one of its sections (RichText) goes the navigator's way
  useSectionJumpRequests((id) => {
    const i = ids.indexOf(id);
    if (i < 0) return false;
    go(i, id);
    return true;
  });

  return (
    <nav
      ref={root}
      className={cx('secnav', shown && 'is-shown', docked && 'is-docked', sheet.open && 'is-open', folding && 'is-folding')}
      data-tone={tone}
      aria-label={label}
      inert={!shown}
      onBlur={sheet.onBlur}
    >
      <div ref={bar} className="secnav__bar" data-form={form}>
        <span ref={paper} className="secnav__paper" aria-hidden="true" />
        <div className={cx('container', 'secnav__inner', join && 'secnav__inner--join')}>
          <button
            ref={toggleRef}
            type="button"
            className="secnav__toggle"
            aria-expanded={sheet.open}
            aria-controls={sheetId}
            onClick={sheet.toggle}
            onKeyDown={sheet.onToggleKeyDown}
          >
            <span className="visually-hidden">{label}: </span>
            {/* Every name lies in the same place; only the current one is lit */}
            <span className="secnav__names t-statement-s">
              {items.map((it, i) => (
                <span key={it.id} className={cx('secnav__name', i === named && 'is-current')} aria-hidden={i !== named}>
                  {mark === 'rules' && <Ornament name="rule-left" className="secnav__rule" />}
                  <span className="secnav__name-text">{it.label}</span>
                  {mark === 'rules' && <Ornament name="rule-right" className="secnav__rule" />}
                </span>
              ))}
            </span>
            <span className="visually-hidden">, {showAll}</span>
          </button>
          <ul ref={row} className="secnav__row">
            {items.map((it, i) => (
              <li key={it.id}>
                <button
                  type="button"
                  className="secnav__link t-body-s"
                  aria-current={i === named ? 'location' : undefined}
                  onClick={() => go(i, it.id)}
                >
                  <span className="secnav__link-text">{it.label}</span>
                </button>
              </li>
            ))}
          </ul>
          {join && <MoreLink className="secnav__join" label={join.label} href={join.href} />}
        </div>
      </div>

      <div id={sheetId} className="secnav__sheet" inert={!sheet.open} onKeyDown={sheet.onRowsKeyDown}>
        <div className="container">
          <ul className="secnav__list">
            {items.map((it, i) => (
              <li key={it.id} style={{ '--i': i }}>
                <button
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  type="button"
                  className="secnav__item t-statement-s"
                  aria-current={i === named ? 'location' : undefined}
                  onClick={() => go(i, it.id)}
                >
                  <span>{it.label}</span>
                </button>
              </li>
            ))}
          </ul>
          {join && (
            <MoreLink
              className="secnav__sheet-join"
              label={join.label}
              href={join.href}
              style={{ '--i': items.length }}
            />
          )}
        </div>
      </div>
    </nav>
  );
}
