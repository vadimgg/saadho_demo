import { SoftScroll } from '#components/SoftScroll.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { itself, langOf, monthOf } from '#lib/talks/tell.js';
import './face-tells.css';

/**
 * What a talk is about, to be read on the open card. It begins with what the closed one shows (beginsWith), so that is
 * the first line of it; the rest comes by light after that.
 * hasBegun: its first words are in sight on the closed card already
 * goesOn:   only what comes after those, where they stand beside it (CardLead)
 * subjects, dated: whether they, and its month, are told here
 */
export function FaceTells({ face, hasBegun = false, goesOn = false, subjects = true, dated = true, ref }) {
  const { words } = useTalksContext();
  const { talk, isOpen, told } = face;
  const { summary, questions = [], published } = talk;
  const said = summary && (
    <p key="said" className="face-tells__said t-body-s" lang={langOf(summary)}>
      {summary}
    </p>
  );
  return (
    <SoftScroll className={cx('face-tells', hasBegun && 'has-begun')} on={isOpen} label={words.card.aboutTalk} ref={ref ?? told}>
      <div className="face-tells__all">
        {[said, ...questions.map((question) => <TalkQuestion key={question} question={itself(question)} />)].filter(Boolean).slice(goesOn ? 1 : 0)}
        {(subjects || dated) && (
          <div className="face-tells__last t-body-s">
            {subjects && <TalkSubjects talk={talk} />}
            {dated && <p className="face-tells__when">{monthOf(published)}</p>}
          </div>
        )}
      </div>
    </SoftScroll>
  );
}
