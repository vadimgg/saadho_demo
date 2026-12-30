import { memo } from 'react';
import { FaceCard } from './FaceCard.jsx';
import { FaceRises } from './FaceRises.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { CardHead } from './CardHead.jsx';
import { useFace } from './useFace.js';
import { useWayOn } from './useWayOn.jsx';

/**
 * A talk among the others. Under its title stand the first two lines of what was asked in it, and "Read on": the same
 * lines rise to the top and go on, as the film draws back into its corner. The film plays, the small sign beside its own
 * leads into the theater, the title to the talk's page, the words tell what it is about: there is nothing else to press.
 * It is drawn again only for a talk, or a context, that is another: the list grows, and the page changes with each letter typed.
 */
export const CardDetails = memo(function CardDetails({ soon, ...props }) {
  const face = useFace(props);
  const { theater, ...given } = useWayOn(face);
  return (
    <FaceCard design="details" face={face} soon={soon} {...given}>
      <FaceRises face={face} shut={<FaceFirst face={face} />} tells={{ hasBegun: true, dated: false, subjects: false }}>
        <CardHead talk={face.talk} />
      </FaceRises>
      {theater}
    </FaceCard>
  );
});
