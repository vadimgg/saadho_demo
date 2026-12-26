import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { Ways } from './Ways.jsx';
import './subject-sheet.css';

/**
 * Every subject to choose from, on the forms' sheet, with the language and the length at its foot.
 * A subject closes it; a way leaves it open, and the counts change.
 * controllerRef: given the sheet's controls: open({ button, touch }), close()
 * tagLinks: the tags under each topic are to choose too
 * wide:     it lies across a laptop's page, every name in one look: in columns, the tags to choose too,
 *           everything at its head, the language and the length in one quiet row
 * The rest is the head's own (README.md).
 */
export function SubjectSheet({ controllerRef, words, everything, saved, topics, ways, choose, count, wide = false, tagLinks = wide }) {
  const id = useId();
  const chosen = ways.some((way) => way.value);
  // The sheet folds back into what was pressed, then the page changes under it
  const closing = (subject) => ({
    ...subject,
    link: {
      ...subject.link,
      onClick: (e) => {
        subject.link.onClick(e);
        if (e.defaultPrevented) controllerRef.current.close();
      },
    },
  });
  const show = count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count });
  const close = () => controllerRef.current.close();
  const all = [everything, saved].filter(Boolean).map(closing);
  return (
    <UnfoldSheet
      id={`${id}-sheet`}
      wide={wide}
      bare={wide}
      labelledBy={`${id}-title`}
      heading={{ id: `${id}-title`, text: wide ? <Everything rows={all} name={words.subjects.every} /> : words.sentence.talksOn }}
      closeLabel={words.subjects.close}
      controllerRef={controllerRef}
      list
      onSubmit={(e) => e.preventDefault()}
      footer={
        <div className={cx('subject-sheet__foot', wide && 'subject-sheet__foot--row')} data-rise={wide || undefined}>
          <Ways ways={ways} choose={choose} plain={wide} />
          {chosen && (wide ? <MoreLink className="subject-sheet__show" label={show} onClick={close} /> : <Button onClick={close}>{show}</Button>)}
        </div>
      }
    >
      {/* So wide a sheet opens as bare paper, and its words come up by light */}
      <div data-stay data-rise={wide || undefined}>
        <SubjectList
          everything={wide ? null : closing(everything)}
          saved={!wide && saved ? closing(saved) : null}
          topics={topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) }))}
          tagNames={!tagLinks}
          tagLinks={tagLinks}
          className={wide && 'subject-sheet__columns'}
        />
      </div>
    </UnfoldSheet>
  );
}

/** The way back to all talks, and to the reader's own, over the subjects. name: the sheet's, read aloud */
const Everything = ({ rows, name }) => (
  <>
    <span className="visually-hidden">{name}</span>
    <span className="subject-sheet__all">
      {rows.map((row) => (
        <a key={row.name} className="subject-sheet__every" {...row.link}>
          {row.name}
          <span className="subject-sheet__count t-body-s">{row.count}</span>
        </a>
      ))}
    </span>
  </>
);
