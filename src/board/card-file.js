import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { imageMetadata } from 'astro/assets/utils';
import { ARCHIVE, tasksIn } from '../tasks/server/files.js';
import { tasksFolder } from '../tasks/server/folder.js';
import { inYaml, isName, newFile, now, STATES, withEntry, withLine, withListed, withState, withWords } from '../tasks/server/form.js';
import { partsKnown } from '../tasks/server/parts.js';
import { ratingsIn } from '../tasks/server/ratings.js';
import { waitingIn } from '../tasks/server/waiting.js';
import { Refused } from '../tasks/server/writing.js';
import { written } from '../playground/tools/written.js';

/*
  The command with which agents write the board's cards, tasks/<card>.md in the main copy, from any of its worktrees. It changes the
  lines it is asked to and `changed`, and no others, and says what it did. The page writes to the same files: neither loses what the other wrote.
*/

const HELP = `node src/board/card-file.js …

  (nothing)                                         what the owner said that has no answer yet, and which designs they called good, not good, or put into the archive
  heard                                             those ratings are taken up: they are not printed again
  new "Title" [--part talk/share [--on piece/version]] [--area Talks] [--state progress] [--words "…"]
  say <card> "What was done" [--as Codex] [--on piece/version] [--state review]
  state <card> progress | review | done | archive   done only once the owner has said so
  words <card> "What it is about"
  picture <card> shot.png "What it shows" [--instead-of old.jpg] [--idea]
  link <card> "Open the talks" /talks
  ask <card> "One question?" ["An answer" "Another"]
  part <card> talk/share [piece/version]            the component it is about, and which of its versions

  <card>   its file's name without .md, or the part of the site it is about (src/playground/tools/places.js)
  "…"      a - in its place takes the words from what is piped in: for several lines
  --as You the owner's own words from the chat, to the letter
  --idea   a picture the owner gave as an idea, and not one of what was made
`;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const isKnown = partsKnown(ROOT);
const folder = tasksFolder(ROOT);
const tasks = tasksIn(folder, { isKnown });
const ratings = ratingsIn(folder);

const OPTIONS = Object.fromEntries(['part', 'area', 'state', 'words', 'as', 'on', 'instead-of'].map((name) => [name, { type: 'string' }]));
/** Which of them each takes; one that would do nothing is said. */
const TAKES = { new: ['part', 'on', 'area', 'state', 'words'], say: ['as', 'on', 'state'], state: [], words: [], picture: ['instead-of', 'idea'], link: [], ask: [], part: [] };
const TURN = { review: 'It waits for the owner now.', progress: 'It is being made.', done: 'It is done.', [ARCHIVE]: 'It is set aside.' };

const wordsOf = (said, what) => {
  const words = (said === '-' ? readFileSync(0, 'utf8') : said ?? '').replace(/\r\n?/g, '\n').trim();
  if (!words) throw new Refused(`${what} is missing.`);
  return words;
};
const lineOf = (said, what) => wordsOf(said, what).replace(/\s+/g, ' ');

function versionOf(said) {
  if (said && !/^[^/\s]+\/[^/\r\n]+$/.test(said)) throw new Refused('A version is said as piece/version: play-button/strings.');
  return said;
}

/** The card that is meant, by its file's name or its part. */
async function cardOf(said) {
  if (!said) throw new Refused('Which card? Its file’s name without .md, or its part.');
  if (isKnown(said)) {
    const about = tasks.openAbout(said);
    if (!about) throw new Refused(`There is no open card about ${said} yet: new "Title" --part ${said}`);
    return about.name;
  }
  const name = basename(said, '.md');
  const all = (await tasks.all()).tasks.map((task) => task.name);
  if (!all.includes(name)) throw new Refused(`There is no card “${name}”. There are: ${all.sort().join(', ')}.`);
  return name;
}

function stateOf(said, all = STATES) {
  if (!all.includes(said)) throw new Refused(`There is no state “${said}”. It can be ${all.join(', ')}.`);
  return said;
}

/** A picture as it is kept: a jpg, 1500 wide or high at most. */
async function small(path) {
  let bytes;
  try {
    bytes = readFileSync(path);
  } catch {
    throw new Refused(`There is no picture ${path}.`);
  }
  const size = await imageMetadata(bytes, path).catch(() => null);
  if (!size || size.format === 'svg') throw new Refused(`${path} isn’t a picture that can be read.`);
  const dir = mkdtempSync(join(tmpdir(), 'saadho-card-'));
  try {
    const out = join(dir, 'small.jpg');
    // sips makes a small one large too, if it is told a size
    const to = Math.max(size.width, size.height) > 1500 ? ['-Z', '1500'] : [];
    execFileSync('sips', [...to, '-s', 'format', 'jpeg', '-s', 'formatOptions', '80', path, '--out', out], { stdio: 'ignore' });
    return readFileSync(out);
  } catch {
    throw new Refused(`${path} couldn’t be made small (sips).`);
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const DOES = {
  async new([title], { part, on, area = '', state = 'progress', words }) {
    const called = lineOf(title, 'The title');
    return [tasks.begin(called, newFile(called, { part, on: versionOf(on), area, state: stateOf(state), words: words && wordsOf(words, 'The words') })), 'Made.', TURN[state]];
  },
  async say([card, words], { as = 'Claude', on = '', state }) {
    const name = await cardOf(card);
    if (!isName(as)) throw new Refused(`“${as}” can’t be a name here.`);
    versionOf(on);
    const said = wordsOf(words, 'What was said');
    if (state) stateOf(state);
    tasks.edit(name, (source) => withEntry(state ? withState(source, state) : withLine(source, 'changed', now()), as, said, on));
    return [name, `Written, as ${as}.`, TURN[state]];
  },
  async state([card, state]) {
    const to = stateOf(state, [...STATES, ARCHIVE]);
    return [tasks.change({ task: await cardOf(card), to }), TURN[to]];
  },
  async words([card, words]) {
    const name = await cardOf(card);
    const said = wordsOf(words, 'The words');
    tasks.edit(name, (source) => withWords(withLine(source, 'changed', now()), said));
    return [name, 'Its words are changed.'];
  },
  async picture([card, path, says], { 'instead-of': insteadOf, idea }) {
    const name = await cardOf(card);
    if (!path) throw new Refused('Which picture?');
    const bytes = await small(resolve(path));
    await tasks.hang({ task: name }, { file: basename(path), says: says && lineOf(says, 'What it shows'), bytes, list: idea ? 'references' : 'pictures', insteadOf });
    return [name, insteadOf ? `The picture is there in the place of ${insteadOf}.` : 'The picture is there.'];
  },
  async link([card, words, to]) {
    const name = await cardOf(card);
    const link = { name: lineOf(words, 'What the link says'), to: lineOf(to, 'Where it leads') };
    tasks.edit(name, (source) => withListed(withLine(source, 'changed', now()), 'links', link));
    return [name, 'The link is there.'];
  },
  async ask([card, question, ...answers]) {
    const name = await cardOf(card);
    const ask = lineOf(question, 'The question');
    const all = `[${answers.map((one) => JSON.stringify(lineOf(one, 'An answer'))).join(', ')}]`;
    tasks.edit(name, (source) => withLine(withLine(withLine(source, 'ask', inYaml(ask)), 'answers', all), 'changed', now()));
    return [name, 'The question is there.'];
  },
  async part([card, part, version]) {
    const name = await cardOf(card);
    const about = lineOf(part, 'The part');
    const on = versionOf(version);
    tasks.edit(name, (source) => {
      const changed = withLine(source, 'part', inYaml(about));
      return on ? withLine(changed, 'on', inYaml(on)) : changed;
    });
    return [name, `It is about ${on ? `${on}, of ` : ''}${about}.`];
  },
};

const RATED = { good: 'Good', not: 'Not good', archive: 'Into the archive', '': 'Taken back' };

/** The ratings no agent has taken up, in lines to be printed: “Good: The same mountains, What is left of the moon”; nothing where there are none. */
function ratingsSaid() {
  const news = ratings.news();
  const nameOf = (id) => {
    const [name, version] = id.split('/');
    const path = join(ROOT, 'src/playground', name, 'piece.jsx');
    const text = existsSync(path) ? readFileSync(path, 'utf8') : '';
    return `${(text && written(text, 'names')?.[version]) ?? version} (${id})`;
  };
  const all = Object.groupBy(news, ({ is }) => is);
  return Object.entries(RATED).filter(([is]) => all[is]).map(([is, head]) => `  ${head}: ${all[is].map(({ id }) => nameOf(id)).join('; ')}`);
}

function saidAndRated() {
  const rated = ratingsSaid();
  return [waitingIn(folder, isKnown), ...(rated.length ? [`\nWhat the owner thinks of the designs\n\n${rated.join('\n')}\n\n  Once you have read it: node src/board/card-file.js heard`] : [])].join('\n');
}

async function run() {
  const { values: { help, ...asked }, positionals: [what, ...given] } = parseArgs({ allowPositionals: true, options: { ...OPTIONS, idea: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } });
  if (help || what === 'help') return HELP;
  if (!what) return saidAndRated();
  if (what === 'heard') {
    ratings.hear();
    return 'The ratings are taken up.';
  }
  if (!Object.hasOwn(DOES, what)) throw new Refused(`There is no “${what}”.\n\n${HELP}`);
  const odd = Object.keys(asked).find((name) => !TAKES[what].includes(name));
  if (odd) throw new Refused(`“${what}” takes no --${odd}.`);
  const [name, ...did] = await DOES[what](given, asked);
  const file = [`${name}.md`, `${ARCHIVE}/${name}.md`].map((path) => join(folder, path)).find(existsSync);
  return `${name}: ${did.filter(Boolean).join(' ')}  ${file}`;
}

try {
  console.log(await run());
} catch (error) {
  // What was asked for wrongly is said in words; anything else is a mistake in here
  if (!(error instanceof Refused) && !error.code?.startsWith('ERR_PARSE_ARGS')) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
