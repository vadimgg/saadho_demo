// Opens every choice of the study pages at 1440 and 390 and reports what is wrong: console errors,
// failed requests, broken images, sideways overflow, and a section that drew nothing.
//
//   node checks/studies/studies.mjs --list                       the choices each page has, by kind
//   node checks/studies/studies.mjs gallery faq                  only those kinds (theme, marks, shrine, daybreak, hero, flow…)
//   node checks/studies/studies.mjs --page programs/panchakshari --base http://localhost:5174 --at-once 2
//
// Needs the site running (make dev). The choices come from the code: each kind's designs from its
// folder in src/sections (the ones a page may name) and src/studies/designs.js (the ones under study),
// the themes, marks, shrines and daybreaks from src/studies, and which kinds a page has from its
// MDX; so a new study is checked without editing this file. Each choice is opened by its address
// (?<kind>=<name>), three pages at a time, so one kind takes about a minute: run the kinds in turns.
// Exits 1 if anything is wrong.
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const option = (name) => argv.flatMap((a, i) => (a === `--${name}` ? [argv[i + 1]] : []));
const base = (option('base')[0] ?? 'http://localhost:5174').replace(/\/$/, '');
const pages = option('page').length ? option('page') : ['programs/mahashivratri', 'programs/panchakshari'];
const kinds = argv.filter((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));
const WIDTHS = [1440, 390];
const AT_ONCE = Number(option('at-once')[0] ?? 3);

const browser = await chromium.launch();
// studies=0 leaves the section menus out, so only the page is looked at
const address = (page, key, name) => `${base}/study/${page}?studies=0${key ? `&${key}=${encodeURIComponent(name)}` : ''}`;

async function open(url, width) {
  const context = await browser.newContext({ viewport: { width, height: width > 600 ? 900 : 844 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(`console ${m.type()}: ${m.text().slice(0, 200)}`));
  page.on('pageerror', (e) => problems.push(`error: ${e.message.slice(0, 200)}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('astro-island');
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]'));
  return { page, context, problems };
}

/** The designs a kind's section may be named with: the keys of `designs` in src/sections/<Kind>/<kind>.js. */
const pickedOf = (tag) => {
  const source = readFileSync(new URL(`../../src/sections/${tag}/${tag.toLowerCase()}.js`, import.meta.url), 'utf8');
  const block = source.match(/designs: \{([\s\S]*?)\n  \},/)?.[1] ?? '';
  return [...block.matchAll(/^ {4}'?([\w-]+)'?:/gm)].map((m) => m[1]);
};

/** The choices a page has: [{ key, names }], from its MDX and from what src/studies lists. */
async function rowsOf(pageName) {
  const mdx = readFileSync(new URL(`../../content/pages/${pageName}.mdx`, import.meta.url), 'utf8');
  const tags = [...new Set([...mdx.matchAll(/^<([A-Z]\w+) design=/gm)].map((m) => m[1]))];
  const { page, context } = await open(address(pageName), 1440);
  // The modules as the dev server serves them: the lists the study pages themselves use
  const lists = await page.evaluate(async () => {
    const [designs, groups, marks, paintings] = await Promise.all([import('/src/studies/designs.js'), import('/src/studies/choiceGroups.js'), import('/src/studies/marks.js'), import('/src/studies/paintings.js')]);
    const page = groups.pageGroups(new URLSearchParams(), { theme: 'dusk', marks: 'brush' });
    return { studied: Object.fromEntries(Object.entries(designs.STUDIES).map(([kind, set]) => [kind, Object.keys(set)])), themes: page.theme.options.map((o) => o.name), marks: marks.MARK_SET_NAMES, shrines: paintings.SHRINES, daybreaks: paintings.DAYBREAKS };
  });
  await context.close();
  const rows = [{ key: 'theme', names: lists.themes }, { key: 'marks', names: lists.marks }];
  if (/painting="ardhanarishvara"/.test(mdx)) rows.push({ key: 'shrine', names: lists.shrines });
  if (/<Flow [^>]*painting=/.test(mdx)) rows.push({ key: 'daybreak', names: lists.daybreaks });
  for (const tag of [...tags, 'Hero', 'Closing'].filter((t, i, all) => all.indexOf(t) === i)) {
    const kind = tag.toLowerCase();
    const names = [...new Set([...pickedOf(tag), ...(lists.studied[kind] ?? [])])];
    if (names.length > 1) rows.push({ key: kind, names });
  }
  return rows;
}

/** What is wrong on a page once it has been scrolled through. */
async function inspect({ page, problems }) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(400);
  const found = await page.evaluate(() => ({
    broken: [...document.images].filter((i) => i.getAttribute('src') && i.complete && !i.naturalWidth).map((i) => i.currentSrc.split('/').pop().slice(0, 60)),
    sideways: document.documentElement.scrollWidth - innerWidth,
    unhydrated: document.querySelectorAll('astro-island[ssr]').length,
    // A section stands in a .page-part; one with no height or nothing in it drew nothing
    empty: [...document.querySelectorAll('.page-part')]
      .map((el, i) => ({ i, el }))
      .filter(({ el }) => el.getBoundingClientRect().height < 20 || !(el.innerText.trim() || el.querySelector('img, svg, canvas')))
      .map(({ i, el }) => `section ${i + 1} (${el.firstElementChild?.className.split(' ')[0] || el.firstElementChild?.tagName.toLowerCase()})`),
  }));
  if (found.broken.length) problems.push(`broken images: ${found.broken.join(', ')}`);
  if (found.sideways > 0) problems.push(`sideways overflow ${found.sideways}px`);
  if (found.unhydrated) problems.push(`${found.unhydrated} islands not hydrated`);
  if (found.empty.length) problems.push(`drew nothing: ${found.empty.join(', ')}`);
}

const jobs = [];
for (const pageName of pages) {
  const rows = (await rowsOf(pageName)).filter((r) => !kinds.length || kinds.includes(r.key));
  if (argv.includes('--list')) {
    console.log(pageName, rows.map((r) => `${r.key}(${r.names.length})`).join(' '));
    continue;
  }
  for (const { key, names } of rows) for (const name of names) for (const width of WIDTHS) jobs.push({ pageName, key, name, width });
}

let bad = 0;
const total = jobs.length;
const run = async ({ pageName, key, name, width }) => {
  const opened = await open(address(pageName, key, name), width);
  await inspect(opened);
  await opened.context.close();
  const unique = [...new Set(opened.problems)];
  if (unique.length) bad++;
  console.log(`${unique.length ? 'FAIL' : 'ok  '} ${width} ${pageName} ?${key}=${name}${unique.map((p) => `\n       ${p}`).join('')}`);
};
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (jobs.length) await run(jobs.shift()); }));
await browser.close();
if (total) console.log(`${total - bad} of ${total} fine${bad ? `, ${bad} with problems` : ''}`);
process.exit(bad ? 1 : 0);
