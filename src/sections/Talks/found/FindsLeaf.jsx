import { useCallback, useState } from 'react';
import { CardLeaf } from './CardLeaf.jsx';
import { LeafBelow } from './LeafBelow.jsx';
import { FoundList } from './FoundList.jsx';
import { useSteady } from './useSteady.js';
import { useStillKeys } from './useStillKeys.js';
import './finds-leaf.css';
import './found-ink.css';

/**
 * What is found as the list's own cards: the film, the title, two lines of what was found, and "Details", which opens
 * all of it, each kind by itself (CardLeaf). Any number are open at once. Other words, or another kind, change the list
 * under one's hands: a talk that is still in it stays as it is, open or playing. Its props: README.md
 */
export function FindsLeaf({ talk, Card = LeafBelow, ...found }) {
  const { list, asked, kind } = useSteady(found.answer);
  const [open, setOpen] = useState(() => new Set());
  // One that has left the list comes back closed
  if (open.size) {
    const stay = list.filter(({ id }) => open.has(id));
    if (stay.length < open.size) setOpen(new Set(stay.map(({ id }) => id)));
  }
  const turn = useCallback((id) => setOpen((now) => (now.has(id) ? new Set([...now].filter((one) => one !== id)) : new Set(now).add(id))), []);
  const [playing, setPlaying] = useState(null);
  const onFilm = useCallback((id, on) => setPlaying((now) => (on ? id : now === id ? null : now)), []);
  const keyOf = useStillKeys(list, playing);
  return (
    <FoundList {...found} className="finds-leaf found-ink" quotes={list.some(({ places }) => places.some((place) => place.kind === 'said'))}>
      {list.map((hit) => (
        <Card key={keyOf(hit.id)} hit={hit} talk={talk(hit.id)} asked={asked} kind={kind} isOpen={open.has(hit.id)} turn={turn} onFilm={onFilm} />
      ))}
    </FoundList>
  );
}
// One more where they stand in threes
FindsLeaf.few = (wide) => (wide ? 9 : 8);

/** With the card of two faces, whose film draws back into its corner (a study's). */
export const FindsTurns = (found) => <FindsLeaf {...found} Card={CardLeaf} />;
FindsTurns.few = FindsLeaf.few;
