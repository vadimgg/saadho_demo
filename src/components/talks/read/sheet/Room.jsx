import { useState } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { say, timeOf } from '#lib/talks/tell.js';
import { StampCircle } from '#components/icons/stamp/StampCircle.jsx';
import { useTalksContext } from '../../TalksContext.js';
import { FilmBar } from '../../FilmBar.jsx';
import { FindIn } from '../FindIn.jsx';
import { ValleyNight } from '../valley/ValleyNight.jsx';
import { Hold, Leave, ReadingSheet, ToNow } from './ReadingSheet.jsx';
import { useRoomLight } from './useRoomLight.js';
import { WordButton } from './WordButton.jsx';
import './room.css';

/**
 * The room in which a talk is read: the film, what is for it in a row at its foot, the words, with what is for them at their head, and
 * the footer's valley, which nothing lies on. The ring stands in the middle of the row; only the field that finds, which opens in the row out
 * of its magnifier, sends it to the left edge. The way back has a place of its own at the foot of the words.
 * As he speaks it becomes evening over the valley, and night (useRoomLight.js).
 * name:     the design's (FlowSheet.jsx is the page's; the playground's `reading-sky` has others)
 * open:     useOpenRoom's
 * isAway:   one reads elsewhere while he goes on;  onBack(): back to him
 * room:     a ref to what the words stand in, which hears the hand
 * flows:    they flow through it (useFlow), and are lost at its ends
 * labels:   { before, next }, read aloud: where the arrows go, if not to the sentence before and after
 * over:     what stands over the words, under the row (the talk's sections)
 * bar:      the film's own controls (FilmBar.jsx) in the row, in place of the ring between its arrows; then no word is looked for here
 */
export function Room({ name, open, isAway, onBack, room, flows, labels, over, bar, children }) {
  const { reading, here } = open;
  const { words, find } = reading.given;
  const { sky, valley } = useRoomLight(reading);
  return (
    <ReadingSheet reading={reading} isAway={isAway} sky={sky} className={cx('reading-sky', `reading-sky--${name}`, bar && 'reading-sky--bar')}>
      <ValleyNight {...valley} className="reading-sky__valley" />
      <div className="reading-sky__all">
        <div className="reading-sky__film" ref={reading.place} />
        {bar ? <BarRow reading={reading} /> : <Row open={open} labels={labels ?? words} />}
        <ForWords reading={reading} hasFind={!bar} />
        {!bar && <Field {...reading.given} />}
        {over}
        <div className="reading-sky__words" data-share-in="screen">
          <div className={cx('reading-sky__room', flows && 'reading-sky__room--flows no-bar')} ref={room} data-said-room>
            {children}
          </div>
          <div className="reading-sky__back">
            {isAway && !find.isOpen && <ToNow reading={reading} onBack={onBack} />}
            {!isAway && here.left !== null && !find.isOpen && <GoOn reading={reading} here={here} />}
          </div>
        </div>
      </div>
      <Leave reading={reading} className="reading-sky__leave reading__hand" />
    </ReadingSheet>
  );
}

/** What is for the film: sharing the talk, the ring between its arrows, and how far he has come. The ring is in the middle; where the rest
    stands is the stylesheet's, and what changes its length grows into the room between. */
function Row({ open: { reading, step, canStep }, labels }) {
  const { shareTalk, PlayFace = StampCircle } = reading.given;
  return (
    <div className="reading-sky__row reading__hand" data-share-in="screen">
      <div className="reading-sky__for-film">
        {shareTalk && <ShareTalk onPress={shareTalk} />}
        <Time {...reading.given} />
      </div>
      <div className="reading-sky__hold" data-yields>
        <Arrow by={-1} label={labels.before} isOut={!canStep(-1)} onPress={step} />
        <Hold reading={reading} Face={PlayFace} />
        <Arrow by={1} label={labels.next} isOut={!canStep(1)} onPress={step} />
      </div>
    </div>
  );
}

/** The film's controls, and sharing the talk under them. */
function BarRow({ reading }) {
  const { shareTalk, film, talk } = reading.given;
  return (
    <div className="reading-sky__row reading__hand" data-share-in="screen">
      <div className="reading-sky__bar">
        <FilmBar film={film.film.film} language={talk.language} isBare onPlay={reading.goOn} playRef={reading.hold} second={film.isOver ? talk.seconds : (film.second ?? 0)} of={talk.seconds} />
      </div>
      <div className="reading-sky__under">{shareTalk && <ShareTalk onPress={shareTalk} />}</div>
    </div>
  );
}

/** What is for his words: finding one, and the other language. Beside the film it is the head of their column; where they run under the film
    it stands in the row, right over them. The field opens in the same line, and the magnifier goes along as its sign. */
function ForWords({ reading, hasFind }) {
  const { words, find } = reading.given;
  return (
    <div className="reading-sky__for-words reading__hand" data-yields>
      {hasFind && (
        <WordButton className="reading-sky__find" ref={find.button} icon={<PenIcon name="search" />} aria-expanded={find.isOpen} onClick={find.isOpen ? find.close : find.open}>
          {words.find}
        </WordButton>
      )}
      <Tongues reading={reading} />
    </div>
  );
}

/** The language of what is said: all there are, side by side, so that the other's name alone is not a riddle. Nothing where there is one. */
function Tongues({ reading }) {
  const { words, text } = reading.given;
  return (
    text.languages.length > 1 && (
      <div className="reading__other reading-sky__tongues" role="group" aria-label={words.readIn}>
        <span className="t-meta" aria-hidden="true">{words.readIn}</span>
        {text.languages.map(({ key, name, isOn, choose }) => (
          <WordButton key={key} aria-pressed={isOn} onClick={choose}>
            <span lang={key}>{name}</span>
          </WordButton>
        ))}
      </div>
    )
  );
}

/** The field that finds. It is always there, shut, so that it can close the way it opened, and be turned round on its way. */
function Field({ words, find }) {
  return (
    <div className="reading-sky__field reading__hand" inert={!find.isOpen}>
      <FindIn words={words} find={useKept(find)} line />
    </div>
  );
}

/** What was looked for stays in the field while it closes. */
function useKept(find) {
  const { isOpen, query, count, at } = find;
  const [kept, keep] = useState({ query, count, at });
  if (isOpen && (kept.query !== query || kept.count !== count || kept.at !== at)) keep({ query, count, at });
  return isOpen ? find : { ...find, ...kept };
}

/** Shares the talk; its panel comes out of it (../../useSharePanel.js). */
const ShareTalk = ({ onPress }) => {
  const { sharing } = useTalksContext().words;
  return (
    <WordButton bare className="reading-sky__share" icon={<PenIcon name="share" />} aria-label={sharing.whole} aria-expanded={false} data-yields onClick={(e) => onPress(e.currentTarget)}>
      {sharing.share}
    </WordButton>
  );
};

/** Where he is, and how long it all is: "10:59 / 12:12". */
const Time = ({ film, talk }) => (
  <span className="reading-sky__time t-meta" aria-hidden="true" data-yields>
    <span className="reading-sky__now">{timeOf(film.isOver ? talk.seconds : (film.second ?? 0))}</span>
    <span className="reading-sky__of">{timeOf(talk.seconds)}</span>
  </span>
);

const Arrow = ({ by, label, isOut, onPress }) => (
  <button type="button" className={cx('reading-sky__arrow', by < 0 && 'reading-sky__arrow--before')} aria-label={label} aria-disabled={isOut || undefined} onClick={() => onPress(by)}>
    <ArrowIcon step />
  </button>
);

/** At rest and far from where the film stopped: he goes on from there. */
const GoOn = ({ reading, here }) => {
  const { goOn, goOnAt } = useTalksContext().words.list;
  return (
    <button
      type="button"
      className="reading-sky__go-on t-body-s arrive"
      onClick={() => {
        reading.hold.current.focus({ preventScroll: true });
        here.goOn();
      }}
    >
      {goOn} {say(goOnAt, { time: timeOf(here.left) })}
    </button>
  );
};
