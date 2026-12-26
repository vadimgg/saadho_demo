import { ArchiveChips } from './ArchiveChips.jsx';
import './archive-looks.css';

/**
 * Prototype: the body of the gallery's looks chapter. Each look (the colour theme, the bottom
 * bar, its Menu's drawing, the section navigator and its marks) with what it is, then its
 * options one under another, each a pill that puts it on this whole page and a line on what it
 * looks like, or where it is worn. The same choices as the Archive pill.
 *
 * looks: [{ key, title, purpose, options: [{ name, note }], current, onChoose(name) }]
 */
export function ArchiveLooks({ looks }) {
  return (
    <div className="archive-looks container">
      {looks.map((look) => (
        <div key={look.key} className="archive-looks__look">
          <h3 className="archive-looks__title t-heading">{look.title}</h3>
          <p className="archive-looks__purpose t-body-s">{look.purpose}</p>
          <ArchiveChips
            list
            label={look.title}
            items={look.options.map(({ name, note }) => ({
              key: name,
              label: name,
              note,
              current: name === look.current,
              onClick: () => look.onChoose(name),
            }))}
          />
        </div>
      ))}
    </div>
  );
}
