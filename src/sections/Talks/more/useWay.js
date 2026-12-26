import { isPlainClick } from '#lib/links.js';
import { useListGrown } from './useListGrown.js';

/**
 * What a design of the way through the list is given (README.md), from the page's list (useTalksPage)
 * and where it stands: `within`, a ref.
 */
export function useWay({ talks, total, first, times, began, showMore, showNewer, begin, addressAt }, within) {
  const grown = useListGrown(within, talks.length);
  // The first of the years is where the list begins of itself
  const timeOf = (time) => (time === times[0]?.key || time === times[0]?.months[0].key ? null : time);
  return {
    talks,
    first,
    total,
    times,
    began,
    older: showMore && (() => {
      grown.older();
      showMore();
    }),
    newer: showNewer && (() => {
      grown.newer();
      showNewer();
    }),
    link: (time) => ({
      href: addressAt(timeOf(time)),
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        grown.begin();
        begin(timeOf(time));
      },
    }),
    goTo: (time) => {
      grown.begin();
      begin(timeOf(time));
    },
  };
}
