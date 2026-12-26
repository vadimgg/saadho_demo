import { useEffect } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import { ViewerZoneContext, isZone } from '#lib/viewerZone.js';
import { PICKED, STUDIES } from './designs.js';
import { DAYBREAKS, SHRINES, repainted } from './paintings.js';
import { MARK_SET_NAMES, THEMES, chosen, join, useChoices } from './study.js';

/**
 * One section of a study page, in the design the address asks for, or the page's own.
 * kind, at:         the section's kind, and its place on the page
 * picked, design:   the kind's designs a page may name, each the props that make it, and this one's
 * content:          its content, the same for every design
 * page:             { theme, marks }: the page's own look
 */
export default function StudySection({ kind, at, picked, design, content, page }) {
  const choices = useChoices();
  const studied = STUDIES[kind] ?? {};
  const name = chosen(choices, kind, [...Object.keys(picked), ...Object.keys(studied)], design);
  const [Design, look] = studied[name] ?? [PICKED[kind], picked[name]];
  const zone = choices.get('tz');

  useEffect(
    () => join({ kind, at, id: content.id, design, designs: [...Object.keys(picked), ...Object.keys(studied)], content }),
    // The section stays as it was built; only its design changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const shown = repainted(kind, content, {
    theme: chosen(choices, 'theme', THEMES, page.theme),
    shrine: chosen(choices, 'shrine', SHRINES, SHRINES[0]),
    daybreak: chosen(choices, 'daybreak', DAYBREAKS, DAYBREAKS[0]),
  });
  return (
    <MarkSetContext.Provider value={chosen(choices, 'marks', MARK_SET_NAMES, page.marks)}>
      <ViewerZoneContext.Provider value={isZone(zone) ? zone : null}>
        {/* Drawn anew with each design, as the page would draw it */}
        <Design key={name} {...shown} {...look} />
      </ViewerZoneContext.Provider>
    </MarkSetContext.Provider>
  );
}
