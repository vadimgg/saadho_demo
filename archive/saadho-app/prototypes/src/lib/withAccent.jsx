import { Fragment } from 'react';

/**
 * `text` with the first of each `accent` in it set apart in a span of `className`, for a colour:
 * a word, or a few, picked out of a line (a quote's, a paragraph's). `accent` is a string or a
 * list of them. A word that isn't in the text, or that lies over one already picked, is left
 * out; without any, the text as it is.
 */
export function withAccent(text, accent, className) {
  const spans = [];
  for (const a of [accent].flat()) {
    const at = a ? text.indexOf(a) : -1;
    if (at >= 0 && spans.every((s) => at >= s.end || at + a.length <= s.at)) spans.push({ at, end: at + a.length });
  }
  if (!spans.length) return text;
  spans.sort((x, y) => x.at - y.at);
  let from = 0;
  return (
    <>
      {spans.map((s) => {
        const before = text.slice(from, s.at);
        from = s.end;
        return (
          <Fragment key={s.at}>
            {before}
            <span className={className}>{text.slice(s.at, s.end)}</span>
          </Fragment>
        );
      })}
      {text.slice(from)}
    </>
  );
}
