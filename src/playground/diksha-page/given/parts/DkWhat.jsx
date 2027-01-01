import { StrokesAround } from '#components/StrokesAround.jsx';
import { ProseShrine } from '#sections/Prose/ProseShrine.jsx';
import './dk-what.css';

const unsigned = (by) => by.replace(/^[–—-]\s*/, '');

/**
 * "What is Diksha?", the program pages' letter read in a shrine at night (ProseShrine): the Hindi of the heading as the small line above, the two lines that lead
 * to the vow, and the vow, in two ways.
 *
 * words:    words.what
 * painting: a painting as the site's pictures are ({ src, width, height, focus: { x, y }, night }) set in the night between the lead and the vow; left out, the letter alone
 * vow:      'lamp': the Hindi of the vow above, in gold, and the English under it, spoken over a lit lamp (as in `beside`);
 *           'pairs': the vow sentence by sentence, each in Hindi in gold with its English under it, and the name signed at the end (as in `mark`); no lamp
 */
export function DkWhat({ words, painting, vow = 'lamp' }) {
  const { heading, hindi, lead, vow: sentences, accent, by } = words;
  const head = [<span key="h" lang="hi" className="t-hindi">{lead.hindi}</span>, lead.english];
  if (vow === 'pairs') {
    return (
      <ProseShrine
        id="what"
        eyebrow={<span lang="hi">{hindi}</span>}
        title={heading}
        wide
        backdrop={painting}
        body={[
          ...head,
          ...sentences.map(({ hindi: said, english }) => (
            <span key={english} className="dk-what__pair">
              <span lang="hi" className="dk-what__hindi dk-what__hindi--said t-statement-m">{said}</span>
              <span className="dk-what__english t-statement-m">{english}</span>
            </span>
          )),
          <StrokesAround key="by" className="dk-what__by t-author">{unsigned(by)}</StrokesAround>,
        ]}
      />
    );
  }
  return (
    <ProseShrine
      id="what"
      eyebrow={<span lang="hi">{hindi}</span>}
      title={heading}
      wide
      backdrop={painting}
      emblem="diya-ink"
      iconSize="tiny"
      body={[...head, ...sentences.map(({ hindi: said }) => <span key={said} lang="hi" className="dk-what__hindi t-hindi">{said}</span>)]}
      quote={{ text: sentences.map(({ english }) => english).join('\n'), name: unsigned(by), accent }}
    />
  );
}
