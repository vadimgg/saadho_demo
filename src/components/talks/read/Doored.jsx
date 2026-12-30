import { useCallback, useEffect, useRef, useState } from 'react';
import { isOpenAt } from '../phases.js';
import { useSentences } from './useSentences.js';
import './doored.css';

/**
 * Reading what is said on a sheet over the page: on the page is only its door. The sheet isn't drawn, nor its painting
 * asked for, before a hand comes near it.
 * Sheet:   the design of the sheet, given all that a design of `read` is (README.md) and { sentences: useSentences's,
 *          door }, which useReadingSheet takes; null while its code is on the way
 * fetch(): asks for that code
 * Door:    what stands on the page, as the design of what the talk is about draws it (../about/README.md)
 * opens:   it is found open, for the page's address says so;  onClosed(): it was open, and is closed
 * onEnter(): it is pressed to open, from the door or from outside it
 * onLeave(): instead of closing it, one leaves the page: it was opened over another
 * the rest is given on to the sheet
 */
export function Doored({ Sheet, fetch, Door, opens, onClosed, onLeave, opener, onEnter, ...given }) {
  const { words, text, film, asked } = given;
  const sentences = useSentences(given);
  const { pieces, now } = sentences;
  const button = useRef(null);
  // What outside the door was pressed to go in, for a design whose door shows nothing
  const outside = useRef(null);
  const [isNear, setNear] = useState(false);
  const [pressed, press] = useState(null);
  const [sheetIs, tell] = useState('shut');
  const isOpen = isOpenAt(sheetIs);
  const near = useCallback(() => {
    fetch?.();
    setNear(true);
  }, [fetch]);
  // Another way in, from outside the door: the theater's sign on the film (TalkPage)
  const enter = (byKeys) => {
    onEnter?.();
    outside.current = document.activeElement;
    near();
    press({ byKeys });
  };
  useEffect(() => {
    if (!opener) return undefined;
    opener.current = { near, open: enter };
    return () => (opener.current = null);
  });
  // Who comes from a search for a word finds it open
  useEffect(() => {
    if (asked) near();
  }, [asked, near]);
  useEffect(() => {
    if (!opens) return;
    near();
    press({ byKeys: false });
  }, [opens, near]);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !isOpen) onClosed?.();
    wasOpen.current = isOpen;
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps -- only as it closes
  return (
    <section className="doored" aria-label={words.title}>
      <Door
        ref={button}
        words={words}
        film={film}
        sentences={sentences}
        said={pieces ? { name: `${text.language} ${now}`, text: pieces[now].text } : { name: `${text.language} 0`, text: text.begins }}
        lang={text.language}
        isGone={isOpen}
        onNear={near}
        onPress={enter}
      />
      <h2 className="doored__name t-heading">{words.title}</h2>
      {!text.lines && <div className="doored__built">{text.built}</div>}
      {isNear && pieces && Sheet && <Sheet {...given} sentences={sentences} door={{ button: { get current() { return button.current ?? outside.current; } }, pressed, tell, onLeave }} />}
    </section>
  );
}

/** A design of `read` made of a sheet whose code is there already, as those being tried are. */
export function doored(Sheet) {
  const Read = (given) => <Doored Sheet={Sheet} {...given} />;
  Read.displayName = `doored(${Sheet.name})`;
  Read.hasDoor = true;
  return Read;
}
