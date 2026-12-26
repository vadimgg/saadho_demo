import { useId } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './search-field.css';

/**
 * The field that searches the talks. What it finds is the page's to show.
 * words, search, subject, choose: the head's own (README.md)
 * open:     it is being searched with: the subject on show stands in it, and can be taken off
 * line:     no box, only the brush's line under it
 * placeholder: in place of the usual one
 * onOpen:   it was pressed, before anything is typed
 * onClose:  its × was pressed, or Escape
 * ref:      the input
 */
export function SearchField({ words, search, subject, choose, open, line, placeholder, onOpen, onClose, className, ref }) {
  const id = useId();
  const say = words.search;
  return (
    <form
      role="search"
      className={cx('search-field', line && 'search-field--line', className)}
      onSubmit={(e) => {
        e.preventDefault();
        ref.current.blur();
      }}
    >
      <label htmlFor={id}>
        <PenIcon name="search" />
        <span className="visually-hidden">{say.label}</span>
      </label>
      {open && subject && (
        <button
          type="button"
          className="search-field__within t-body-s"
          onClick={() => {
            choose({ topic: null, tag: null, q: search.q });
            ref.current.focus();
          }}
        >
          {subject.name}
          <PenIcon name="close" />
          <span className="visually-hidden">: {say.leave}</span>
        </button>
      )}
      <input
        id={id}
        ref={ref}
        className="search-field__words t-body"
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        // Hindi in English letters is no mistake
        spellCheck={false}
        placeholder={open && subject ? say.within : (placeholder ?? say.placeholder)}
        value={search.q ?? ''}
        onChange={(e) => search.type(e.target.value)}
        onClick={onOpen}
        // It may be typed in soon: what the search needs is fetched
        onFocus={search.wake}
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return;
          // Else the browser empties it, which is a change of its own
          e.preventDefault();
          onClose();
        }}
      />
      {open && (
        <button type="button" className="search-field__stop" aria-label={say.stop} onClick={onClose}>
          <PenIcon name="close" />
        </button>
      )}
    </form>
  );
}
