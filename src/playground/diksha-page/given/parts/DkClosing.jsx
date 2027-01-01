import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';
import { CLOSING_PHRASES } from '../lineBreaks.js';
import './dk-closing.css';

/** The text in pieces: each phrase of CLOSING_PHRASES that is in it is a span of its own. */
function byPhrases(text) {
  const found = CLOSING_PHRASES.filter((phrase) => text.includes(phrase));
  if (found.length === 0) return text;
  return text.split(new RegExp(`(${found.join('|')})`)).map((part, i) => (found.includes(part) ? <span key={i} className="dk-closing__phrase">{part}</span> : part));
}

/**
 * The site's last word of a program page (ProgramClosing): the Shivalinga without its ring, its first line under it and the second as the quiet note.
 *
 * words:    words.closing
 * painting: the Linga as the site's pictures are ({ src, width, height, blank }): `linga-no-ring`
 * bySense:  its first line breaks where its sense does (four lines on a laptop, each phrase whole; on a phone the phrases may break too)
 */
export function DkClosing({ words, painting, bySense = false }) {
  const text = bySense ? byPhrases(words.lines[0]) : words.lines[0];
  const closing = <ProgramClosing painting={painting} text={text} note={[words.lines[1]]} />;
  return bySense ? <div className="dk-closing--by-sense">{closing}</div> : closing;
}
