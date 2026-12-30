import { useLayoutEffect, useRef } from 'react';
import { SearchFiltered } from '#sections/parts/list/find/SearchFiltered.jsx';
import './search-swapped.css';

/**
 * The page's own search pill with its two ends changed over: the subjects at the left, the field and its magnifier after
 * them to the right. It is SearchFiltered; only how wide the subjects' word is gets told to the style, so that the field
 * begins after it.
 */
export function SearchSwapped(props) {
  const anchor = useRef(null);
  useLayoutEffect(() => {
    const head = anchor.current.parentElement;
    const every = head.querySelector('.search-rise__every');
    const watch = new ResizeObserver(() => {
      if (every.offsetWidth) every.closest('.search-rise').style.setProperty('--subjects-w', `${every.offsetWidth}px`);
    });
    watch.observe(every);
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <SearchFiltered {...props} />
      <span hidden ref={anchor} />
    </>
  );
}
Object.assign(SearchSwapped, SearchFiltered, { root: `${SearchFiltered.root} search-swapped-root` });
