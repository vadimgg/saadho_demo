import { Ornament } from '../../../components/icons/Ornament.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import './verse-pothi.css';

/**
 * Verse on a pothi leaf: the poem written on a manuscript leaf laid on the sand, as a palm-leaf
 * pothi is, or a pecha in the Himalayan monasteries round Dharamshala (long loose leaves, the
 * text between two margins ruled off at its ends, a hole for the cord in each). A long sheet
 * the pale gold of a dried palm leaf, its ends rounded and its edges a little darker with age;
 * at each end a margin ruled off with a stroke of the brush, and in it the hole the cord passes
 * through, marked with a rudraksha bead. Centred between the margins, one line of the content
 * to a row in the voice of someone speaking (.t-statement-m), in couplets where the leaf lies
 * long: two lines close, then a breath, so the rhymes are heard in pairs, and a last line left
 * on its own closes the poem. The name is written under the lines between two dots, as a scribe
 * signs a leaf. On a phone the leaf turns upright: its margins at its head and foot. Still: a
 * leaf at rest. Same props as VersePlain.
 */
export function VersePothi({ id, eyebrow, title, lines, name }) {
  return (
    <Section id={id} surface="sand" column={false} className="verse-pothi">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <div className="verse-pothi__frame">
        <figure className="verse-pothi__leaf">
          {margin('start')}
          <div className="verse-pothi__text">
            <blockquote className="verse-pothi__lines">
              {lines.map((line, i) => (
                <p key={i} className="verse-pothi__line t-statement-m">
                  {line}
                </p>
              ))}
            </blockquote>
            {name && (
              <figcaption className="verse-pothi__name t-label">
                <Ornament className="verse-pothi__dot" name="dot" />
                <span className="verse-pothi__who">{name}</span>
                <Ornament className="verse-pothi__dot" name="dot" />
              </figcaption>
            )}
          </div>
          {margin('end')}
        </figure>
      </div>
    </Section>
  );
}

/** A margin at one end of the leaf: the cord's hole, marked with a bead, ruled off from the
    text with a stroke of the brush. */
function margin(end) {
  return (
    <span className={`verse-pothi__margin verse-pothi__margin--${end}`} aria-hidden="true">
      <span className="verse-pothi__hole">
        <Ornament className="verse-pothi__bead" name="bead" />
      </span>
      <span className="verse-pothi__rule">
        <Ornament className="verse-pothi__stroke" name="rule-l" stretch />
      </span>
    </span>
  );
}
