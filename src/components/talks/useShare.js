import { useCallback, useState } from 'react';

/** Its address as it is given to others: a talk's, { at } a moment in it, or that of anything else with an `href` of its own (an article). */
export const linkTo = (talk, at) => `${window.location.origin}${talk.href ?? `/talks/${talk.id}`}${at ? `?t=${at}` : ''}`;

/** What is said with the link: the talk's title, after the words of a line when it is a line. */
export const wordsFor = (talk, line) => (line ? `“${line.text}”\n${talk.title}` : talk.title);

/**
 * Sharing a talk, a line of it, or an article ({ href, title }), on the site's row of places (ShareRow.jsx).
 * Returns { share(button, line), asked, end }: line is { at, text }; asked: { button, line } while the panel is wanted.
 */
export function useShare() {
  const [asked, setAsked] = useState(null);
  const share = useCallback((button, line) => setAsked({ button, line }), []);
  const end = useCallback(() => setAsked(null), []);
  return { share, asked, end };
}
