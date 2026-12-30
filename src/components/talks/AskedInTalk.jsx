import { useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { arrives } from '#components/arrive/arrives.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Turns } from '#components/Turns.jsx';
import { cx } from '#lib/cx.js';
import { ms, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import { unfold } from '#lib/unfold.js';
import { TalkQuestion } from './TalkWords.jsx';
import { useIsCut } from './useIsCut.js';
import './asked-in-talk.css';

/**
 * What is asked in a talk: the first question, a long one cut at a few lines, and a press brings the rest of it and the
 * others. All of them are in the page from the start.
 * words: `talk` of content/site/talks.yaml;  whole: all of them from the first, and nothing to press
 */
export function AskedInTalk({ questions, words, whole = false }) {
  const id = useId();
  const root = useRef(null);
  const list = useRef(null);
  const button = useRef(null);
  const [isOpen, setOpen] = useState(whole);
  const { says, isCut } = useIsCut(questions[0], { guess: false, held: isOpen });
  const more = questions.length - 1;
  useLayoutEffect(() => arrives(root.current), []);
  const change = () => {
    const was = button.current.offsetWidth;
    flushSync(() => setOpen(!isOpen));
    // Its arrow stands after the words, and these are longer now, or shorter
    const by = (was - button.current.offsetWidth) * token('--motion');
    button.current.lastElementChild.animate({ translate: [`${by}px`, '0'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
  };
  const turn = () => unfold(list.current, change, { top: () => parseFloat(getComputedStyle(root.current).scrollMarginTop) + list.current.offsetTop - root.current.offsetTop });
  return (
    <section className={cx('asked-in-talk', isOpen && 'is-open')} aria-labelledby={`${id}-name`} ref={root}>
      <h2 className="asked-in-talk__name t-label" id={`${id}-name`} data-yields>{words.asked}</h2>
      <ul className="asked-in-talk__list" id={`${id}-list`} ref={list}>
        {questions.map((question, i) => (
          <li key={question} className={cx(i > 0 && 'asked-in-talk__other')} data-yields>
            <TalkQuestion question={question} named ref={i === 0 ? says : undefined} />
          </li>
        ))}
      </ul>
      {!whole && (more > 0 || isCut) && (
        <button type="button" className="asked-in-talk__turn t-meta" ref={button} aria-expanded={isOpen} aria-controls={`${id}-list`} onClick={turn} data-yields>
          <span className="t-strong">
            <Turns is={isOpen ? 'less' : 'more'}>{isOpen ? words.askedLess : more === 0 ? words.askedWhole : more === 1 ? words.askedOne : say(words.askedMore, { n: more })}</Turns>
          </span>
          <PenIcon name="down" />
        </button>
      )}
    </section>
  );
}
