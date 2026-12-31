import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { LineBeyond } from './LineBeyond.jsx';
import { LineGap } from './LineGap.jsx';
import { LineWay } from './LineWay.jsx';
import './line-night.css';

/* The photographs beside each step, by their place in the words: photos.js's names, and how this page frames them */
const ON_THE_WAY = [
  [['sadhana-still', '30% 40%']],
  [['seva-circle', '92% 55%'], ['satsang-hero', '46% 30%']],
  [['seva-tree', '78% 40%'], ['seva-serving', '50% 0%']],
];
const BEYOND = [
  [['sangha-bow', '66% 32%', 1.75]],
  [['folded-hands-close', '50% 40%']],
  [['glimpse-swayambhu', '50% 55%'], ['offering-hand', '78% 34%']],
];

/**
 * The heart of the page, one piece of night: the line one walks through the three steps (LineWay), the open night where it has stopped (LineGap), and the
 * line that comes to meet one from the other side (LineBeyond). Nothing says how wide the night between them is.
 */
export function LineNight({ path, guru, request, prayer }) {
  return (
    <Section id="path" surface="night" column={false} className="line-night">
      <SectionHead id="path" title={path.heading} intro={path.intro} align="center" className="line-night__head" />
      <LineWay steps={path.steps} mail={path.mail} photos={ON_THE_WAY} />
      <LineGap id="ready" {...guru} request={request} />
      <LineBeyond id="prayer" {...prayer} photos={BEYOND} />
    </Section>
  );
}
