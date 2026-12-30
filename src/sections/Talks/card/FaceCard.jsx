import { useLayoutEffect } from 'react';
import { arrives } from '#components/arrive/arrives.js';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { langOf, lengthInWords, say, timeOf } from '#lib/talks/tell.js';
import './face-card.css';

/**
 * A talk's card of two faces: its film, and how it opens. The film draws back into the corner and is the way back from
 * there; the paper comes up under what is read. What stands under the film, or on it, is the design's own (children),
 * and in its CSS where that goes as the card is opened.
 * design: its name;  face: useFace's
 * sign:   what lies on the still beside the sign that plays
 * isUp:   its film is over the page, in the theater, and is pressed there though the card is open
 * foot:   what stands at the foot of the open card, across from the small film; its way to the talk's page if not said
 * comes:  how it arrives, `arrivesHere` where it is put in while one looks (components/arrive/arrives.js)
 */
export function FaceCard({ design, face, sign, isUp = false, foot, soon, comes = arrives, children }) {
  const { words } = useTalksContext();
  const { talk, card, box, isCut, isOpen, isTurning, film, turn } = face;
  useLayoutEffect(() => comes(card.current), [card, comes]);
  return (
    <article
      className={cx('face', `card-${design}`, isOpen && 'is-open')}
      ref={card}
      data-talk={talk.id}
      data-next
      data-cut={isCut || undefined}
      data-said={talk.summary ? true : undefined}
      data-turning={isTurning || undefined}
      onKeyDown={(e) => {
        // Not a key pressed in the theater, which is drawn within the card and stands elsewhere in the page
        if (e.key !== 'Escape' || !isOpen || isUp || !e.currentTarget.contains(e.target)) return;
        e.stopPropagation();
        turn();
      }}
    >
      <div className="face__in" data-rises>
        <span className="face__sheet" />
        <div className="face__film" data-becomes-film style={{ '--tint': talk.tint }} inert={isOpen && !isUp}>
          <div className="face__box" ref={box}>
            <Film {...film} soon={soon}>
              {sign}
              <span className="face__length t-meta">{film.done ? say(words.talk.goOnFrom, { time: timeOf(film.from) }) : lengthInWords(talk.seconds, words.list)}</span>
            </Film>
          </div>
        </div>
        {children}
        <div className="face__foot" inert={!isOpen}>
          {foot ?? <TalkOnward talk={talk} label={words.card.open} second />}
        </div>
        <button type="button" className="face__rest t-meta" inert={!isOpen} onClick={turn}>
          <span className="visually-hidden">
            {words.card.backToFilm}: {talk.title}
          </span>
        </button>
      </div>
    </article>
  );
}

/** Its title, which leads to its page. role: the type it wears, where it isn't a card among others;
    children: it, with words in it lit */
export function FaceTitle({ talk, role = 't-highlight', className, children = talk.title }) {
  return (
    <h2 className={cx('face__title', role, className)}>
      <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
        {children}
      </a>
    </h2>
  );
}
