import { Fragment } from 'react';
import { isPlainClick } from '../lib/links.js';
import { jumpToSection } from '../lib/sectionJump.js';
import './rich-text.css';

/**
 * Inline text that may hold links, as the CMS sends it: a string, or a list of strings and
 * links, run together in order. Links are real anchors:
 *   { text, href }     a link that leaves the page (mailto:, another site, another page)
 *                      keeps the browser's own behaviour;
 *   { text, section }  a link to a section of this page, by its id: it scrolls there the
 *                      section navigator's way (jumpToSection), never by the address, which
 *                      the app routes on. Its #id is the href, so opened in a new tab (any
 *                      click but a plain one is left to the browser) it still names the place.
 */
export function RichText({ value }) {
  if (!Array.isArray(value)) return value;
  return value.map((part, i) => {
    if (typeof part === 'string') return <Fragment key={i}>{part}</Fragment>;
    if (part.section) {
      const go = (e) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        jumpToSection(part.section);
      };
      return (
        <a key={i} className="rich-text__link" href={`#${part.section}`} onClick={go}>
          {part.text}
        </a>
      );
    }
    return (
      <a key={i} className="rich-text__link" href={part.href}>
        {part.text}
      </a>
    );
  });
}
