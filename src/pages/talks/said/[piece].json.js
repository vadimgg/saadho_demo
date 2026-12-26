/* /talks/said/<piece>.json: what is said in the talks, in pieces (lib/talks/saidPieces.js). Files like
   any other once the site is built; made as they are asked for in `make dev`.
   In the browser: makeSaid((name) => fetch(`/talks/said/${name}.json`).then((got) => got.json())) */
import { getCollection, getEntry } from 'astro:content';
import { transcriptsInOrder } from '#lib/talks/load.js';
import { saidPieces } from '#lib/talks/saidPieces.js';

export async function getStaticPaths() {
  const page = await getEntry('talksPage', 'talks');
  if (page && !page.data.features.said) return [];
  const pieces = saidPieces(transcriptsInOrder(await getCollection('talks'), await getCollection('transcripts')));
  return [...pieces].map(([piece, holds]) => ({ params: { piece }, props: { holds } }));
}

export const GET = ({ props }) => new Response(JSON.stringify(props.holds), { headers: { 'Content-Type': 'application/json' } });
