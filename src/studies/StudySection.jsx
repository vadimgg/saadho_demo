import { useEffect, useRef, useState } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import { ViewerZoneContext } from '#lib/viewerZone.js';
import { OWN_ZONE, pageGroups, sectionGroups } from './choiceGroups.js';
import { DesignGuard } from './DesignGuard.jsx';
import { PICKED, STUDIES } from './designs.js';
import { useMenusShown } from './menusShown.js';
import { repainted } from './paintings.js';
import { choose, join, useChoices, useSections } from './study.js';
import { StudyMenu } from './StudyMenu.jsx';
import { useStayInSection } from './useStayInSection.js';
import './study-section.css';

/**
 * One section of a study page, in the design the address asks for, or the page's own, with its
 * menu of designs at its top right.
 * kind, at:         the section's kind, and its place on the page
 * picked, design:   the kind's designs a page may name, each the props that make it, and this one's
 * content:          its content, the same for every design
 * page:             { theme, marks }: the page's own look
 */
export default function StudySection({ kind, at, picked, design, content, page }) {
  const choices = useChoices();
  const sections = useSections();
  const shown = useMenusShown();
  const rail = useRef(null);
  const studied = STUDIES[kind] ?? {};
  // The section stays as it was built; only its design changes
  const [section] = useState(() => ({ kind, at, id: content.id, design, designs: [...new Set([...Object.keys(picked), ...Object.keys(studied)])], content }));
  useEffect(() => join(section), [section]);

  const looks = pageGroups(choices, page);
  const groups = sectionGroups(choices, section, looks, sections);
  const name = groups[0].current;
  const [Design, look] = studied[name] ?? [PICKED[kind], picked[name]];
  const stay = useStayInSection(rail, name);

  const { theme, marks, shrine, daybreak, tz } = looks;
  const drawn = repainted(kind, content, { theme: theme.current, shrine: shrine.current, daybreak: daybreak.current });
  return (
    <>
      {shown && groups.some((g) => g.options.length > 1) && (
        <div className="study-section" ref={rail}>
          <div className="study-section__menu">
            <StudyMenu
              name={kind}
              groups={groups}
              onChoose={(group, option) => {
                stay();
                choose(group, option);
              }}
            />
          </div>
        </div>
      )}
      <MarkSetContext.Provider value={marks.current}>
        <ViewerZoneContext.Provider value={tz.current === OWN_ZONE ? null : tz.current}>
          {/* Drawn anew with each design, as the page would draw it */}
          <DesignGuard key={name} name={name}>
            <Design {...drawn} {...look} />
          </DesignGuard>
        </ViewerZoneContext.Provider>
      </MarkSetContext.Provider>
    </>
  );
}
