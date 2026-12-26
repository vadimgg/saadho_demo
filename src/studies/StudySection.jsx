import { useEffect, useState } from 'react';
import { MarkSetContext } from '#components/icons/markSets.js';
import { ViewerZoneContext } from '#lib/viewerZone.js';
import { OWN_ZONE, pageGroups, sectionMenus } from './choiceGroups.js';
import { DesignGuard } from './DesignGuard.jsx';
import { PICKED, STUDIES } from './designs.js';
import { redrawn } from './night/icons.js';
import { repainted } from './paintings.js';
import { priced } from './process/prices.js';
import { SectionMenu } from './SectionMenu.jsx';
import { join, useChoices, useSections } from './study.js';

/** Every name a part's design may have: the picked ones, then those under study. */
const namesOf = (picked, studied = {}) => [...new Set([...Object.keys(picked), ...Object.keys(studied)])];

/**
 * One section of a study page, in the design the address asks for, or the page's own, with its
 * menu of designs at its top right.
 * kind:            the section's kind
 * picked, design:   the kind's designs a page may name, each the props that make it, and this one's.
 *                   Of a section of several parts, both by part: the section is one component, each
 *                   part's look is props to it, and it places each part's menu itself (`tools`)
 * content:          its content, the same for every design
 * page:             { theme, marks }: the page's own look
 */
export default function StudySection({ kind, picked, design, content, page }) {
  const choices = useChoices();
  const sections = useSections();
  const studied = STUDIES[kind] ?? {};
  const inParts = typeof design === 'object';
  // The section stays as it was built; only its design changes
  const [section] = useState(() => ({
    kind,
    id: content.id,
    design,
    designs: inParts ? Object.fromEntries(Object.keys(picked).map((part) => [part, namesOf(picked[part], studied[part])])) : namesOf(picked, studied),
    content,
  }));
  useEffect(() => join(section), [section]);

  const looks = pageGroups(choices, page);
  const menus = sectionMenus(choices, section, looks, sections);
  const names = menus.map((menu) => menu.groups[0].current);
  const drawnMenus = menus.map((menu) => <SectionMenu key={menu.name} {...menu} />);
  let Design = PICKED[kind];
  let look;
  if (inParts) {
    look = Object.assign({}, ...menus.map(({ part }, i) => studied[part]?.[names[i]] ?? picked[part][names[i]]));
    look.tools = Object.fromEntries(menus.map(({ part }, i) => [part, drawnMenus[i]]));
  } else {
    [Design, look] = studied[names[0]] ?? [Design, picked[names[0]]];
  }

  const { theme, marks, shrine, daybreak, price, tz } = looks;
  const painted = repainted(kind, content, { theme: theme.current, shrine: shrine.current, daybreak: daybreak.current });
  const redrew = redrawn(kind, painted, menus[0].groups);
  const drawn = kind === 'process' ? priced(redrew, price.current) : redrew;
  const name = names.join(', ');
  return (
    <>
      {!inParts && drawnMenus}
      <MarkSetContext.Provider value={marks.current}>
        <ViewerZoneContext.Provider value={tz.current === OWN_ZONE ? null : tz.current}>
          {/* Drawn anew with each design, as the page would draw it; of a section in parts, only the
              part that changes, so what was chosen and opened on it stays */}
          <DesignGuard key={inParts ? kind : name} name={name}>
            <Design {...drawn} {...look} />
          </DesignGuard>
        </ViewerZoneContext.Provider>
      </MarkSetContext.Provider>
    </>
  );
}
