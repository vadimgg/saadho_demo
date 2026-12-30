import { useListContext } from '#components/ListContext.js';
import { BarPebble } from './BarPebble.jsx';
import { PebbleTopics } from './PebbleTopics.jsx';

/**
 * The page's own pebble (what stays at hand once the head has gone by), with the topics as the search's pill has them: under
 * each place's name, in two columns, in the alphabet's order. Only the page of its `subjects` is another (BarPebble `pages`).
 * It has the topics alone: no year and no language or length (they are at the count's line). To go with the search `filtered` and the tags `topic`.
 */
export function BarTopics(props) {
  const { words } = useListContext();
  // Where no subject is chosen it says "Subjects", not "Every subject"
  return <BarPebble {...props} pages={{ subjects: PebbleTopics }} lacks={['years', 'ways']} subjectsWord={words.heads.topics} />;
}
// What the page asks of its bar is the pebble's own
BarTopics.opensYears = BarPebble.opensYears;
BarTopics.searches = BarPebble.searches;
BarTopics.takes = BarPebble.takes;
