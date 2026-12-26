import { PenIcon } from '#components/icons/PenIcon.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { Ways } from '#sections/Talks/find/Ways.jsx';
import './corner-paper.css';

/**
 * The paper the head's cell unfolds into (FindCorner): every subject, and the language and the length at
 * its foot, as on the sheet of subjects (SubjectSheet). It is no dialog: the films beside it stay in sight
 * and in use, and what is chosen here changes them while it stays as it is. The name and the two words
 * of the head lie on its top.
 * id, open, close, scroll, whole: useCornerPaper's.  The rest is the head's own (find/README.md)
 */
export function CornerPaper({ id, open, close, scroll, whole, words, everything, saved, topics, ways, choose }) {
  return (
    <section className="corner-paper" id={id} ref={whole} aria-label={words.subjects.every} inert={!open} data-open={open || undefined}>
      <span className="corner-paper__shadow" />
      <div className="corner-paper__sheet">
        <button type="button" className="corner-paper__close" aria-label={words.subjects.close} onClick={close}>
          <PenIcon name="close" />
        </button>
        <div className="corner-paper__scroll" ref={scroll}>
          <SubjectList everything={everything} saved={saved} topics={topics} tagLinks className="corner-paper__subjects" />
        </div>
        <div className="corner-paper__foot">
          <Ways ways={ways} choose={choose} plain />
        </div>
      </div>
    </section>
  );
}
