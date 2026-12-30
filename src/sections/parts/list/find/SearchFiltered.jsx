import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SearchRise } from './SearchRise.jsx';
import { FilterDropdown } from './FilterDropdown.jsx';
import { topicsChoice } from './filterChoices.js';
import './search-filtered.css';

/**
 * The page's own search pill, with the topics in it where "Every subject" stood, as a dropdown (FilterDropdown). There is
 * no "Every subject" and no menu of the five places; it goes with TagsOfTopic, which has the tags of the open topic on beads
 * under it. The language and the length are where they are: on the count's line, at its right end. The pill is SearchRise itself, so it
 * rises, goes up into the bar and comes down as it does; only what stood at its right end is another. Pressed or
 * written in, the dropdowns give way to the field, as "Every subject" did.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function SearchFiltered(props) {
  // Where "Every subject" stood. SearchRise draws it; what the filter has is laid there, as the pill moves it
  const anchor = useRef(null);
  const [slot, setSlot] = useState(null);
  useLayoutEffect(() => {
    setSlot(anchor.current.parentElement.querySelector('.search-rise__every'));
  }, []);

  return (
    <>
      <SearchRise {...props} />
      <span hidden ref={anchor} />
      {slot &&
        createPortal(
          <div className="search-filtered" role="group" aria-label={props.words.heads.filters}>
            <FilterDropdown {...topicsChoice(props)} />
          </div>,
          slot,
        )}
    </>
  );
}
SearchFiltered.over = SearchRise.over;
SearchFiltered.root = 'search-rise-root search-filtered-root';
SearchFiltered.goesUp = true;
// The subjects are in the pill, so the count's line has only "Language, length" at its right end (QuietWays)
SearchFiltered.saysEvery = true;
