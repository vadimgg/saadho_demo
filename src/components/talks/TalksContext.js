import { createContext, useContext } from 'react';

/**
 * What every piece of the talks' pages may need, however deep it stands:
 *   words, features   content/site/talks.yaml
 *   subject(key)      a topic or a tag as something to press: { key, name, count, on, link }
 *                     (src/sections/Talks/find/README.md)
 */
export const TalksContext = createContext(null);
export const useTalksContext = () => useContext(TalksContext);
