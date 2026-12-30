import { byPlace, pressed } from '../find/inPlaces.js';
import { cx } from '#lib/cx.js';
import './pebble-topics.css';

/**
 * The pebble grown into the topics, as the search's pill has them (SearchFiltered, FilterDropdown): "Topics" to take the
 * choice off, then each place's name, said once between two strokes, and its topics in two columns in the alphabet's order, the
 * chosen one with the brush's stroke under it. On the pebble's own paper. A choice folds it.
 * It takes the place of the pebble's `subjects` (BarPebble `pages`).
 * What it is given: BarPebble.jsx
 */
export function PebbleTopics({ words, given, chosen, fold }) {
  const { index, choose } = given;
  const closing = (one) =>
    pressed(one, (e) => {
      chosen(() => one.link.onClick(e));
      fold(e.detail ? 'focus' : 'key');
    });
  const places = byPlace(index, words.places).map((place) => ({
    ...place,
    topics: [...place.topics].sort((a, b) => a.name.localeCompare(b.name)).map(closing),
  }));
  const isChosen = index.some((topic) => topic.open);
  return (
    <div className="pebble-subjects pebble-topics">
      <div className="pebble-subjects__places pebble-topics__places no-bar pebble__comes" data-scrolls>
        <button
          type="button"
          className="pebble-topics__all t-body-s"
          data-first=""
          disabled={!isChosen}
          onClick={(e) => {
            chosen(() => choose({ topic: null, tag: null }));
            fold(e.detail ? 'focus' : 'key');
          }}
        >
          {words.heads.topics}
        </button>
        {places.map(({ name, topics }) => (
          <section key={name} className="pebble-topics__group" aria-label={name}>
            <h3 className="pebble-topics__heading t-label" aria-hidden="true">
              {name}
            </h3>
            <ul className="pebble-topics__in">
              {topics.map((topic) => (
                <li key={topic.key}>
                  <a {...topic.link} className={cx('pebble-topics__topic t-body-s', topic.open && 'is-on')} aria-current={topic.open ? 'true' : undefined}>
                    <span className="pebble-topics__label">{topic.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
