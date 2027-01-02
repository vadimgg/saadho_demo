import { useEffect, useRef } from 'react';
import { cardAt } from '../../board/address.js';
import { useDrafts, writeDraft } from '../../tasks/drafts.js';
import { Grows } from '../../tasks/Grows.jsx';
import { forgetRefused, send, useTasks } from '../../tasks/store.js';
import { sayWhen } from '../../tasks/when.js';
import { AsWritten, Words } from '../../tasks/Words.jsx';
import { PAGES } from './places.js';
import './comment.css';

const YOU = 'You';

/** What was said of a version on the board, and what was answered: [{ who, when, words, tree }], the newest last. */
export function useSaid(id) {
  const { tasks } = useTasks();
  return (tasks ?? []).flatMap(({ feedback = [], name }) => {
    // An answer stands under what it answers, and may not say what it is about itself
    let isAbout = false;
    return feedback.filter(({ who, on }) => (isAbout = who === YOU || on ? on === id : isAbout)).map((entry) => ({ ...entry, task: name }));
  }).sort((a, b) => (a.when ?? '').localeCompare(b.when ?? ''));
}

/**
 * What one thinks of the version on show, in words, with the page in sight. They go to the board, where all of it is talked about
 * (src/board/talk): to the task about this version, or to the one that has all comments on the designs of this page. What is written is kept as one types, for each version.
 * home: the piece's part of the site, 'diksha/page';  onClose()
 */
export function Comment({ id, home, name, onClose }) {
  const { tasks, isAway, refused } = useTasks();
  const said = useSaid(id);
  const at = `version/${id}`;
  const words = useDrafts()[at]?.says ?? '';
  const field = useRef(null);
  const before = useRef(null);
  useEffect(() => field.current.focus({ preventScroll: true }), [id]);
  useEffect(() => {
    if (before.current) before.current.scrollTop = before.current.scrollHeight;
  }, [id, said.length]);

  const page = home.split('/')[0];
  const title = `${PAGES[page]?.name ?? page}: your comments on the designs`;
  const about = tasks?.find((task) => task.on === id && !task.isArchived);
  const onSend = () => {
    if (!words.trim()) return;
    writeDraft(at, null);
    send({ ...(about ? { task: about.name } : { part: home, title, isCalled: true }), to: 'progress', says: words.trim(), on: id }, { draft: at });
    field.current.focus({ preventScroll: true });
  };
  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onClose();
  };
  return (
    <section className="comment tool__glass t-meta" aria-label={`What you think of “${name}”`} onKeyDown={onKeyDown}>
      {said.length > 0 && (
        <ol className="comment__said" ref={before} tabIndex={0} aria-label="What was said">
          {said.map(({ who, when, words: own, tree }, i) => (
            <li key={i}>
              <p className="tool__quiet">{who}{when && `, ${sayWhen(when)}`}</p>
              {tree ? <Words tree={tree} /> : <AsWritten words={own} />}
            </li>
          ))}
        </ol>
      )}
      <Grows ref={field} className="comment__field" aria-label="What you think" placeholder={`What you think of “${name}”`} value={words} onChange={(e) => writeDraft(at, e.target.value ? { says: e.target.value, on: id } : null)} onSend={onSend} />
      <div className="comment__foot">
        <button type="button" className="tool__press t-meta" disabled={!words.trim()} onClick={onSend}>Send</button>
        {said.length > 0 && <a className="tool__press t-meta" href={cardAt(home, { task: said.at(-1).task, version: id })}>On the board</a>}
        <button type="button" className="comment__close tool__press t-meta" onClick={onClose}>Close</button>
      </div>
      <div role="status">
        {refused?.draft === at && <p className="comment__wrong">{refused.why} <button type="button" onClick={forgetRefused}>All right</button></p>}
        {isAway && <p className="comment__wrong">The site isn’t answering just now. What you write is kept, and goes as soon as it’s back.</p>}
      </div>
    </section>
  );
}
