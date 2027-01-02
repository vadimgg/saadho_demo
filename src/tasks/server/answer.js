import { sep } from 'node:path';
import { MOST_PICTURE, NO_PICTURE, TOO_LARGE } from '../pictureRules.js';
import { CHANGED } from '../waits.js';
import { tasksIn } from './files.js';
import { tasksFolder } from './folder.js';
import { looksIn } from './looks.js';
import { partsKnown } from './parts.js';
import { ratingsIn } from './ratings.js';
import { Refused } from './writing.js';

/*
  The board's own small address on the dev server, /tasks/api: the page reads the tasks here, and what is pressed or written
  there is brought to their files (files.js). astro.config.mjs puts it in `make dev` only.

    GET  /tasks/api/all              every task
    GET  /tasks/api/waits            { waits }: how many are to be reviewed
    GET  /tasks/api/pictures/<file>
    GET  /tasks/api/references/<file>
    GET  /tasks/api/stills           the small pictures of components there are: { stills: { 'play-button/strings': when it was made } }
    GET  /tasks/api/stills/<piece>/<version>
    GET  /tasks/api/looks            { looks }: those kept in the studies (looks.js)
    GET  /tasks/api/looks.js         the same as a script, for the head of a study page: they are there before anything is drawn
    POST /tasks/api/looks            one change to them (looks.js, change); answers as GET, with the look's name
    GET  /tasks/api/ratings          { ratings }: what the owner pressed on the versions of a whole page (ratings.js)
    POST /tasks/api/ratings          { on: 'piece/version', is: good, not, archive, or null }; answers as GET
    POST /tasks/api/change           one change (files.js, change); answers as `all`, with the task's name
    POST /tasks/api/references       a picture of an idea, itself the body: ?task=…&file=leaf.jpg&says=…, or ?part=…&title=… for a task
*/

const AT = '/tasks/api/';
const MOST_BYTES = 64 * 1024;
/** Several files written at once are one change (ms). */
const TOGETHER = 60;

/** localhost, or an address in figures: a name of somebody's own that leads to this computer is neither. */
const isOurHost = (host = '') => /^(localhost|\d+\.\d+\.\d+\.\d+|\[[\da-f:]+\])(:\d+)?$/i.test(host);

/**
 * Any page that is open in the same browser can send a request to this computer. Only one that comes from this very site is
 * answered, and to write it has to say where it comes from, and be JSON or a picture, which another site can't send without being let.
 */
function guard({ method, headers }) {
  const from = headers['sec-fetch-site'];
  const origin = headers.origin;
  const isOurs = isOurHost(headers.host)
    && (origin === undefined ? method === 'GET' : origin === `http://${headers.host}` || origin === `https://${headers.host}`)
    && (from === undefined || from === 'same-origin' || (from === 'none' && method === 'GET'));
  if (!isOurs) throw new Refused('Only the board itself can ask for this.', 403);
}

/** What isn't sent as this is refused. A form on another site can send neither JSON nor a picture. */
function mustBe(type, { headers }, why) {
  if (!type.test(headers['content-type'] ?? '')) throw new Refused(why, 415);
}

function decoded(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    throw new Refused('There is nothing here.', 404);
  }
}

/** What was sent. Of too much nothing is kept, but it is heard to its end: whoever sends it hears the answer only then. */
async function bytesOf(req, most, why) {
  const parts = [];
  let size = 0;
  for await (const part of req) {
    size += part.length;
    if (size <= most) parts.push(part);
    else parts.length = 0;
  }
  if (size > most) throw new Refused(why, 413);
  return Buffer.concat(parts);
}

async function bodyOf(req) {
  mustBe(/^application\/json\b/i, req, 'Changes are sent as JSON.');
  const bytes = await bytesOf(req, MOST_BYTES, 'That is too long.');
  try {
    const body = JSON.parse(bytes.toString('utf8'));
    if (body && typeof body === 'object') return body;
  } catch {
    // Said below
  }
  throw new Refused('That can’t be read.');
}

function pictureOf(req) {
  mustBe(/^image\/(?!svg)/i, req, NO_PICTURE);
  return bytesOf(req, MOST_PICTURE, TOO_LARGE);
}

/** A plugin for Vite's dev server. */
export function taskServer() {
  return {
    name: 'saadho-tasks',
    apply: 'serve',
    configureServer(server) {
      const folder = tasksFolder(server.config.root);
      const tasks = tasksIn(folder, { isKnown: partsKnown(server.config.root) });
      const looks = looksIn(folder);
      const ratings = ratingsIn(folder);
      // In a worktree it is outside of what is watched
      if (!folder.startsWith(server.config.root + sep)) server.watcher.add(folder);

      async function answer(req) {
        guard(req);
        const [path, asks] = req.url.slice(AT.length).split('?');
        const [what, ...named] = path.split('/').map(decoded);
        const asked = `${req.method} ${what}`;
        if (asked === 'GET all') return tasks.all();
        if (asked === 'GET waits') return { waits: await tasks.waits() };
        if (asked === 'GET stills' && !named.length) return tasks.stills();
        if (asked === 'GET pictures' || asked === 'GET references' || asked === 'GET stills') {
          const picture = what === 'stills' ? tasks.still(...named) : tasks.picture(named[0] ?? '', what);
          if (!picture) throw new Refused('There is no such picture.', 404);
          return picture;
        }
        if (asked === 'GET looks') return looks.all();
        if (asked === 'GET looks.js') return { type: 'text/javascript; charset=utf-8', bytes: looks.script() };
        if (asked === 'POST looks') return { name: looks.change(await bodyOf(req)), ...looks.all() };
        if (asked === 'GET ratings') return ratings.all();
        if (asked === 'POST ratings') {
          ratings.rate(await bodyOf(req));
          return ratings.all();
        }
        if (asked === 'POST change') {
          const name = tasks.change(await bodyOf(req));
          return { name, ...(await tasks.all()) };
        }
        if (asked === 'POST references') {
          const name = await tasks.refer(Object.fromEntries(new URLSearchParams(asks)), await pictureOf(req));
          return { name, ...(await tasks.all()) };
        }
        throw new Refused('There is nothing here.', 404);
      }

      server.middlewares.use((req, res, next) => {
        if (!req.url.startsWith(AT)) return next();
        const send = (status, type, body) => {
          res.writeHead(status, { 'Content-Type': type, 'Cache-Control': type.startsWith('image/') ? 'private, max-age=3600' : 'no-store', 'X-Content-Type-Options': 'nosniff' });
          res.end(body);
        };
        const json = (status, body) => send(status, 'application/json; charset=utf-8', JSON.stringify(body));
        return answer(req).then(
          (found) => (found.bytes ? send(200, found.type, found.bytes) : json(200, found)),
          (error) => {
            if (!(error instanceof Refused)) server.config.logger.error(`tasks: ${error.stack}`);
            json(error.status ?? 500, { wrong: error instanceof Refused ? error.message : 'Something went wrong on the way to the file.' });
          },
        );
      });

      let soon;
      server.watcher.on('all', (event, path) => {
        if (!path.startsWith(folder + sep) || path.slice(folder.length).includes('/.')) return;
        clearTimeout(soon);
        soon = setTimeout(async () => server.environments.client.hot.send(CHANGED, { waits: await tasks.waits() }), TOGETHER);
      });
    },
  };
}
