import { memo } from 'react';
import { FaceCard } from './FaceCard.jsx';
import { FaceRises } from './FaceRises.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { FaceTells } from './FaceTells.jsx';
import { CardHead } from './CardHead.jsx';
import { useFace } from './useFace.js';
import { useWayOn } from './useWayOn.jsx';
import './card-lead.css';

/**
 * The newest talk, where it stands large: CardDetails' elder sister. Where there is width for it, its words stand beside
 * the film. They rise to where the film began there too, the film goes to the same corner, and what comes after the
 * first words lies on the other half of the paper, as on two pages of an open book. Narrower, it is a card like the
 * others, with a larger title. Its way into the theater says its name.
 */
export const CardLead = memo(function CardLead({ soon, ...props }) {
  const face = useFace(props);
  const { theater, ...given } = useWayOn(face, { isNamed: true });
  return (
    <FaceCard design="lead" face={face} soon={soon} {...given}>
      <FaceRises face={face} shut={<FaceFirst face={face} />} tells={{ hasBegun: true, dated: false, subjects: false }}>
        <CardHead talk={face.talk} role="t-heading" />
      </FaceRises>
      <div className="card-lead__on" inert={!face.isOpen}>
        <FaceTells face={face} goesOn dated={false} subjects={false} ref={face.onward} />
      </div>
      {theater}
    </FaceCard>
  );
});
