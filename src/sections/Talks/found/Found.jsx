import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { Button } from '#components/Button.jsx';
import { Chip } from '#components/Chip.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useMediaQuery } from '#lib/hooks.js';
import { KINDS } from '#lib/talks/places.js';
import { langOf, say } from '#lib/talks/tell.js';
import { Ways } from '../find/Ways.jsx';
import { useListGrown } from '../more/useListGrown.js';
import { FoundTalk } from './FoundTalk.jsx';
import { useFound } from './useFound.js';
import './found.css';

// Only where the feature "ask" is on
const FormButton = lazy(() => import('#forms/FormButton.jsx').then((m) => ({ default: m.FormButton })));

/** How many are shown at first (one more where they stand in threes), and how many "Show more talks" adds. */
const FIRST = 8;
const MORE = 12;
/** About how many letters are quoted of a text the words were found in: on a narrow screen three lines. */
const QUOTED = { narrow: 62, wide: 84 };

/**
 * What the search finds, as the words are typed: the subjects they lead to, and the talks, each once,
 * with the places it was found in: its title, its subject, its description, a question, or what is
 * said in the film. A row over them tells how many there are of each, and shows only those. Nothing
 * typed yet: words to begin with. Nothing found: the word that was perhaps meant, words to begin
 * with, and a question to Gurudev.
 * q:       the words;  kind: only what is found there (lib/talks/places.js), or null
 * talks:   every talk, null until they have come
 * chosen:  { topic, tag, among, language, length }: what the search stays in;  within: its name, or null
 * topics:  the taxonomy's;  first: the subjects to offer (find/README.md)
 * ask:     the form for a question, null without the feature
 * choose({ place }), type(words), everywhere(): show one kind; search for these instead; search every talk
 */
export default function Found({ q, ...rest }) {
  const { words } = useTalksContext();
  const asked = q.trim();
  if (!asked) {
    return (
      <Group name={words.search.begin}>
        <Subjects subjects={rest.first} />
      </Group>
    );
  }
  return <Results asked={asked} {...rest} />;
}

function Results({ asked, kind, talks, chosen, within, topics, first, ask, choose, type, everywhere }) {
  const { words, features, subject, wide } = useTalksContext();
  const few = wide ? FIRST + 1 : FIRST;
  // Other words, or another kind, begin again with the first few
  const of = `${kind}|${asked}`;
  const [opened, setOpened] = useState({ of, most: few });
  const most = opened.of === of ? opened.most : few;
  const answer = useFound(asked, { talks, topics, chosen, narrowed: Boolean(within), kind, most, inFilms: features.said });
  const byId = useMemo(() => new Map(talks?.map((talk) => [talk.id, talk])), [talks]);
  const quoted = useMediaQuery('(min-width: 700px)') ? QUOTED.wide : QUOTED.narrow;

  const list = useRef(null);
  const { older: more } = useListGrown(list, answer?.list?.length ?? 0);

  if (!answer) return null;
  if (answer.failed) return <p className="found__note" role="status">{words.search.failed}</p>;

  const { counts, total, beyond } = answer;
  const kinds = KINDS.filter((one) => counts[one]);
  const isSaid = answer.kind === 'said' || kinds.join() === 'said';
  const everyTalk = (
    <Button variant="tint" onClick={everywhere}>
      {words.search.everyTalk}
    </Button>
  );
  if (!counts.all) {
    return (
      <div className="found__nothing arrive">
        <h2 className="t-heading" role="status">
          {beyond > 0 ? say(words.search.nothingIn, { words: answer.asked, subject: within }) : say(words.search.nothing, { words: answer.asked })}
        </h2>
        {beyond > 0 ? (
          <>
            <p>{beyond === 1 ? words.search.elsewhereOne : say(words.search.elsewhere, { n: beyond })}</p>
            {everyTalk}
          </>
        ) : (
          <>
            <p>{words.search.tryOne}</p>
            {answer.near && (
              <>
                <h3 className="t-label">{words.search.meant}</h3>
                <div className="found__chips">
                  <Chip lang={langOf(answer.near)} onClick={() => type(answer.near)}>
                    {answer.near}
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
    );
  }
  return (
    <>
      <p className="visually-hidden" role="status">
        {`${words.search.talks}: ${counts.all}. ${kinds.map((one) => `${words.found.kinds[one]}: ${counts[one]}`).join('. ')}`}
      </p>
      {!within && answer.subjects.length > 0 && (
        <Group name={words.search.subjects}>
          <Subjects subjects={answer.subjects.slice(0, 6).map(({ key }) => subject(key))} counted />
        </Group>
      )}
      <Group name={words.search.talks} count={kinds.length > 1 ? undefined : counts.all}>
        {kinds.length > 1 && (
          <div className="found__kinds">
            <Ways
              quiet
              ways={[{ key: 'place', name: words.found.only, value: answer.kind, options: [{ value: null, label: words.found.all, count: counts.all }, ...kinds.map((one) => ({ value: one, label: words.found.kinds[one], count: counts[one] }))] }]}
              choose={choose}
            />
          </div>
        )}
        {isSaid && <p className="found__note t-meta">{words.search.saidNote}</p>}
        <div ref={list}>
          <TalkList>
            {answer.list.map((hit) => (
              <FoundTalk key={hit.id} hit={hit} talk={byId.get(hit.id)} asked={answer.asked} most={quoted} />
            ))}
          </TalkList>
        </div>
        {!isSaid && answer.list.some(({ places }) => places[0].kind === 'said') && <p className="found__note t-meta">{words.search.saidNote}</p>}
        {answer.list.length < total && (
          <MoreLink
            className="found__all"
            label={words.list.more}
            onClick={() => {
              more();
              setOpened({ of, most: most + MORE });
            }}
          />
        )}
      </Group>
      {beyond > 0 && (
        <div className="found__beyond">
          {everyTalk}
          <span className="t-meta">{say(words.search.beyond, { n: beyond, subject: within })}</span>
        </div>
      )}
    </>
  );
}

const Group = ({ name, count, children }) => (
  <section className="found arrive">
    <h2 className="found__name t-label">
      {name}
      {count !== undefined && <span className="found__count t-meta">{count}</span>}
    </h2>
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
