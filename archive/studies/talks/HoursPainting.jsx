import { useEffect, useState } from 'react';
import { cx } from '#lib/cx.js';
import { useDay } from './useDay.js';
import './hours-painting.css';

/**
 * One painting in several hours of its day, lying exactly on one another. The first is always there;
 * the hour that is on comes over it, by light alone.
 * hours: paintings, in the day's order;  lit: which of them is on
 */
export function HoursPainting({ hours, lit }) {
  const hour = useDay(lit);
  // The other hours are fetched once the page itself is there
  const [later, setLater] = useState(false);
  useEffect(() => {
    const ready = () => setLater(true);
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready);
    return () => window.removeEventListener('load', ready);
  }, []);
  return (
    <div className="hours-painting" data-glide aria-hidden="true">
      <div className="hours-painting__whole">
        {hours.map(({ src }, i) =>
          (i === 0 || i === hour || later) && (
            <img key={src} src={src} className={cx('hours-painting__hour', i === hour && 'is-lit')} alt="" width="2000" height="583" decoding="async" fetchPriority={i === hour ? undefined : 'low'} />
          ))}
      </div>
    </div>
  );
}
