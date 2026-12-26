import { useId } from 'react';
import { Button } from '#components/Button.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { say } from '#lib/talks/tell.js';
import { Ways } from './Ways.jsx';

/**
 * Every subject to choose from, on the forms' sheet, with the language and the length at its foot.
 * A subject closes it; a way leaves it open, and the counts change.
 * controllerRef: given the sheet's controls: open({ button, touch }), close()
 * tagLinks: the tags under each topic are to choose too
 * The rest is the head's own (README.md).
 */
export function SubjectSheet({ controllerRef, words, everything, saved, topics, ways, choose, count, tagLinks }) {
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
  return (
    <UnfoldSheet
      id={`${id}-sheet`}
      labelledBy={`${id}-title`}
      heading={{ id: `${id}-title`, text: words.sentence.talksOn }}
      closeLabel={words.subjects.close}
      controllerRef={controllerRef}
      list
      onSubmit={(e) => e.preventDefault()}
      footer={
        <div className="subject-sheet__foot">
          <Ways ways={ways} choose={choose} />
          {chosen && (
            <Button onClick={() => controllerRef.current.close()}>
              {count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count })}
            </Button>
          )}
        </div>
      }
    >
      <div data-stay>
        <SubjectList
          everything={closing(everything)}
          saved={saved && closing(saved)}
          topics={topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) }))}
          tagNames={!tagLinks}
          tagLinks={tagLinks}
        />
      </div>
    </UnfoldSheet>
  );
}
