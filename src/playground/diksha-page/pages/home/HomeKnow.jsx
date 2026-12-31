import { MoreLink } from '#components/MoreLink.jsx';
import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import './home-know.css';

/** Important to Know: the three facts of the first screen with their sentences, in the columns the program pages have for steps, without a line or marks. */
export function HomeKnow({ id, heading, items, link }) {
  return <ProcessLine id={id} title={heading} steps={items} markers={false} stacked="centred" note={<MoreLink {...link} />} className="home-know" />;
}
