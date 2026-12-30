import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { topicsChoice } from './filterChoices.js';
import { SearchRise } from './SearchRise.jsx';
import './filter-dropdown.css';
import './search-filtered.css';
import './search-one-box.css';

/**
 * One box for both: pressed, the subjects open under the page's own search pill, with the cursor in the field; once
 * something is written they give way to what is found. A chosen subject stands in the field with its ×, before the words, at rest
 * and in use alike. It is SearchRise,
 * with its own words in the field, and without "Every subject" and the words in the mist. The sheet of subjects is drawn
 * as SearchFiltered's dropdown is, with its classes, so it looks the same.
 * What it is given: README.md, "Its parts".
 */
export function SearchOneBox(props) {
  const { words, search, topics, field, held, finding } = props;
  // Where the pill is, and where "Every subject" stood in it
  const anchor = useRef(null);
  const [slots, setSlots] = useState(null);
  useLayoutEffect(() => {
    const around = anchor.current.parentElement;
    setSlots({ pill: around, end: around.querySelector('.search-rise__every'), box: around.querySelector('.search-rise') });
  }, []);

  const topic = topics.find((one) => one.open) ?? null;
  const choice = topicsChoice(props);
  const isOpen = (held || finding) && !search.q?.trim();
  const groups = choice.options.reduce((all, option) => all.set(option.group, [...(all.get(option.group) ?? []), option]), new Map());
  // The one lit: under the pointer or the keyboard, else the chosen one
  const [active, setActive] = useState(null);
  const lit = active ?? choice.value;
  const pick = (key) => {
    field.current.blur();
    setActive(null);
    choice.onChange(key === choice.value ? '' : key);
  };
  const said = { ...words, search: { ...words.search, placeholder: words.search.orChoose, placeholderShort: words.search.orChoose } };

  const drawn = (option) => (
    <button
      key={option.value}
      type="button"
      className={cx('filter-dropdown__option t-body-s', option.value === choice.value && 'is-on', !option.value && 'is-all')}
      aria-pressed={option.value === choice.value}
      data-active={option.value === lit ? '' : undefined}
      onPointerMove={() => setActive(option.value)}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive(option.value)}
      onClick={() => pick(option.value)}
    >
      <span className="filter-dropdown__label">{option.label}</span>
    </button>
  );

  return (
    <>
      <SearchRise {...props} words={said} one={topic} stands={Boolean(topic)} />
      <span hidden ref={anchor} />
      {slots &&
        createPortal(
          <button type="button" className="search-one__more" aria-label={words.heads.topics} onClick={() => field.current.click()}>
            <PenIcon name="down" />
          </button>,
          slots.end,
        )}
      {slots &&
        createPortal(
          // A sheet, so that a press on it is not one elsewhere (useSearchInUse). On a phone the keyboard goes as it is scrolled
          <div className="search-filtered search-one">
            <div className="filter-dropdown">
              <div className="filter-dropdown__sheet" role="dialog" aria-label={choice.label} data-open={isOpen ? '' : undefined} inert={!isOpen} onTouchMove={() => field.current.blur()}>
                {drawn({ value: '', label: choice.label })}
                {[...groups].map(([name, options]) => (
                  <div key={name} className="filter-dropdown__group" role="group" aria-label={name}>
                    <div className="filter-dropdown__heading t-label" aria-hidden="true">
                      {name}
                    </div>
                    <div className="filter-dropdown__in">{options.map(drawn)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          slots.box,
        )}
    </>
  );
}
Object.assign(SearchOneBox, { over: SearchRise.over, root: `${SearchRise.root} search-filtered-root search-one-root`, goesUp: true, saysEvery: true });
