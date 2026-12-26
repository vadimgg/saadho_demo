import { Chip } from '#components/Chip.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { say } from '#lib/talks/tell.js';
import './close-to.css';

/** After the last talk on a tag: the tags beside it, and all of the topic. subject, topic: find/README.md */
export function CloseTo({ subject, topic }) {
  const { list } = useTalksContext().words;
  return (
    <section className="close-to" aria-labelledby="close-to">
      <h2 className="t-heading" id="close-to">
        {say(list.closeTo, { subject: subject.name })}
      </h2>
      <div className="close-to__chips">
        {topic.tags
          .filter(({ key }) => key !== subject.key)
          .map(({ key, name, count, link }) => (
            <Chip key={key} {...link} count={count}>
              {name}
            </Chip>
          ))}
        <Chip {...topic.link} count={topic.count}>
          {say(list.allOf, { subject: topic.name })}
        </Chip>
      </div>
    </section>
  );
}
