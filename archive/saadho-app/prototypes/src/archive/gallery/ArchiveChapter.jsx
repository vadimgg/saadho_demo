import './archive-chapter.css';

/**
 * Prototype: one chapter of the gallery, one part of a page: its head (the group it belongs to,
 * its name and the name the study and the code know it by, what it is for, then `facts`: rows
 * of a label and pills, such as the designs in use and the ones set aside) and a way back to
 * the index, then its body (`children`: the exhibits, or the looks' choices).
 *
 * facts: [{ key, label, content }]
 * back:  { label, onClick } to the index
 */
export function ArchiveChapter({ id, group, title, code, purpose, facts = [], back, children }) {
  return (
    <section id={id} className="archive-chapter" aria-labelledby={`${id}-title`}>
      <header className="archive-chapter__head container">
        <div className="archive-chapter__inner">
          <p className="archive-chapter__group t-label">{group}</p>
          <h2 id={`${id}-title`} className="archive-chapter__title t-title">
            {title}
            {code && <span className="archive-chapter__code t-meta">{code}</span>}
          </h2>
          <p className="archive-chapter__purpose t-lede">{purpose}</p>
          {facts.length > 0 && (
            <dl className="archive-chapter__facts">
              {facts.map(({ key, label, content }) => (
                <div key={key} className="archive-chapter__fact">
                  <dt className="archive-chapter__label t-label">{label}</dt>
                  <dd className="archive-chapter__value">{content}</dd>
                </div>
              ))}
            </dl>
          )}
          <button type="button" className="archive-chapter__back t-meta" onClick={back.onClick}>
            {back.label}
          </button>
        </div>
      </header>
      {children}
    </section>
  );
}
