import { useEffect, useRef, useState } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import { ViewerZoneContext } from '#lib/viewerZone.js';
import { OWN_ZONE, pageGroups, sectionGroups } from './choiceGroups.js';
import { DesignGuard } from './DesignGuard.jsx';
import { PICKED, STUDIES } from './designs.js';
import { useMenusShown } from './menusShown.js';
import { repainted } from './paintings.js';
import { priced } from './process/prices.js';
import { choose, join, useChoices, useSections } from './study.js';
import { StudyMenu } from './StudyMenu.jsx';
import { useGoneUnderHeader } from './useGoneUnderHeader.js';
import { useStayInSection } from './useStayInSection.js';
import './study-section.css';

/**
 * One section of a study page, in the design the address asks for, or the page's own, with its
 * menu of designs at its top right.
 * kind:            the section's kind
 * picked, design:   the kind's designs a page may name, each the props that make it, and this one's
 * content:          its content, the same for every design
 * page:             { theme, marks }: the page's own look
 */
export default function StudySection({ kind, picked, design, content, page }) {
  const choices = useChoices();
  const sections = useSections();
  const shown = useMenusShown();
  const rail = useRef(null);
  const [menu, setMenu] = useState(null);
  const gone = useGoneUnderHeader(menu);
  // The section stays as it was built; only its design changes
  const studied = STUDIES[kind] ?? {};
  const [section] = useState(() => ({ kind, id: content.id, design, designs: [...new Set([...Object.keys(picked), ...Object.keys(studied)])], content }));
  useEffect(() => join(section), [section]);

  const looks = pageGroups(choices, page);
  const groups = sectionGroups(choices, section, looks, sections);
  const name = groups[0].current;
  const [Design, look] = studied[name] ?? [PICKED[kind], picked[name]];
  const stay = useStayInSection(rail, name);

  const { theme, marks, shrine, daybreak, price, tz } = looks;
  const painted = repainted(kind, content, { theme: theme.current, shrine: shrine.current, daybreak: daybreak.current });
  const drawn = kind === 'process' ? priced(painted, price.current) : painted;
  return (
    <>
      {shown && groups.some((g) => g.options.length > 1) && (
        <div className="study-section" ref={rail}>
          <div className="study-section__menu" ref={setMenu} inert={gone} data-gone={gone || undefined}>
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
