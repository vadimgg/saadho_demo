import { cx } from '#lib/cx.js';
import './dk-spoken.css';

/**
 * A sentence that is spoken, not told: it stands there dim, to be read, and as it is reached a light goes out from its beginning, gold at first, until all of it is in its own ink. Once, and it stays.
 *
 * children: the sentence, a string
 * isStill:  no light: it is there, in the colour around it
 * isLit:    it has been reached (useArrival, useArrivals; several in turn: useSpoken)
 * wait:     how long its light waits for the one before it, in ms
 * gold:     it cools to the section's gold, not to its ink
 * large:    as large as a section's title, with a quote's room between its lines; without it, the role in `className`
 */
export function DkSpoken({ children, isStill = false, isLit, wait, gold = false, large = false, className }) {
  return (
    <p className={cx('dk-spoken', !isStill && 'dk-spoken--grows', gold && 'dk-spoken--gold', large && 'dk-spoken--large', isLit && 'is-lit', className)} style={wait ? { '--dk-spoken-wait': `${wait}ms` } : undefined}>
      {children}
    </p>
  );
}
