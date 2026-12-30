import './subjects-eyebrow.css';

/** A talk's subjects over its title: small, in sentence case, a comma between them, each the way to its list.
    subjects: [{ key, link: the anchor's props, children }] */
export const SubjectsEyebrow = ({ subjects, ...line }) => (
  <p {...line} className="subjects-eyebrow">
    {subjects.map(({ key, link, children }) => (
      <a key={key} {...link}>
        {children}
      </a>
    ))}
  </p>
);
