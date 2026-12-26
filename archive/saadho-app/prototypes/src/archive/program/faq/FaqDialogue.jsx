import { useCallback, useRef, useState } from 'react';
import { useFocusCount } from '../../../lib/hooks.js';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { FaqDialoguePairs } from './FaqDialoguePairs.jsx';

// Where a question counts as asked: low on the screen, so its answer has been given by the
// time the reader's eye comes down to it
const ASK_LINE = 0.85;

/**
 * The questions as a dialogue held about one axis (FaqDialoguePairs), every answer in view,
 * so nothing has to be opened and no answer can be taken for another's. On a phone each pair
 * is centred under its bead, with room between one pair and the next. As each pair comes up
 * the screen its bead is put down and, a breath later, its answer is given; pairs that arrive
 * together (a jump to the section) are given one after another, as beads are told. Once
 * given, an answer stays. Same props as FaqPlain.
 */
export function FaqDialogue({ id, eyebrow, title, items }) {
  const pairs = useRef([]);
  const line = useCallback(() => window.innerHeight * ASK_LINE, []);
  const asked = useFocusCount(pairs, line);
  // How many have been answered, and how many had been before the last of them arrived, so
  // the newly arrived can be told in turn. Going back up the page takes nothing away.
  const [given, setGiven] = useState({ count: 0, from: 0 });
  if (asked > given.count) setGiven({ count: asked, from: given.count });
  return (
    <Section id={id} surface="sand" column={false}>
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      <FaqDialoguePairs
        items={items}
        pairRefs={pairs}
        shown={(i) => i < given.count}
        turn={(i) => (i < given.count && i >= given.from ? i - given.from : undefined)}
      />
    </Section>
  );
}
