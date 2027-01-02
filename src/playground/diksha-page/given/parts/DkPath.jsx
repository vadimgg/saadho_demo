import { ProcessLine } from '#sections/Process/ProcessLine.jsx';
import '#components/rich-text.css';
import './dk-path.css';

/** A step's words, and its link on a line of its own under them. */
const withLink = (text, link) => (
  <>
    {text}
    {link && <a className="rich-text__link dk-path__link" href={link.href}>{link.label}</a>}
  </>
);

/**
 * The path of preparation, `id="path"` (the first button leads here): the site's ProcessLine, three steps in a row, each with its link and the third with the
 * address of the programs' office.
 *
 * words:    words.path
 * drawings: its marks: 'petals' (a flower opening along a fine thread), 'seed-to-lotus', or nothing for the plain beads and the flame
 * markers:  false leaves the words without marks and line (ProcessLine); stacked: as ProcessLine has it
 * backdrop: a painting laid behind the section (misty-mountains, as the site's pictures are), shown where `ground` is true
 * ground:   true draws the backdrop as the section's painted ground
 */
export function DkPath({ words, drawings, markers, stacked, backdrop, ground = Boolean(backdrop) }) {
  const { heading, intro, steps, mail } = words;
  const last = steps.length - 1;
  return (
    <ProcessLine
      id="path"
      title={heading}
      intro={intro}
      steps={steps.map(({ step, title, text, link }, i) => ({ label: step, title, text: withLink(text, link ?? (i === last ? mail : undefined)) }))}
      drawings={drawings}
      markers={markers}
      stacked={stacked}
      backdrop={backdrop}
      ground={ground}
      className="dk-path"
    />
  );
}
