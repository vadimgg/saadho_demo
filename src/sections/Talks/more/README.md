# The way through the list: what a design is given

The part `more` of the section (`<Talks more="button" />`) is the list with its ways on: it draws the talks
where it likes, and what adds more of them or goes to others. Each design is one React component that takes
the props below and nothing else. `MoreButton.jsx` is the one the page has.

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.more = { years: { More: MoreYears } }

It is then in the menu at the foot of the list on `/study/talks`, and `?more=years` shows it. One that goes
to a time says so, `MoreYears.jumps = true`; without it the address's `from` is not heeded and `times` is empty.

**The list has a beginning.** At first that is the newest talk, and "Show more talks" adds older ones. Gone to a
time, the list begins there: a step's worth of talks from it on, older ones added after them and newer ones before
them. So a jump of years loads no more than the page's first sight does. Where it begins is in the address
(`?from=2021`, `?from=2021-03`), a step that Back undoes; what has been added is kept with the step (its
history state), so coming back from a talk finds the same list, at the same place.

| Prop | What it is |
|---|---|
| `draw(talks)` | draws talks as the cards that are chosen: all of `talks`, or a piece of them at a time, in order |
| `talks` | those on show, newest first |
| `first`, `total` | how many of the list stand before the first on show, and how many it has in all |
| `older()`, `newer()` | adds a step of talks after those on show, or before them; `null` where there are none. The page keeps still, and the keyboard goes to the nearest of what came |
| `times` | the list's years, newest first: `[{ key: '2021', count, at, months: [{ key: '2021-12', count, at }] }]`, `at` how many talks stand before its first. Empty while there is nowhere far to go: a list of 24 or fewer, or of one year, and until every talk has come |
| `link(time)` | the way to a time, for an `<a>` as it is: `<a {...link('2021')}>`; `link(null)` to the newest. It opens in a new tab too |
| `goTo(time)` | the same, for a press that is no link |
| `began` | where the reader landed: `{ at, time }`, its place among those on show; `null` where the list begins at its newest. What is drawn breaks there, or newer talks added before it would push it into the other column |
| `words` | `content/site/talks.yaml`: `words.list`, `words.more`. New words go in that file, and their names in `src/lib/talks/features.js` |
| `tools` | a study's menu: given to `MoreFoot`, it stands under it |

A time is "2021" or "2021-03"; `timeInWords` (`src/lib/talks/tell.js`) says it.

**Shared:** `MoreFoot`, the button and the count under the list. In `src/studies/talks/`: `NewerTalks`, what stands over a
list that begins further on; `piecesOf(talks, began, byYear)`; `useReading(list, count)`, which talk is being looked at.
The bar that stays under the header has room before its search: `createPortal(…, bar)`, `bar` from `useTalksContext()`;
it is `null` where the head has no such bar (`sentence` on a laptop).
