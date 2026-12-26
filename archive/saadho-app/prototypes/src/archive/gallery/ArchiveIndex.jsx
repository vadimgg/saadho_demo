import './archive-index.css';

/**
 * Prototype: the gallery's index, every chapter by what that part of a page does, grouped in
 * the order a page runs: each its name, the name the study and the code know it by, how many
 * designs are set aside, and what it is for. Choosing one goes to its chapter.
 *
 * id:     the index's own id (a chapter's way back here)
 * title:  what the index is
 * groups: [{ title, chapters: [{ key, title, code?, count?, purpose }] }]
 * onGo(key): go to that chapter
 */
export function ArchiveIndex({ id, title, groups, onGo }) {
  return (
    <nav id={id} className="archive-index container" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="archive-index__title t-label">
        {title}
      </h2>
      {groups.map((group) => (
        <div key={group.title} className="archive-index__group">
          <h3 className="archive-index__group-title t-meta">{group.title}</h3>
          <ul className="archive-index__entries">
            {group.chapters.map((ch) => (
              <li key={ch.key}>
                <button type="button" className="archive-index__entry" onClick={() => onGo(ch.key)}>
                  <span className="archive-index__name t-heading">{ch.title}</span>
                  {(ch.code || ch.count) && (
                    <span className="archive-index__meta t-meta">{[ch.code, ch.count].filter(Boolean).join(' · ')}</span>
                  )}
                  <span className="archive-index__purpose t-body-s">{ch.purpose}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
