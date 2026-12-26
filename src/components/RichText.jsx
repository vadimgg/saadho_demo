import { Fragment } from 'react';
import './rich-text.css';

/**
 * Inline text that may hold links, as the CMS sends it: a string, or a list of strings and
 * links, run together in order. Links are real anchors:
 *   { text, href }     a link that leaves the page (mailto:, another site, another page)
 *                      keeps the browser's own behaviour;
 *   { text, section }  a link to a section of this page, by its id. The browser goes there, under
 *                      the header (base.css), and reading carries on from it.
 */
export function RichText({ value }) {
  if (!Array.isArray(value)) return value;
  return value.map((part, i) => {
    if (typeof part === 'string') return <Fragment key={i}>{part}</Fragment>;
    return (
      <a key={i} className="rich-text__link" href={part.section ? `#${part.section}` : part.href}>
        {part.text}
      </a>
    );
  });
}
