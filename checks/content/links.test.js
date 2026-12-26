import { getCollection } from 'astro:content';
import { expect, test } from 'vitest';
import { leadsTo } from '#lib/leadsTo.js';
import config from '../../astro.config.mjs';
import { readPage } from './readPage.js';

/** Pages of ours that are linked to before they are made. Take each out once it is there. */
const TO_BE_MADE = ['/programs/mahashivratri/intent', '/programs/panchakshari/register'];

/** Every address in what a page's sections are given: its links, calls and #sections. */
function addressesIn(value) {
  if (Array.isArray(value)) return value.flatMap(addressesIn);
  if (!value || typeof value !== 'object') return [];
  const own = [value.href, value.section && `#${value.section}`].filter((a) => typeof a === 'string');
  return [...own, ...Object.values(value).flatMap(addressesIn)];
}

const pages = await getCollection('pages');
const made = [...pages.map((p) => `/${p.id}`), ...Object.keys(config.redirects)];

test.each(pages.map((p) => [p.id, p]))('every link on %s leads somewhere', async (_, page) => {
  const sections = await readPage(page.body, { id: page.id, ...page.data });
  const addresses = [...new Set([page.data.cta?.href, ...sections.flatMap((s) => addressesIn(s.content))])].filter(Boolean);
  for (const address of addresses) await leadsTo(address, page);
  const nowhere = addresses.filter((a) => a.startsWith('/')).map((a) => a.split('#')[0]).filter((a) => !made.includes(a) && !TO_BE_MADE.includes(a));
  expect(nowhere).toEqual([]);
});

test('no page still waited for is there already', () => {
  expect(TO_BE_MADE.filter((a) => made.includes(a))).toEqual([]);
});
