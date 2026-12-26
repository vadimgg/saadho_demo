import { Suspense, lazy, useDeferredValue, useMemo, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { Chip } from '#components/Chip.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { passes } from '#lib/talks/filters.js';
import { langOf, say } from '#lib/talks/tell.js';
import { useFirstNew } from '../useFirstNew.js';
import { FoundTalk, SaidLine } from './FoundLines.jsx';
import { useSaid, useSearch } from './useFound.js';
import './found.css';

// Only where the feature "ask" is on
const FormButton = lazy(() => import('#forms/FormButton.jsx').then((m) => ({ default: m.FormButton })));

/** How many are shown before "All of them" is pressed; of what is said, how many a press adds at the most. */
const TALKS = 6;
const SAID = 3;
const MORE_SAID = 30;

/**
 * What the search finds, as the words are typed: the subjects they lead to, the talks, and where
 * they are said in the others. Nothing typed yet: words to begin with. Nothing found: the word that
 * was perhaps meant, words to begin with, and a question to Gurudev.
 * q:       the words
 * talks:   every talk, null until they have come
 * chosen:  { topic, tag, among, language, length }: what the search stays in;  within: its name, or null
 * topics:  the taxonomy's;  first: the subjects to offer (find/README.md)
 * ask:     the form for a question, null without the feature
 * type(words), everywhere(): search for these instead; search every talk
 */
export default function Found({ q, ...rest }) {
  const { words } = useTalksContext();
  const asked = useDeferredValue(q.trim());
  if (!asked) {
    return (
      <Group name={words.search.begin}>
        <Subjects subjects={rest.first} />
      </Group>
    );
  }
  return <Results asked={asked} {...rest} />;
}

const none = new Set();
const idsOf = (talks) => new Set(talks.map(({ id }) => id));

function Results({ asked, talks, chosen, within, topics, first, ask, type, everywhere }) {
  const { words, features, subject } = useTalksContext();
  const search = useSearch(asked, topics);
  const ready = search.state === 'ready' && talks;
  // Another word begins again, with the first few
  const [opened, setOpened] = useState({ asked, talks: TALKS, said: SAID });
  const most = opened.asked === asked ? opened : { asked, talks: TALKS, said: SAID };

  const byId = useMemo(() => new Map(talks?.map((talk) => [talk.id, talk])), [talks]);
  const found = useMemo(() => ready && search.find(asked, chosen), [ready, search, asked, chosen]);
  // Where it is said: in the talks that aren't found already
  const among = useMemo(() => {
    if (!found) return null;
    const has = idsOf(found.talks);
    return idsOf(talks.filter((talk) => passes(talk, chosen) && !has.has(talk.id)));
  }, [found, talks, chosen]);
  const said = useSaid(asked, { on: features.said, among, count: most.said });
  // And in every talk, when it stays in some of them
  const wider = useMemo(() => {
    if (!ready || !within) return { count: 0, among: none };
    const has = idsOf(search.find(asked).talks);
    return { count: has.size, among: idsOf(talks.filter(({ id }) => !has.has(id))) };
  }, [ready, within, search, asked, talks]);
  const saidWider = useSaid(asked, { on: features.said && Boolean(within), among: wider.among, count: 0 });

  const list = useRef(null);
  const lines = useRef(null);
  const shown = found ? found.talks.slice(0, most.talks) : [];
  const moreTalks = useFirstNew(list, shown.length);
  const moreSaid = useFirstNew(lines, said.talks.length);

  if (search.state === 'failed') return <p className="found__note" role="status">{words.search.failed}</p>;
  if (!found) return null;

  const count = found.talks.length + said.count;
  const beyond = within && saidWider.done && said.done ? wider.count + saidWider.count - count : 0;
  const nothing = !count && said.done && saidWider.done;
  const everyTalk = (
    <Button variant="tint" onClick={everywhere}>
      {words.search.everyTalk}
    </Button>
  );
  return (
    <>
      <p className="visually-hidden" role="status">
        {said.done && !nothing && [[words.search.talks, found.talks.length], features.said && [words.search.said, said.count]].filter(Boolean).map((of) => of.join(': ')).join('. ')}
      </p>
      {!within && found.subjects.length > 0 && (
        <Group name={words.search.subjects}>
          <Subjects subjects={found.subjects.slice(0, 6).map(({ key }) => subject(key))} counted />
        </Group>
      )}
      {shown.length > 0 && (
        <Group name={words.search.talks} count={found.talks.length}>
          <div ref={list}>
            <TalkList>
              {shown.map((hit) => (
                <FoundTalk key={hit.id} hit={hit} talk={byId.get(hit.id)} text={search.textOf(hit.id)} />
              ))}
            </TalkList>
          </div>
          {shown.length < found.talks.length && (
            <MoreLink
              className="found__all"
              label={say(words.search.allTalks, { n: found.talks.length })}
              onClick={() => {
                moreTalks();
                setOpened({ ...most, talks: Infinity });
              }}
            />
          )}
        </Group>
      )}
      {said.talks.length > 0 && (
        <Group name={words.search.said} count={said.count} note={words.search.saidNote}>
          <div ref={lines}>
            {said.talks.map((hit) => (
              <SaidLine key={hit.id} hit={hit} talk={byId.get(hit.id)} asked={asked} />
            ))}
          </div>
          {said.talks.length < said.count && (
            <MoreLink
              className="found__all"
              label={said.count > said.talks.length + MORE_SAID ? words.list.more : say(words.search.allSaid, { n: said.count })}
              onClick={() => {
                moreSaid();
                setOpened({ ...most, said: said.talks.length + MORE_SAID });
              }}
            />
          )}
        </Group>
      )}
      {beyond > 0 && count > 0 && (
        <div className="found__beyond">
          {everyTalk}
          <span className="t-meta">{say(words.search.beyond, { n: beyond, subject: within })}</span>
        </div>
      )}
      {nothing && (
        <div className="found__nothing arrive">
          <h2 className="t-heading" role="status">
            {beyond > 0 ? say(words.search.nothingIn, { words: asked, subject: within }) : say(words.search.nothing, { words: asked })}
          </h2>
          {beyond > 0 ? (
            <>
              <p>{beyond === 1 ? words.search.elsewhereOne : say(words.search.elsewhere, { n: beyond })}</p>
              {everyTalk}
            </>
          ) : (
            <>
              <p>{words.search.tryOne}</p>
              {found.near && (
                <>
                  <h3 className="t-label">{words.search.meant}</h3>
                  <div className="found__chips">
                    <Chip lang={langOf(found.near)} onClick={() => type(found.near)}>
                      {found.near}
                    </Chip>
                  </div>
                </>
              )}
              <h3 className="t-label">{words.search.orBegin}</h3>
              <Subjects subjects={first} />
              {ask && (
                <div className="found__ask">
                  <Suspense>
                    <FormButton form={ask} label={words.talk.ask} />
                  </Suspense>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}

const Group = ({ name, count, note, children }) => (
  <section className="found arrive">
    <h2 className="found__name t-label">
      {name}
      {count !== undefined && <span className="found__count t-meta">{count}</span>}
    </h2>
    {note && <p className="found__note t-meta">{note}</p>}
    {children}
  </section>
);

const Subjects = ({ subjects, counted }) => (
  <div className="found__chips">
    {subjects.map(({ key, name, count, link }) => (
      <Chip key={key} {...link} count={counted ? count : undefined}>
        {name}
      </Chip>
    ))}
  </div>
);
