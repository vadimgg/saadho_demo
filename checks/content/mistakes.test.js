import { describe, expect, test } from 'vitest';
import { readPage } from './readPage.js';

/* What an editor may get wrong in a page: each must work, or stop the build saying where it is and
   what to do. */

const faq = (inside, attrs = '') => `<Faq id="faq"${attrs}>\n\n${inside}\n\n</Faq>`;
const process = (inside) => `<Process id="steps">\n\n## Steps\n\n${inside}\n\n</Process>`;
const gallery = (inside) => `<Gallery id="photos">\n\n## Photos\n\n${inside}\n\n</Gallery>`;
const schedule = (inside, attrs = ' offset="+05:30" zone="IST"') => `<Schedule id="when"${attrs}>\n\n## When\n\n${inside}\n\n</Schedule>`;
const batch = (session, attrs = ' id="one" label="One"') => `<Batch${attrs}>\n\n### Day 1 | Start\n\n${session}\n\n</Batch>`;
const Q = '### Who?\n\nAnyone.';

const STOPS = {
  // The title and the section's own tag
  'a missing title': [faq(Q), '<Faq id="faq">: needs a title: a line that starts with ##'],
  'a title without words': [faq(`##\n\n${Q}`), '## with no words'],
  'two titles': [faq(`## One\n\n${Q}\n\n## Two`), 'has two titles, "One" and "Two"'],
  'a missing id': [`<Faq>\n\n## Q\n\n${Q}\n\n</Faq>`, '<Faq>: needs id="…"'],
  'an id with a space': [`<Faq id="My faq">\n\n## Q\n\n${Q}\n\n</Faq>`, 'has id="My faq": it is small letters'],
  'an unknown attribute': [faq(`## Q\n\n${Q}`, ' titel="x"'), 'doesn\'t know titel="…". It may be given design, id, eyebrow, showAll, hideAll'],
  'an unknown design': [faq(`## Q\n\n${Q}`, ' design="askdark"'), 'has design="askdark", which is one of ask-dark'],
  'an empty section': ['<Faq id="faq">\n\n</Faq>', 'needs a title'],
  'a section that ends at once': ['<Faq id="faq" />', 'needs a title'],
  'two sections of one id': [`${faq(`## Q\n\n${Q}`)}\n\n${faq(`## R\n\n${Q}`)}`, 'has id="faq", and so does another section'],

  // Its tags
  'a curly quote': [`<Faq id=“faq”>\n\n## Q\n\n${Q}\n\n</Faq>`, 'line 1: <Faq> has curly quotes'],
  'a tag closed with another name': [`<Faq id="faq">\n\n## Q\n\n${Q}\n\n</Fag>`, '<Faq> is closed by </Fag>. It needs </Faq>'],
  'a tag never closed': [`<Faq id="faq">\n\n## Q\n\n${Q}`, '<Faq> is never closed'],
  'a section inside another': [`<Faq id="faq">\n\n## Q\n\n<Verse id="poem">\n\n</Verse>\n\n</Faq>`, '<Verse> starts before <Faq> has ended'],
  'a misspelt tag': [gallery('<Foto name="receiving" />'), '<Gallery id="photos">, line 5: there is no <Foto>'],
  'a <Photo> outside its section': ['<Photo name="receiving" />', '<Photo> stands outside any section'],
  'words outside a section': [`Hello there\n\n${faq(`## Q\n\n${Q}`)}`, '"Hello there" stands outside any section'],
  'a <Photo> in a section without photos': [faq(`## Q\n\n${Q}\n\n<Photo name="receiving" />`), 'has "Who?", which has a <Photo>, which it can\'t show'],
  'a bracket read as code': [faq('## Q\n\n### Who?\n\nAnyone {over 14}.'), 'Write \\{'],
  'a < read as a tag': [faq('## Q\n\n### Who?\n\nAnyone < 14.'), 'Write \\<'],

  // Its words
  'a ### without words': [faq(`## Q\n\n###\n\nAnyone.`), 'has a ### with no words after it'],
  'nothing after a |': [process('### Step 1 |\n\nWords.'), 'nothing on one side of its |'],
  'a question without an answer': [faq('## Q\n\n### Who?'), 'has the question "Who?" without its answer'],
  'two paragraphs in an answer': [faq('## Q\n\n### Who?\n\nAnyone.\n\nReally.'), 'has "Who?", which has 2 paragraphs, and can show one paragraph'],
  'two paragraphs in a step': [process('### One\n\nWords.\n\nMore.'), 'has 2 paragraphs'],
  'words before the first question': [faq(`## Q\n\nHello.\n\n${Q}`), 'has words it can\'t show there: "Hello."'],
  'no questions': [faq('## Q'), 'needs a question: a line that starts with ###'],
  'a list of points': [faq('## Q\n\n### Who?\n\n- one\n- two'), "can't hold a list of points"],
  'an image in Markdown': [gallery('![x](y.jpg)'), 'line 5: an image written as'],
  'a quote where none is shown': [faq(`## Q\n\n${Q}\n\n> Words\n>\n> — Someone`), 'has a quote, "Words", which it can\'t show'],
  'a quote of nobody': ['<Prose id="p">\n\n## T\n\n> Words\n\n</Prose>', 'a last line of its own, like "> — Gurudev"'],

  // Names of things
  'a misspelt image': [gallery('<Photo name="recieving" />'), 'there is no image named "recieving" in assets/images.yaml'],
  'a misspelt attribute of a small tag': [gallery('<Photo nmae="receiving" />'), 'has a <Photo> that needs name="…"; it doesn\'t know nmae="…"'],
  'a figure without its amount': [process('### One\n\n<Figure label="Contribution" />'), 'has a <Figure> that needs value="…"'],
  'a figure with an empty label': [process('### One\n\n<Figure label="" value="₹13,000" />'), 'has label="": it is empty'],
  'a figure with whom it is for in its amount': [process('### One\n\n<Figure value="₹13,000/sadhak" />'), 'has value="₹13,000/sadhak": it is the amount alone, like "₹13,000"; whom it is for goes in unit="per sadhak"'],
  'a misspelt emblem': ['<Prose id="p" emblem="ist">\n\n## T\n\nWords.\n\n</Prose>', 'has emblem="ist", which is one of'],
  'a misspelt mark': ['<Hero photo="receiving" mark="moon">\n\nWords.\n\n</Hero>', 'has mark="moon", which is one of'],
  'a form that is not there': ['<Closing>\n\n## Come.\n\n<Cta form="aks" label="Ask" />\n\n</Closing>', 'there is no form named "aks"'],
  'a call without an address': ['<Closing>\n\n## Come.\n\n<Cta label="Go" />\n\n</Closing>', "neither it nor the page says its label and href"],

  // Links
  'a link to a missing section': [faq('## Q\n\n### Who?\n\nSee [this](#nowhere).'), 'links to #nowhere, but this page has no section with id="nowhere"'],
  'a link to a missing section of another page': [faq('## Q\n\n### Who?\n\nSee [this](/programs/panchakshari#nowhere).'), 'that page has no section with id="nowhere"'],
  'a link without an address': [faq('## Q\n\n### Who?\n\nSee [this]().'), 'has a link to ""'],
  'a link that is not an address': [faq('## Q\n\n### Who?\n\nSee [this](saadho.org).'), 'has a link to "saadho.org". An address is'],
  'a link where none is shown': [process('### One\n\nSee [this](#steps).'), "where it can't show one"],

  // The schedule
  'a date that is not one': [schedule(batch('<Session on="2027-02-30" from="06:30" />')), 'has on="2027-02-30": it is a day, like "2027-02-13"'],
  'a time that is not one': [schedule(batch('<Session on="2027-02-13" from="6.30" />')), 'it is an hour and minutes, like "06:30"'],
  'a session without its time': [schedule(batch('Words.')), 'needs its <Session'],
  'a batch without a name': [schedule(batch('<Session on="2027-02-13" from="06:30" />', ' id="one"')), 'has a <Batch> that needs label="…"'],
  'an offset that is not one': [schedule(batch('<Session on="2027-02-13" from="06:30" />'), ' offset="5:30" zone="IST"'), 'has offset="5:30": it is like "+05:30"'],
};

/** Pages of ours the links above may be on. */
const PAGE = { id: 'programs/mahashivratri', title: 'A test', facts: [], marks: 'brush' };

describe('stops the build, saying where and what to do', () => {
  test.each(Object.entries(STOPS))('%s', async (_, [file, says]) => {
    const wrong = await readPage(file, PAGE).then(() => null, (e) => e.message);
    expect(wrong).toContain(says);
    expect(wrong).toMatch(/^content\/pages\/programs\/mahashivratri\.mdx, /);
  });
});

describe('works', () => {
  const one = async (file) => (await readPage(file, PAGE))[0].content;

  test('a | without spaces', async () => {
    expect((await one(process('### Step 1|Submit\n\nWords.'))).steps[0]).toMatchObject({ label: 'Step 1', title: 'Submit' });
  });
  test('a figure, its amount alone or with what it is and whom it is for', async () => {
    const { steps } = await one(process('### One\n\n<Figure value="₹13,000/-" />\n\n### Two\n\n<Figure label="Contribution" value="₹13,000" unit="per sadhak" />'));
    expect(steps[0].figure).toEqual({ amount: '₹13,000/-' });
    expect(steps[1].figure).toEqual({ label: 'Contribution', amount: '₹13,000', unit: 'per sadhak' });
  });
  test('curly quotes in the words', async () => {
    expect((await one(faq('## “Q”\n\n### Who’s it for?\n\n“Anyone”.'))).items[0]).toEqual({ q: 'Who’s it for?', a: '“Anyone”.' });
  });
  test('a title with its accent in the middle, or all accent, is only a title', async () => {
    expect((await one(faq(`## A *b* c\n\n${Q}`))).title).toBe('A b c');
    expect((await one(faq(`## *All*\n\n${Q}`))).title).toBe('All');
    expect(await one(faq(`## A *b*\n\n${Q}`))).toMatchObject({ title: 'A', titleEm: 'b' });
  });
  test('an answer with a link', async () => {
    const { items } = await one(faq('## Q\n\n### How?\n\nSee [the form](#registration), or [write](mailto:a@b.org).'));
    expect(items[0].a).toEqual(['See ', { text: 'the form', section: 'registration' }, ', or ', { text: 'write', href: 'mailto:a@b.org' }, '.']);
  });
  test('a comment, and a bracket and a < written as themselves', async () => {
    expect((await one(faq('{/* ask <Someone> */}\n\n## Q\n\n### Who?\n\nOver \\{14\\} \\< 99.'))).items[0].a).toBe('Over {14} < 99.');
  });
  test('several days of one session', async () => {
    const { batches } = await one(schedule(batch('<Session on="2027-02-21, 2027-02-28" from="06:30" to="07:30" />')));
    expect(batches[0].sessions[0]).toMatchObject({ day: 'Day 1', name: 'Start', on: ['2027-02-21', '2027-02-28'], from: '06:30', to: '07:30' });
  });
  test("a moment's painting", async () => {
    const { moments } = await one('<Flow id="night">\n\n## Night\n\n### Fire\n\nWords.\n\n<Painting name="linga-halo" />\n\n</Flow>');
    expect(moments[0].backdrop.src).toBeTruthy();
  });
});
