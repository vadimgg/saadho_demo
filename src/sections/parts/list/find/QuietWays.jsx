import { useId, useRef } from 'react';
import { PhoneWords } from '#components/talks/PhoneWords.jsx';
import { useListContext } from '#components/ListContext.js';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { useOpens } from '#lib/hooks.js';
import { EveryWord } from './EveryWord.jsx';
import { useFoldsAsOneGoes } from './useFoldsAsOneGoes.js';
import { useGrowsFromWord } from './useGrowsFromWord.js';
import { useUntilFolded } from './useUntilFolded.js';
import { Ways } from './Ways.jsx';
import './quiet-ways.css';

/**
 * The language and the length, behind their two names at the end of the count's line.
 * Pressed, they become the head of a small paper that grows out of it, down and to the left over the list, and folds back into
 * it: by the words again, Esc, a press beside it, or as one scrolls on. Once something is set, what is set stands there instead.
 * Before it, the reader's own list, once there is one.
 * words, saved, ways, choose: the head's own (README.md)
 */
export function QuietWays({ words, saved, ways, choose }) {
  const { whole, button, isOpen, turn, close } = useOpens();
  const paper = useRef(null);
  const id = useId();
  const isShown = useUntilFolded(whole, isOpen);
  const hidden = useGrowsFromWord(whole, button, paper);
  const again = useFoldsAsOneGoes(isOpen, close, hidden);
  const set = ways.filter((way) => way.value).map((way) => way.options.find(({ value }) => value === way.value));
  return (
    <div className="quiet-ways">
      <SavedWord saved={saved} />
      <div className="quiet-ways__whole" ref={whole} data-open={isOpen || undefined} data-shown={isShown || undefined}>
        {ways.length > 0 && (
          <EveryWord className="quiet-ways__word" isOpen={isOpen} isSet={set.length > 0} aria-controls={id} onClick={turn} ref={button}>
            <Turns is={set.map(({ label }) => label).join(', ')} atEnd>
              {set.length ? set.map(({ label, lang }, i) => <span key={label} lang={lang}>{i > 0 && ',\u00a0'}{label}</span>) : saidOf(ways, words)}
            </Turns>
          </EveryWord>
        )}
        <span className="quiet-ways__shade" />
        <div className="quiet-ways__paper" id={id} inert={!isOpen} ref={paper}>
          {ways.map((way, i) => (
            <div key={way.key} className="quiet-ways__row" style={{ '--nth': i }}>
              <Ways
                plain
                ways={[way]}
                choose={(change) => {
                  // The list may begin anew: that is no scrolling on
                  again();
                  choose(change);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The way to the reader's own list, once there is one and it isn't on show; a phone says it shorter.
    gives: something else has its room on a phone */
export function SavedWord({ saved, gives }) {
  const { words } = useListContext();
  if (!saved || saved.on) return null;
  return (
    <a className={cx('quiet-ways__saved t-body-s', gives && 'quiet-ways__saved--gives')} {...saved.link}>
      <PhoneWords short={words.talk.saved}>{saved.name}</PhoneWords> {saved.count}
    </a>
  );
}

/** What is set of the ways, "In Hindi, under 10 minutes"; while nothing is, what they are, `first` before them. */
export function saidOf(ways, words, first = []) {
  const set = ways.map((way) => way.said).filter(Boolean);
  const text = (set.length ? set : [...first, ...ways.map((way) => words.heads[way.key])]).join(', ');
  return text[0].toUpperCase() + text.slice(1);
}
