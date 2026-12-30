import { SubjectsEyebrow } from '#components/talks/SubjectsEyebrow.jsx';
import { dayOf, langOf, lengthInWords } from '#lib/talks/tell.js';
import { TalkTools } from './TalkTools.jsx';
import './about-book.css';

/**
 * What a talk is about, the page's own way, one leaf as wide as the film over it, headed as the talk's card in the list is
 * (sections/Talks/card/CardHead.jsx): its subjects, its title with Save and Share beside it, and its day. Under them what it is
 * about, which stays as it is while he speaks. The way into the theater, where his words run, is on the film (its sign, and
 * its controls), so nothing stands for it here. Given: README.md
 */
export function AboutBook({ talk, tags, base, words, tools, read }) {
  return (
    <div className="about-book">
      <div className="about-book__head">
        <SubjectsEyebrow data-yields subjects={tags.map(({ key, name }) => ({ key, link: { href: `${base}/on/${key}` }, children: name }))} />
        <div className="about-book__row">
          <div className="about-book__names">
            <h1 className="about-book__title t-highlight" lang={langOf(talk.title)} data-yields>{talk.title}</h1>
            {talk.subtitle && <p className="about-book__subtitle t-body-s" lang={langOf(talk.subtitle)} data-yields>{atItsEnd(talk.subtitle)}</p>}
          </div>
          <TalkTools {...tools} bare className="about-book__tools" />
        </div>
        <p className="about-book__day" data-yields>
          {dayOf(talk.published)} · {lengthInWords(talk.seconds, words.list)} · {words.card[talk.language]}
        </p>
      </div>
      {(read || talk.summary) && (
        <div className="about-book__words">
          {talk.summary && (
            <div className="about-book__told">
              <p className="t-body-s" lang={langOf(talk.summary)} data-yields>{talk.summary}</p>
            </div>
          )}
          {read?.(NoDoor)}
        </div>
      )}
    </div>
  );
}

AboutBook.root = 'about-book-page';

/** A dot between two things ends a line and never begins one. */
const atItsEnd = (words) => words.replaceAll(' · ', '\u00a0· ');

/** The leaf has no door of its own. Given: README.md, "The door" */
const NoDoor = () => null;
