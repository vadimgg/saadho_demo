import { useState } from 'react';
import { Button } from '../../../components/Button.jsx';
import { Section } from '../../../components/program/Section.jsx';
import { SectionHead } from '../../../components/program/SectionHead.jsx';
import { FaqDialoguePairs } from './FaqDialoguePairs.jsx';
import './faq-dialogue-fold.css';

/**
 * The dialogue about one axis (FaqDialoguePairs), folded so it takes little room: each
 * question is a button that shows or hides its answer, beside it on a laptop and under it on
 * a phone, where the questions read down one edge with their beads in the margin. A bead
 * stands faint until its answer is open. The first starts open, so the section never reads
 * as a closed wall and shows at once that a question opens; several may be open together.
 * Under the head, one quiet control shows every answer, the beads told down the axis one
 * after another, or hides them all again. Same props as FaqPlain, with the control's words
 * (showAll, hideAll; programContent gives them).
 */
export function FaqDialogueFold({ id, eyebrow, title, items, showAll, hideAll }) {
  // The answers open, and the turn of each opened together, to tell them down the axis
  const [state, setState] = useState(() => ({ open: new Set([0]), turns: new Map() }));
  const { open, turns } = state;
  const allOpen = open.size === items.length;

  const toggle = (i) =>
    setState((s) => {
      const next = new Set(s.open);
      if (!next.delete(i)) next.add(i);
      return { open: next, turns: new Map() };
    });

  const toggleAll = () =>
    setState((s) => {
      if (s.open.size === items.length) return { open: new Set(), turns: new Map() };
      const closed = items.map((_, i) => i).filter((i) => !s.open.has(i));
      return { open: new Set(items.keys()), turns: new Map(closed.map((i, n) => [i, n])) };
    });

  return (
    <Section id={id} surface="sand" column={false} className="faq-dialogue-fold">
      <SectionHead id={id} eyebrow={eyebrow} title={title} align="center" />
      {items.length > 1 && showAll && hideAll && (
        <div className="faq-dialogue-fold__all">
          <Button
            variant="text"
            size="sm"
            faces={{ show: { label: showAll }, hide: { label: hideAll } }}
            face={allOpen ? 'hide' : 'show'}
            onClick={toggleAll}
          />
        </div>
      )}
      <FaqDialoguePairs items={items} shown={(i) => open.has(i)} turn={(i) => turns.get(i)} onToggle={toggle} />
    </Section>
  );
}
