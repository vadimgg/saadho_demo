import { TalkList } from '#components/talks/TalkList.jsx';
import { CardBelow } from './card/CardBelow.jsx';
import './cards-below.css';

/**
 * The list of talks, each a card whose words open below its film (CardBelow.jsx).
 * items (the talks), cell, goOn: as every list of cards takes them (ListPage). A film left part way says so itself
 * goOn: { from, done } where the newest is the film left part way
 */
export function CardsBelow({ items: talks, cell, goOn }) {
  return (
    <TalkList className="cards-below" cell={cell}>
      {talks.map((talk, i) => (
        <CardBelow key={talk.id} talk={talk} goOn={i ? undefined : goOn} soon={!i} />
      ))}
    </TalkList>
  );
}
CardsBelow.needsTexts = true;
CardsBelow.allAlike = true;
CardsBelow.phoneStep = 8;
CardsBelow.saysGoOn = true;
