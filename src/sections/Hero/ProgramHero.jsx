import { island } from '#lib/island.jsx';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { FactStrip } from '#components/FactStrip.jsx';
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
      actions={
        call && cta
          ? [
              <Button key="cta" href={cta.href} iconAfter={<ArrowIcon />}>
                {cta.label}
              </Button>,
            ]
          : []
      }
      facts={facts.length > 0 && <FactStrip facts={facts} aria-label={factsLabel} arrive />}
    />
  );
}

export default island(ProgramHero);
