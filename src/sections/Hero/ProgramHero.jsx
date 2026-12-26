import { island } from '#lib/island.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
import { Call } from '#sections/parts/Call.jsx';
import { PageHero } from './PageHero.jsx';

/**
 * A program's opening (PageHero): the photograph, its words, the page's one call and the
 * program's facts along the foot.
 * call: false leaves the call out, for a design where it waits further down the page.
 */
export function ProgramHero({ content, align, call = true, cta, facts, factsLabel }) {
  return (
    <PageHero
      content={content}
      align={align}
      actions={call && cta ? [<Call key="cta" cta={cta} />] : []}
      facts={facts.length > 0 && <FactStrip facts={facts} align={align} aria-label={factsLabel} arrive />}
    />
  );
}

export default island(ProgramHero);
