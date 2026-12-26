import { renderToStaticMarkup } from 'react-dom/server';
import { parse } from 'node-html-parser';
import { describe, expect, test } from 'vitest';
import { NavContentContext } from '#nav/navContent.js';
import { TabBar } from '#nav/tabbar/TabBar.jsx';

/*
  The coin is the bar's balance, not a mark of where you are: it stands in the middle on every page.
  Where you are is aria-current, and that moves.
*/
const PLACES = ['home', 'satsang', 'sadhana', 'namo'].map((icon, i) => ({ key: `p${i}`, label: `Place ${i}`, href: `/p${i}`, icon, panel: null }));

const bar = (count, active) => {
  const nav = { tabBar: PLACES.slice(0, count), live: { section: '' }, menu: { label: 'Menu' } };
  const items = parse(
    renderToStaticMarkup(
      <NavContentContext value={nav}>
        <TabBar active={active} shown />
      </NavContentContext>,
    ),
  ).querySelectorAll('.tabbar__item');
  const those = (is) => items.flatMap((el, i) => (is(el) ? [i] : []));
  return {
    coin: those((el) => el.classList.contains('tabbar__item--coin')),
    current: those((el) => el.getAttribute('aria-current') === 'page'),
  };
};

describe("the bottom bar's coin", () => {
  test.each([0, 1, 2, 3])('stands in the middle of five, with place %i current', (i) => {
    expect(bar(4, `p${i}`)).toEqual({ coin: [2], current: [i] });
  });

  test('stands there on a page of no section, where nothing is current', () => {
    expect(bar(4, undefined)).toEqual({ coin: [2], current: [] });
  });

  test('is in the middle of three, and nowhere among four, which have no middle', () => {
    expect(bar(2, 'p0').coin).toEqual([1]);
    expect(bar(3, 'p0').coin).toEqual([]);
  });
});
