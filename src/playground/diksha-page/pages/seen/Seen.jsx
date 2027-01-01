import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { SeenGaze } from './SeenGaze.jsx';
import './seen-night.css';

export const theme = 'grove';

export default function Seen({ words }) {
  const { prayer, know, guru, request } = words;
  return (
    <main>
      <div className="page-part"><Section id="prayer"><SectionHead id="prayer" title={prayer.heading} /><p>{prayer.items[0].text}</p></Section></div>
      <div className="page-part"><SeenGaze guru={guru} request={request} /></div>
      <div className="page-part"><Section id="know" surface="sand"><SectionHead id="know" title={know.heading} /><p>{know.items[0].text}</p></Section></div>
    </main>
  );
}
