import { EveryWord } from './EveryWord.jsx';
import './tags-places.css';

/**
 * The way to subjects from the head: five places in the mist, each a door to several (usePlaces.js).
 * On a phone "Every subject" stands with them.
 * What it is given: README.md, "Its parts".
 */
export function TagsPlaces({ words, places, openAll }) {
  return (
    <ul className="tags-places">
      {places.map((place) => (
        <li key={place.name}>
          <button type="button" className="tags-places__place" onClick={place.open} data-opens={place.name}>
            <span className="tags-places__name t-statement-m">{place.name}</span>
            <span className="tags-places__hint t-body-s">{place.hint}</span>
          </button>
        </li>
      ))}
      <li className="tags-places__last">
        <EveryWord words={words} onClick={openAll} />
      </li>
    </ul>
  );
}
TagsPlaces.saysEvery = true;
