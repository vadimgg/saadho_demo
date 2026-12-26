import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavLayoutName } from '../../../components/nav/useNavLayout.js';

/**
 * How the section navigator lays itself out, and where its bar is on the screen.
 *
 * form: 'row'   every name in one row (Apple's local nav): the header's full layout, and
 *               the row fits the bar
 *       'sheet' the current name, and a sheet that unfolds with them all: the compact
 *               layout, or whenever the row doesn't fit
 * It follows the header's decision (data-nav-layout, useNavLayoutName) rather than a media
 * query of its own, and measures rather than counts: the row is laid out for a moment by
 * marking the bar (data-measuring, whose CSS shows the row from its start), and checked
 * before the browser paints, as useNavLayout checks the header's row.
 *
 * bottom: the bar's lower edge (the reading line, where its tone is judged too), in px from
 * the top of the screen. The bar is fixed, so it changes only with the layout and the window,
 * never while scrolling.
 *
 * barRef: the bar; rowRef: the row of names inside it; contentKey: changes when the names do.
 */
export function useSectionNavLayout(barRef, rowRef, contentKey) {
  const layout = useNavLayoutName();
  const [fits, setFits] = useState(true);
  const [bottom, setBottom] = useState(0);

  const measure = useCallback(() => {
    const bar = barRef.current;
    const row = rowRef.current;
    if (!bar) return;
    setBottom(bar.getBoundingClientRect().bottom);
    if (!row || document.documentElement.dataset.navLayout === 'compact') return;
    // Laid out from its start (the row is centred when it shows), so overflow is measurable
    bar.dataset.measuring = '';
    const ok = row.scrollWidth <= row.clientWidth;
    delete bar.dataset.measuring;
    setFits(ok);
  }, [barRef, rowRef]);

  useLayoutEffect(() => {
    measure();
  }, [layout, contentKey, measure]);

  // …and again when the window or the bar resizes, or the fonts arrive (they change the
  // names' widths). Settled at once, so it lands before the paint.
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const check = () => flushSync(measure);
    const ro = 'ResizeObserver' in window ? new ResizeObserver(check) : null;
    ro?.observe(bar);
    window.addEventListener('resize', check);
    document.fonts?.ready.then(check);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', check);
    };
  }, [barRef, measure]);

  return { form: layout === 'full' && fits ? 'row' : 'sheet', bottom };
}
