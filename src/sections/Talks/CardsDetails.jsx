import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { afterTransitions } from '#lib/motion.js';
import { inHindiLetters, langOf, metaOf, say } from '#lib/talks/tell.js';
import { fitDetails } from './fitDetails.js';
import './cards-details.css';

/**
 * The list of talks, each a card of two faces: its film, played where it stands, and its details.
 * "Details" draws the film back into the corner where the word was, and what the talk is about lies
 * where it had been; the small film is the way back. A film that plays is held while the details are
 * read, and goes on from the same second. The way to the talk's page stands across from "Details", and
 * in the same place once the card is turned.
 * talks, lead, cell: as every list of cards takes them (TalksPage)
 */
export function CardsDetails({ talks, lead, cell }) {
  return (
    <TalkList className="cards-details" lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardDetails key={talk.id} talk={talk} large={lead && !i} soon={!i} />
      ))}
    </TalkList>
  );
}
CardsDetails.needsTexts = true;
CardsDetails.phoneStep = 8;

function CardDetails({ talk, large, soon }) {
  const { words } = useTalksContext();
  const about = useId();
  const card = useRef(null);
  const turn = useRef(null);
  const held = useRef(false);
  const [open, setOpen] = useState(false);
  // A question there was no room for
  const [unread, setUnread] = useState(false);
  // Reduced motion: the film is out of sight while it changes place
  const [turning, setTurning] = useState(false);
  const { film, ...place } = useTalkFilm(talk);
  const { questions = [] } = talk;

  function show(details) {
    if (details) setUnread(fitDetails(card.current));
    // Whatever had the keyboard's focus is about to be out of reach
    if (card.current.contains(document.activeElement)) turn.current.focus({ preventScroll: true });
    if (details) {
      held.current = film.isPlaying();
      film.pause();
    } else if (held.current) {
      film.play();
    }
    setOpen(details);
    setTurning(true);
  }

  useEffect(() => {
    if (!turning) return;
    let here = true;
    const film_ = card.current.querySelector('.card-details__film');
    afterTransitions(film_, (t) => t.transitionProperty === 'opacity' && t.effect.target === film_).then(() => here && setTurning(false));
    return () => {
      here = false;
    };
  }, [turning, open]);

  // While the details show, they keep to the room there is: as the window changes, as the words come
  useLayoutEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(() => setUnread(fitDetails(card.current)));
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open, talk]);

  const title = (
    <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
      {talk.title}
    </a>
  );
  const heading = cx('card-details__title', large ? 't-heading' : 't-statement-s');
  const meta = metaOf(talk, words.list);
  // The language, where the small line hasn't said it
  const language = talk.language === 'hi' && !inHindiLetters(talk.title) ? '' : ` · ${words.card[talk.language]}`;
  const onward = !unread ? words.card.open : questions.length > 1 ? say(words.card.readQuestions, { n: questions.length }) : words.card.readQuestion;

  return (
    <article
      className={cx('card-details', 'arrive', large && 'card-details--large', open && 'is-open')}
      data-turning={turning || undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.stopPropagation();
        show(false);
      }}
    >
      <div className="card-details__in" ref={card}>
        <span className="card-details__sheet" />
        <div className="card-details__film" inert={open}>
          <Film film={film} {...place} soon={soon} />
        </div>
        <h2 className={cx(heading, 'card-details__name')} inert={open}>
          {title}
        </h2>
        <div className="card-details__about" id={about} role="group" aria-label={words.card.aboutTalk} inert={!open}>
          <h2 className={heading}>{title}</h2>
          <TalkSubjects talk={talk} />
          <div className="card-details__words">
            {talk.summary && (
              <p className="card-details__summary cut t-body-s" lang={langOf(talk.summary)}>
                {talk.summary}
              </p>
            )}
            {questions.length > 0 && (
              <div className="card-details__asked">
                {questions.map((question) => (
                  <TalkQuestion key={question} question={question} />
                ))}
              </div>
            )}
          </div>
          <p className="card-details__when t-meta">
            {meta}
            {language}
          </p>
          <TalkOnward talk={talk} label={onward} />
        </div>
        <p className="card-details__meta t-meta" inert={open}>
          {meta}
        </p>
        <div className="card-details__open" inert={open}>
          <TalkOnward talk={talk} label={words.card.open} second />
        </div>
        <button type="button" className="card-details__turn t-meta" ref={turn} aria-controls={about} onClick={() => show(!open)}>
          <span className="card-details__to" aria-hidden="true">
            <PenIcon name="lines" />
            {words.card.details}
          </span>
          <span className="card-details__back" aria-hidden="true">
            <PenIcon name="widen" />
            {words.card.film}
          </span>
          <span className="visually-hidden">
            {open ? words.card.backToFilm : `${words.card.details} ${words.card.detailsOf}`}: {talk.title}
          </span>
        </button>
      </div>
    </article>
  );
}
