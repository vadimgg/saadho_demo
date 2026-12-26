/* /talks/subjects.json: the tags with the everyday words that lead to them (`also` in taxonomy.yaml),
   for the search. The page itself has only their names. */
import { getEntry } from 'astro:content';

export const GET = async () => Response.json((await getEntry('taxonomy', 'taxonomy')).data.tags.map(({ key, name, also }) => ({ key, name, also })));
