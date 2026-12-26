/* /talks/list.json: every talk, newest first, with what the list shows and the search begins with
   (lib/talks/load.js). The talks page is built with its first talks and fetches the rest from here. */
import { getCollection } from 'astro:content';
import { talksForPage } from '#lib/talks/load.js';

export const GET = async () => Response.json(talksForPage(await getCollection('talks')));
