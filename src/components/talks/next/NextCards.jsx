import { arrives } from '#components/arrive/arrives.js';
import { PartRule } from '#components/talks/PartRule.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { CardBelow } from '#sections/Talks/card/CardBelow.jsx';
import { FullTalk } from './FullTalk.jsx';
import './next-cards.css';

/** What comes after a talk, the page's own way: a thin line of the brush that parts it from the talk, a small name, and the three as the list's own cards. Given: README.md */
export function NextCards({ next, fullTalk, words }) {
  return (
    <section className="next-cards" aria-labelledby="next">
      <PartRule />
      <h2 className="next-cards__name t-label" id="next" ref={arrives} data-yields>{words.talk.next}</h2>
      <TalkList className="next-cards__list">
        {next.map(({ talk }) => (
          <CardBelow key={talk.id} talk={talk} />
        ))}
      </TalkList>
      <div ref={arrives}>
        <FullTalk className="next-cards__onward" fullTalk={fullTalk} words={words} />
      </div>
    </section>
  );
}
