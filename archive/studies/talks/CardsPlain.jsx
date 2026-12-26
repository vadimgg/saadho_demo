import { TalkList } from '#components/talks/TalkList.jsx';
import { TalkRow } from '#components/talks/TalkRow.jsx';

/**
 * The list of talks, each a picture, a title and a line that lead to the talk's page.
 * talks: those on show, as lib/talks/load.js gives them
 * lead:  the first of them is the newest of all, and stands large
 */
export function CardsPlain({ talks, lead }) {
  return (
    <TalkList>
      {talks.map((talk, i) => (
        <TalkRow key={talk.id} talk={talk} large={lead && !i} soon={!i} />
      ))}
    </TalkList>
  );
}
