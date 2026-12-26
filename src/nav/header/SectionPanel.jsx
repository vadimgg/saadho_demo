import { useLayoutEffect, useRef } from 'react';
import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { ArrowList } from '#components/ArrowList.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import './section-panel.css';

/**
 * Inside the unfolded sheet: the section's pages (in their groups, each with its small
 * title) as one quiet list under the logo,
 * and its photo resting on the right, printed onto the paper (section-panel.css).
 * No title: the bright link right above already says where you are.
 * The photo opens in black and white and colour blooms from the face (BloomPhoto).
 *
 * Each item owns its panel (so Tab moves from a link into its pages); all panels sit
 * in the same place inside the sheet. Its height follows its contents, never below the
 * photo's minimum nor past the screen's foot (a longer list scrolls in place): while open,
 * it reports its height (onHeight) so the sheet fits it.
 *
 * section: a NavSection (navContent.js); open: this panel is the one on show.
 * current: the address of the page you're on (its row is marked, if it is among these).
 * loadPhoto: fetch its photo now (the header asks once you first reach for it).
 * onHeight(px): told its height while it's open, measured before the paint (useNavSheet).
 */
export function SectionPanel({ section, current, open, loadPhoto, onHeight, onNavigate }) {
  const { groups, items, footer, photo } = section;
  const box = useRef(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!open || !onHeight || !el) return;
    const measure = () => onHeight(el.offsetHeight);
    measure();
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, onHeight]);
  return (
    <div ref={box} className="nav__panel">
      {photo && <BloomPhoto photo={photo} shown={open} load={loadPhoto || open} className="nav__panel-media" fetchPriority="low" />}
      <div className="container nav__panel-inner">
        <ArrowList
          groups={groups}
          current={current}
          divided
          className="nav__panel-links"
          labelClassName="nav__panel-label"
          onNavigate={onNavigate}
        />
        {footer && (
          <MoreLink
            hint={footer.hint}
            label={footer.label}
            href={footer.href}
            onClick={onNavigate}
            className="nav__panel-more"
            style={{ '--i': items.length }}
          />
        )}
      </div>
    </div>
  );
}
