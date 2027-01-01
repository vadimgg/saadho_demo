import { ProgramClosing } from '#sections/Closing/ProgramClosing.jsx';

/**
 * The site's last word of a program page (ProgramClosing): the Shivalinga without its ring, its first line under it and the second as the quiet note.
 *
 * words:    words.closing
 * painting: the Linga as the site's pictures are ({ src, width, height, blank }): `linga-no-ring`
 */
export function DkClosing({ words, painting }) {
  return <ProgramClosing painting={painting} text={words.lines[0]} note={[words.lines[1]]} />;
}
