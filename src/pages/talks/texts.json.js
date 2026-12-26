/* /talks/texts.json: the talks' summaries and questions (lib/talks/load.js), fetched when a list
   shows them or the search is first touched. */
import { getCollection } from 'astro:content';
import { textForSearch } from '#lib/talks/load.js';

export const GET = async () => Response.json(textForSearch(await getCollection('talks')));
