import { useId } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import './search-field.css';

/**
 * The field that searches the talks. What it finds is the page's to show.
 * words, search, subject, choose: the head's own (README.md)
 * open:     it is being searched with: the subject on show stands in it, and can be taken off
 * stands:   the subject stands in it at rest too, in the same place, and the placeholder is the one given
 * line:     no box, only the brush's line under it
 * bare:     only what is written: the line and the signs at its ends are the head's own. It leaves room for the
 *           magnifier, and the subject on show stands after the words, which so never move
 * large:    what is written has a title's letters, and begins at the edge
 * placeholder: in place of the usual one
 * stops:    it has its × while it is open; without, the × is the head's own
 * onOpen:   it was pressed, before anything is typed
 * onClose:  its × was pressed, or Escape
 * ref:      the input
 */
export function SearchField({ words, search, subject, choose, open, stands, line, bare, large, placeholder, stops = true, onOpen, onClose, className, ref }) {
  const id = useId();
  const say = words.search;
  const within = (open || stands) && subject && (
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
  );
  return (
    <form
      role="search"
      className={cx('search-field', line && 'search-field--line', bare && 'search-field--bare', large && 'search-field--large', className)}
      onSubmit={(e) => {
        e.preventDefault();
        ref.current.blur();
      }}
    >
      <label htmlFor={id}>
        {!bare && <PenIcon name="search" />}
        <span className="visually-hidden">{say.label}</span>
      </label>
      {!bare && within}
      <input
        id={id}
        ref={ref}
        className={cx('search-field__words', large ? 't-title' : 't-body')}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        // Hindi in English letters is no mistake
        spellCheck={false}
        placeholder={open && subject && !stands ? say.within : (placeholder ?? say.placeholder)}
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
      {bare && within}
      {open && !bare && stops && (
        <button type="button" className="search-field__stop" aria-label={say.stop} onClick={onClose}>
          <PenIcon name="close" />
        </button>
      )}
    </form>
  );
}
