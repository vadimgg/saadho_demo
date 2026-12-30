import { useEffect, useMemo } from 'react';
import { placeIn, useKept } from '#components/talks/kept.js';
import { AskGurudev } from '#components/talks/AskGurudev.jsx';
import { TalkStill, stillOf } from '#components/talks/TalkStill.jsx';
import { prepareTheater } from '#components/talks/theater/useTheater.jsx';
import { watchTheWayOver } from '#components/talks/wayOver.js';
import { fetched } from '#lib/fetched.js';
import { island } from '#lib/island.jsx';
import { BarTopics } from '#sections/parts/list/bar/BarTopics.jsx';
import { SearchOneBox } from '#sections/parts/list/find/SearchOneBox.jsx';
import { TagsOfTopic } from '#sections/parts/list/find/TagsOfTopic.jsx';
import { MoreYears } from '#sections/parts/list/more/MoreYears.jsx';
import { ListPage } from '#sections/parts/list/ListPage.jsx';
import { CardsBelow } from './CardsBelow.jsx';
import { FindsLeaf } from './found/FindsLeaf.jsx';
import { GoOn } from './GoOn.jsx';
import { useAllTalks, useTexts } from './useTalksData.js';

/**
 * The talks: a page that is a list (parts/list/ListPage.jsx), and what is only a talk's: they are fetched as the page wakes, this device
 * keeps some and knows which was left part way, and the search hears what is said in them.
 * Its designs are ListPage's; the rest is the content (talks.js). Its head has the search's pill with every subject as a
 * sheet of the five places (SearchOneBox), the tags of the open subject on beads under it (TagsOfTopic), and the bar that stays has the
 * subjects alone (BarTopics); the language and the length are at the count's line. Older talks come at the press of a
 * plain button (MoreYears).
 */
export function TalksPage({ Cards = CardsBelow, Finds = FindsLeaf, Tags = TagsOfTopic, Search = SearchOneBox, Bar = BarTopics, More = MoreYears, ...content }) {
  const talks = useAllTalks();
  const saved = useKept((kept) => kept.saved);
  const last = useLast(talks);
  useEffect(watchTheWayOver, []);
  const canRead = content.words.features.read;
  useEffect(() => canRead ? prepareTheater() : undefined, [canRead]);
  const { talk } = content.words;
  const After = useMemo(() => (content.ask ? () => <AskGurudev words={talk} form={content.ask} className="container" /> : Nothing), [content.ask, talk]);
  return <ListPage After={After} items={talks} features={content.words.features} {...{ Cards, Finds, Tags, Search, Bar, More, GoOn, saved, last, useTexts, loadSource, Still, hrefOf, stillOf }} {...content} />;
}

export default island(TalksPage);

// Without the feature "ask" the list simply ends
const Nothing = () => null;

const hrefOf = ({ id }) => `/talks/${id}`;
const Still = ({ item }) => <TalkStill talk={item} soon />;

/** What the search needs is on its way at once, and not only when its script has come. */
const loadSource = () => {
  ['/talks/subjects.json', '/talks/texts.json'].forEach((address) => fetched(address).catch(() => {}));
  return import('./found/ready.js');
};

/** The talk that was left part way on this device: { id, talk, from, done }, or null. */
function useLast(talks) {
  const id = useKept((kept) => kept.last);
  const second = useKept((kept) => kept.at[kept.last]);
  const talk = second && talks?.find((one) => one.id === id);
  return talk ? { id, talk, ...placeIn({ at: { [id]: second } }, talk) } : null;
}
