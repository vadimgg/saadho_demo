# What a search finds: what a design is given

The part `found` of the section (`<Talks found="leaf" />`) is how the talks a search finds are shown. Each design is
one React component that takes the props below and nothing else. `FindsLeaf.jsx` is the one the page has. `Found.jsx`
stands around it whatever the design: words to begin with, the subjects found, nothing found, and the way to every
talk where the search stays in one subject.

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.found = { moments: { Finds: FindsMoments } }

**The page's own, `leaf`:** each talk is the list's own card (`LeafBelow`, as `../card/CardBelow.jsx`): what was found opens
below the film, which stays whole. The study `turns` has it as a card of two faces instead (`CardLeaf`). Closed it says
on a line of its own what was found ("Asked:", "About:"), and under it quotes two lines of it, what tells most of why
it is here (`FoundLine`, `told.js`), the word lit in them, and "Details" at the end of the last. They are in the voice of
the list's summaries, a question too, so that the title leads. Open it has each thing that was found by itself (`FoundParts`): first the moments one can go to, three and "All 29
times" where there are more than four, then the rest. With one kind chosen in the row over the list, the closed card quotes
that kind, and the open one begins with it. Which cards are open is the list's (`FindsLeaf`), so one whose talk is still
found stays open whatever is typed.

**The way into the theater** (`useWayFound.jsx`; the theater itself: `src/components/talks/theater/README.md`): the list's own sign beside play, with its name.
Where the card quotes what he says it tells when, "Theater 1:35", and nothing stands over his words. It begins at the sentence the word is in
(`sentenceOf.js`), and the word is lit there. Each moment of the open card has the sign at its end (`MomentWay`). Gone in from the open card, one comes
back to it open, the film held in its corner. `CardLeaf` takes another hook in its place, `useWay`: the ways that weren't picked are in
`src/playground/theater-found/`.

**What it is found with** (`ready.js`, handed to the list's page as `loadSource`: `parts/list/ListPage.jsx`): the search in what is written (`src/lib/talks/search.js`) and the one in what is said (`said.js`), with what
they need. All of it is fetched and made in idle moments once a hand or the keyboard comes near the field (`makeReady`, called by the page's
`wake`), so none of it is made while the first letters are typed. Whoever never comes near it fetches none of it.

**For any design:** the row of kinds, the note and "Show more" round the talks (`FoundList`); a hit made into plain things to tell
(`useFinds`); the moments it is said at (`useSaid`); a text cut to its lines between two words (`useCutToFit`); an answer
that keeps its finds as more of it comes (`useSteady`), and keys that leave a film that plays in its place (`useStillKeys`);
how the words found are lit (`found-ink.css`).

`src/studies/talks/found/` holds three more, `room`, `corner` and `stage`, and what they share with each other and with
the playground's `found-beyond` and `found-in-card`: why a talk is here (`Why`), everything it was found by (`Told`), the
film that begins at a moment (`useFoundFilm`), the row (`FoundRow`). The page's own before `leaf`, `rows`, is
`src/studies/talks/FindsRows.jsx`. Take from there before writing it again.

## What it is given

| prop | what it is |
| --- | --- |
| `answer` | what was found (`useFound.js`): `list`, the talks to draw, the likeliest first; `total`, how many there are; `counts`, by kind; `led`, how many each kind has when a talk is counted once, where it is found best; `subjects`; `asked`, the words |
| `talk(id)` | a talk, as the rest of the page has it |
| `most`, `showMore(most)` | how many are asked for, and the way to ask for more: a number, or with `byKind` one for each kind, `{ title: 4, said: 6 }` |
| `choose({ place })` | shows only what is found in one kind of place, or all with `null` (`answer.kind` says which it is); not with `byKind` |
| `within` | the name of the subject the search stays in, or `null` |
| `bare` | the head says the subjects found itself, so the design leaves them out |

A talk in `answer.list` is `{ id, places, text }`. `places` are where it was found, the strongest first, each once:
`{ kind, where, marks }`, and for `said` also `at` (the second), `text` (his words there), `along` (every place it is said
at, 0–1 of the film, the best first) and `read(n)`, which fetches the nth of them, `{ at, text, marks }`.
`excerpt()` and `<Marked>` cut a text around the words found; `--marked`, `--marked-edge` and `--marked-ink` say how they are lit.

## What it may say of itself

| static | what it does |
| --- | --- |
| `few(wide)` | how many are shown at first; needed |
| `byKind` | it asks for some of each kind, and shows them all together |
| `saysSubjects` | it says the subjects found itself |
