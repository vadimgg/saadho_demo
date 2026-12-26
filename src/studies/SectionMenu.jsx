import { useRef, useState } from 'react';
import { useMenusShown } from './menusShown.js';
import { choose } from './study.js';
import { StudyMenu } from './StudyMenu.jsx';
import { useGoneUnderHeader } from './useGoneUnderHeader.js';
import { useStayInSection } from './useStayInSection.js';
import './study-section.css';

/**
 * A section's menu, or a part's (choiceGroups.js, sectionMenus), at the top right of what it is for,
 * which it lies over: under the header while that is on screen, and gone with it.
 */
export function SectionMenu({ name, groups }) {
  const shown = useMenusShown();
  const rail = useRef(null);
  const [menu, setMenu] = useState(null);
  const gone = useGoneUnderHeader(menu);
  const stay = useStayInSection(rail, groups[0].current);
  if (!shown || !groups.some((g) => g.options.length > 1)) return null;
  return (
    <div className="study-section" ref={rail}>
      <div className="study-section__menu" ref={setMenu} inert={gone} data-gone={gone || undefined}>
        <StudyMenu
          name={name}
          groups={groups}
          onChoose={(group, option) => {
            stay();
            choose(group, option);
          }}
        />
      </div>
    </div>
  );
}
