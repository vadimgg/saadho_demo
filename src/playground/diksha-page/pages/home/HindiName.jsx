import './hindi-name.css';

/** A section's name in Hindi, over the English one: its letters need more than a small label's size. */
export const HindiName = ({ children }) => (
  <span lang="hi" className="home-hindi">
    {children}
  </span>
);
