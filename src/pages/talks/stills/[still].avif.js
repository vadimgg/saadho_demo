/* /talks/stills/<slug>.avif, and <slug>-square.avif: the pictures of the talks (assets/talks), at an
   address that can be told from the talk's own, so the list of a thousand talks needn't name two
   thousand files. */
import { readdirSync, readFileSync } from 'node:fs';

const FOLDER = './assets/talks';

export const getStaticPaths = () =>
  readdirSync(FOLDER)
    .filter((file) => file.endsWith('.avif'))
    .map((file) => ({ params: { still: file.slice(0, -'.avif'.length) } }));

export const GET = ({ params }) => new Response(readFileSync(`${FOLDER}/${params.still}.avif`), { headers: { 'Content-Type': 'image/avif' } });
