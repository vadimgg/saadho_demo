import { useEffect, useRef } from 'react';
import { BeadRow } from '#sections/parts/list/find/BeadRow.jsx';
import { linkWithin } from '#sections/parts/list/find/linkWithin.js';
import '#sections/parts/list/find/tags-beads.css';

/**
 * Under the search, only what a chosen topic has: its tags, on the small beads of dark glass the page has for its
 * subjects (BeadRow), the chosen one lit. With no topic open there is no row; it comes by light as one is chosen.
 * The topic is chosen in the search's pill (SearchFiltered), the language and the length on the count's line.
 * The head stays as it is with one chosen (stays).
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsOfTopic({ words, topics, search, choose }) {
  const open = topics.find((topic) => topic.open) ?? null;
  const linkOf = (subject) => linkWithin(subject, { q: search.q, choose });
  // The tags stay on the beads while the row goes by light, and are back at once if another topic opens
  const last = useRef(open);
  useEffect(() => {
    if (open) last.current = open;
  });
  const shown = open ?? last.current;

  return (
    // Its own top is where the first line of words would stand in the mist: the head measures by it
    <div className="tags-beads">
      {shown && (
        <BeadRow
          away={!open}
          beads={shown.tags.map((tag) => ({ key: tag.key, name: tag.name, link: linkOf(tag), isLit: tag.on, isPale: !tag.count }))}
          hasLast={false}
          every={words.subjects.every}
          takeOff={words.sentence.takeOff}
          onLetGo={linkOf(shown).onClick}
        />
      )}
    </div>
  );
}
TagsOfTopic.root = 'has-beads';
TagsOfTopic.stays = true;
TagsOfTopic.lit = '[data-lit] :is(.bead__name, .bead__word)';
