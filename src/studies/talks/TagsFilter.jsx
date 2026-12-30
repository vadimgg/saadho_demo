import { PlainWay } from '#sections/parts/list/find/PlainWay.jsx';
import { TagsTopics } from './TagsTopics.jsx';
import './tags-filter.css';

/**
 * The whole filter in one place under the search, as rows with their names: the language (English, हिन्दी),
 * the topics, the tags of the open topic, and the length of the talk. The search stays its own, as it is.
 * The head stays as it is with one chosen (stays), so every row says what is chosen as it is. What is
 * chosen of the language and the length is taken off by pressing it again. The count's line leaves
 * its own "language, length" word out (tags-filter.css): they are here.
 * What it is given: src/sections/parts/list/find/README.md, "Its parts".
 */
export function TagsFilter(props) {
  const { ways, choose } = props;
  const way = (key) => ways.find((one) => one.key === key);
  const language = way('language');
  const length = way('length');
  return (
    <div className="tags-filter">
      {language && <PlainWay way={language} choose={choose} />}
      <TagsTopics {...props} named />
      {length && <PlainWay way={length} choose={choose} />}
    </div>
  );
}
TagsFilter.root = 'has-filter';
TagsFilter.stays = true;
