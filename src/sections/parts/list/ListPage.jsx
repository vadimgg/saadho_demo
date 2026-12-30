import { useEffect, useMemo, useRef } from 'react';
import { PhoneWords } from '#components/talks/PhoneWords.jsx';
import { SubjectList } from '#components/talks/SubjectList.jsx';
import { BarContext, ListContext, useListContext } from '#components/ListContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import { useFetched } from '#lib/useFetched.js';
import { Section } from '#sections/parts/Section.jsx';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { BarPebble } from './bar/BarPebble.jsx';
import { CloseTo } from './CloseTo.jsx';
import { FindDaybreak } from './find/FindDaybreak.jsx';
import { SearchRise } from './find/SearchRise.jsx';
import { TagsBeads } from './find/TagsBeads.jsx';
import { ListOrFound, useAnswered, useTurn } from './ListOrFound.jsx';
import { MoreRests } from './more/MoreRests.jsx';
import { useWay } from './more/useWay.js';
import { useFindsPlace } from './useFindsPlace.js';
import { useListTurn } from './useListTurn.js';
import { importFound, useListPage } from './useListPage.js';
import './list-page.css';

// If it can't be fetched, the words say so (Lost)
const loadFound = () => importFound().catch(() => ({ default: Lost }));
function Lost({ onAnswer }) {
  useEffect(() => onAnswer?.({ failed: true }), [onAnswer]);
  return <p role="status">{useListContext().words.search.failed}</p>;
}

/**
 * A page that is a list: a head that says what is on show and finds one of it (`Find`), the list under it, or
 * beside it (`Cards`), and at the foot every subject. The talks' page and the articles' are this (sections/Talks/TalksPage.jsx,
 * sections/Articles/ArticlesPage.jsx): each hands it its items, its words, its picture and what is only its own. What the comments of the
 * parts call a talk, or a film, is one item of the list.
 *
 * What a page says of itself:
 *   base, title, subject   its address, its name, and the subject it was built with, or null
 *   items     all there are, newest first, or null until they have come, each at least { id, title, published: '2023-06-21',
 *             topics, tags: keys, language: 'en' | 'hi' }, and `seconds` with the feature `length`
 *   built     what the page was built with, until `items` are there: { items, total, all, counts, times } (Talks/talks.js)
 *   topics, tags, first    the taxonomy's, and the subjects to offer first, by keys
 *   After     what stands under the list, in place of every subject (may be left out)
 *   words     its words, in the groups of content/site/talks.yaml;  features  what it has: { lang, length, save, said, resume }
 *   picture   its head's: { src, srcSet?, sizes?, alt?, tint, night: the dark over it };  look  a class with its colours (look.css)
 *   step, short    how many are shown at first and with each press; a list no longer than `short` has no years to go to
 *   loadSource()   brings what searches it: { wakeSearch({ items, topics, tags }), wakeTexts?(), textOf?(id), searchSaid?(words),
 *             makeReady?({ items, topics, tags, inFilms }) } (Talks/found/ready.js). It is called again and again: what it fetches is kept
 *   Still, hrefOf(item), stillOf?(item)   an item's small picture in the pill, { item }; its address, if it has one; its picture's
 *   and, if it has them: useTexts(built, needed), a hook that gives Map(id: the item with its texts) for a list that needs them; saved, the ids
 *   the reader keeps; last, { id, … }, what was left part way, and GoOn, which says so; ask, the form for a question
 *
 * How it looks:
 * Find:  the head's design, given the list to stand where it likes. It may say of itself what it asks of
 *        the page around it (find/README.md)
 * Tags, Search: the parts of a head that is made of them (find/README.md, "Its parts")
 * Cards: how the items stand in the list: { items, lead, cell }, `lead` when the first stands large (whatever is
 *        chosen), `cell` something of the head's own to stand among them. It may say of itself that it needs the summaries and questions
 *        (Cards.needsTexts), how many are enough at a time on a phone (Cards.phoneStep), and that the
 *        newest of all, large, says itself that it was left part way (Cards.saysGoOn): then it is given `goOn`,
 *        { from, done }, and the count's line doesn't show the same film again
 * More:  how one goes on through the list, given the items to draw where it likes (more/README.md)
 * Bar:   what stays at hand once the head has gone by (find/README.md, "The bar that stays")
 * Finds: how what a search finds is shown (found/README.md)
 * What each of them draws says which it is (data-part), for the studies.
 */
export function ListPage({
  Find = FindDaybreak, Tags = TagsBeads, Search = SearchRise,
  Cards, More = MoreRests, Bar = BarPebble, Finds, GoOn, After, ...content
}) {
  const { context, head, list: chosen, found } = useListPage(content, { Find, Tags, Cards, More, Bar });
  const { words } = context;
  const { answer, answered } = useAnswered(found?.q);
  const [Found, fetchFound] = useFetched(loadFound);
  const isAsked = Boolean(found);
  useEffect(() => {
    if (isAsked) fetchFound();
  }, [isAsked, fetchFound]);
  const place = useRef(null);
  const cards = useRef(null);
  const { fromBar } = head.search;
  const keep = useRef(null);
  // A search that begins in the bar keeps the list, whatever the head does with its own
  const keeps = Find.keepsList || fromBar;
  const turn = useTurn({ on: Find.takesTurns || Boolean(Bar.searches), q: found?.q, isAnswered: Boolean(answer), place, onTurn: () => keep.current() });
  // What is found is in sight: at once, or in a head that keeps the list, from its first answer on
  const finds = keeps ? turn.finds : Boolean(found);
  const keepFilm = useFindsPlace({ finds, fromBar, view: chosen.view, asked: answer?.asked, place, films: cards });
  useEffect(() => {
    keep.current = keepFilm;
  });
  const listTurn = useListTurn({
    on: Boolean(Tags.stays),
    now: { list: chosen, subject: head.subject, topic: head.topics.find((t) => t.open), saved: head.saved },
    place,
    films: cards,
  });
  const { list, subject, topic, saved } = listTurn.shown;
  const { items, total, narrowed } = list;
  const way = useWay(list, cards);
  // What was left part way stands over the list, unless it is the one right under it
  const isFirst = Boolean(Cards.saysGoOn && list.lead && head.goOn?.id === items[0]?.id);
  const goOn = isFirst ? null : head.goOn;
  const { from, done } = (isFirst && head.goOn) || {};
  // The same object while it says the same, so the card isn't drawn again (card/CardLead.jsx)
  const onFirst = useMemo(() => (done === undefined ? undefined : { from, done }), [from, done]);
  const bar = {
    Bar,
    head: { ...head, search: { ...head.search, finds, isBars: fromBar && !Find.takesBarSearch } },
    // A list that turns by itself goes by itself to where it begins
    way: { times: way.times, link: way.link, comesBySelf: More.comesBySelf, again: Tags.stays ? () => {} : way.again, all: list.all, toFinds: () => place.current.querySelector('.list-or-found__found article a')?.focus({ preventScroll: true }) },
    chosen: {
      subject: Boolean(head.subject || head.among || head.saved?.on),
      everything: () => head.choose({ topic: null, tag: null }),
      ways: head.ways.filter((way) => way.value).map(({ key, said }) => ({ key, said, off: () => head.choose({ [key]: null }) })),
      clear: chosen.clear,
    },
    reading: finds || More.saysTime ? null : { within: cards, items },
  };
  // How many there are is the head's to say, if it asks; that there are none is said here
  const unsaid = Find.saysCount && total > 0;
  const tally = total === 1 ? words.list.one : total ? say(words.list.count, { n: total }) : words.list.none;
  // Where more stands on the line with it, a phone has room for how many alone
  const crowded = total > 1 && (narrowed || saved);
  // Where the head stays, what is on show is read aloud here
  const named = Tags.stays && subject && total > 0 && say(total === 1 ? words.list.oneOn : words.list.countOn, { n: total, subject: subject.name });
  // Otherwise only that there are none is to be seen: the rest is read aloud, and the line holds what stands at its end
  const bare = total > 0;
  // …and is the way back to everything: a press on the lit subject does the same, but nothing says so to a finger.
  // The keyboard goes on to what the line says then, for the word itself is gone
  const said = useRef(null);
  const showAll = (e) => {
    chosen.clear();
    if (!e.detail) said.current.focus({ preventScroll: true });
  };

  // The list, with something of the head's own at the end of its first line, or among the items; or what
  // is found
  const results = found && (
    <div className="list-page__found" data-part="found">
      {Found && <Found {...found} Finds={Finds} tags={content.tags} loadSource={content.loadSource} ask={content.ask} onAnswer={Find.keepsList || Bar.searches ? answered : undefined} bare={Find.saysSubjects && !fromBar} />}
    </div>
  );
  const listed = (end, { cell } = {}) => (
    <>
      <div className={unsaid ? 'visually-hidden' : cx('list-page__count t-body-s', bare && 'list-page__count--bare')}>
        <span role="status" ref={said} tabIndex={-1} className={cx('list-page__tally', bare && 'visually-hidden')}>
          {named || tally}
        </span>
        {!unsaid && (
          <span className="list-page__end">
            {/* Before what stands there always, so that keeps its place as this comes and goes */}
            {narrowed && (
              <button type="button" className="list-page__clear" onClick={showAll}>
                <PhoneWords short={words.subjects.everything}>{words.list.everything}</PhoneWords>
              </button>
            )}
            {end}
          </span>
        )}
      </div>
      <div className="list-page__list" data-part="card" ref={cards} aria-busy={list.waiting || undefined}>
        {cell && !total ? (
          <Cards items={[]} cell={cell} />
        ) : (
          <More
            {...way}
            words={words}
            draw={(some) => {
              const begins = some[0] === items[0];
              return <Cards items={some} lead={list.lead && begins} cell={begins && cell} goOn={begins ? onFirst : undefined} />;
            }}
          />
        )}
      </div>
      {subject?.isTag && topic && !list.showMore && <CloseTo subject={subject} topic={topic} />}
    </>
  );
  const drawn = (...own) => {
    if (!Find.keepsList && !Bar.searches) return results ?? listed(...own);
    return (
      <ListOrFound
        list={listed(...own)}
        found={!keeps || found?.q.trim() ? results : null}
        finds={finds}
        fromBar={fromBar}
        turns={keeps && turn.answered !== turn.finds}
        listTurns={listTurn.turns}
        place={place}
      />
    );
  };

  // The head knows nothing of a search in the bar until what is found stands there: it is out of sight, and rests. Then
  // it has the words in its own field, if it says so
  const rests = fromBar && !(finds && Find.takesBarSearch);
  const ofHead = { ...head.search, ...(rests ? { q: null, finds: false, answered: false, answer: null } : { finds, answer, answered: turn.answered }) };

  return (
    <ListContext.Provider value={context}>
      <BarContext.Provider value={bar}>
        <div className="list-page" data-wide={Find.wide || undefined} data-stays={Tags.stays || undefined}>
          <Find {...head} search={ofHead} parts={{ Tags, Search }} list={drawn}>
            {drawn()}
          </Find>
          {goOn && !finds && <GoOn {...goOn} />}
          {After && !finds && <After />}
          {!After && !narrowed && !finds && (
            <Section id="every-subject" surface="sand" column={false} className="list-page__every">
              <h2 className="t-title" id={headingId('every-subject')}>{words.subjects.every}</h2>
              <SubjectList topics={head.topics} tagNames={!Find.tagLinks} tagLinks={Find.tagLinks} className="list-page__subjects" />
            </Section>
          )}
        </div>
      </BarContext.Provider>
    </ListContext.Provider>
  );
}
