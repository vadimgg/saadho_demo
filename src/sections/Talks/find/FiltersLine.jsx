import { cx } from '#lib/cx.js';
import { EveryWord } from './EveryWord.jsx';
import { QuietWays } from './QuietWays.jsx';
import './filters-line.css';

/**
 * The words that open the filters, at the end of the count's line: "Every subject", and "Language, length",
 * whose few choices lie over the list.
 * What it is given: README.md, "Its parts".
 */
export function FiltersLine({ words, saved, ways, choose, openAll, everySaid }) {
  return (
    <>
      <span className={cx('filters-line__every', everySaid && 'filters-line__every--said')}>
        <EveryWord words={words} onClick={openAll} />
      </span>
      <QuietWays {...{ words, saved, ways, choose }} />
    </>
  );
}
