import { ExhibitBoundary } from './ExhibitBoundary.jsx';
import './archive-exhibit.css';

/**
 * Prototype: one design set aside, as the gallery shows it: a plate naming it (its name, where
 * it stands in its chapter, what it looks like in a line, whose words it is drawn with, and a
 * way back to the chapter's head), then the design itself, drawn as on its page, inside its
 * own error boundary.
 *
 * Design, props: the design and what it is drawn with
 * plate:  { name, position, note, source }
 * back:   { label, onClick }
 * broken: what to say should the design no longer draw
 */
export function ArchiveExhibit({ id, Design, props, plate, back, broken }) {
  return (
    <div id={id} className="archive-exhibit" tabIndex={-1}>
      <div className="archive-exhibit__plate container">
        <p className="archive-exhibit__name t-heading">
          {plate.name}
          <span className="archive-exhibit__position t-meta">{plate.position}</span>
        </p>
        {plate.note && <p className="archive-exhibit__note t-body-s">{plate.note}</p>}
        <p className="archive-exhibit__foot t-meta">
          {plate.source && <span>{plate.source}</span>}
          <button type="button" className="archive-exhibit__back" onClick={back.onClick}>
            {back.label}
          </button>
        </p>
      </div>
      <ExhibitBoundary broken={broken}>
        <Design {...props} />
      </ExhibitBoundary>
    </div>
  );
}
