# What comes after a talk: what a design is given

At the end of a talk's own page (`../TalkPage.jsx`), after its questions, stands what leads on to another: `next`. A design
of it is one React component. The page's own is `NextCards.jsx`: the list's own cards. The study `opens`, `NextOpens.jsx`, has the rows of the talks' list that open where they stand
(`../rows/TalkOpening.jsx`), the same component here and there; an article's page ends in the same rows (`#components/rows`, filled by `../../articles/ArticleOpening.jsx`). An open row leads into the theater too (`../rows/useRowWay.jsx`), which lies over this page: the page's
own film has stopped by then, for one plays at a time, and `×` brings back the row, its video going on.

**Try another:** a file in `src/studies/talk/` with its stylesheet, and a line in `src/studies/designs.js`:

    STUDIES.talk.next = { light: { Next: NextLight } }

It is then in the Studies panel of `/study/talks/<slug>`, and `?next=light` shows it.
**Pick:** move it here, and give it to `TalkPage` as its `Next` and to `../talk.js` in place of the one there.

| Prop | What it is |
|---|---|
| `next` | the talks to come after this one, the best first, three of them: `[{ talk, kind, reason, href }]` |
| … `talk` | as `talksForPage` gives it: `id`, `title`, `seconds`, `published`, `language`, `tags` …, with its `summary` and `questions`, and `face`: how far across its picture his face is (`src/lib/talks/faces.js`) |
| … `kind` | `related`: this talk's file names it; `goesOn`: the next part of the same full talk, right after this one; `later`: a part further on in it; `also`: the same subject |
| … `reason` | why this one, a finished line in the words of `next` in `content/site/talks.yaml`; `null` for a `related` one with no subject in common |
| … `href` | its page |
| `fullTalk` | the longer talk this one was cut from (35 have one), or `null`: `{ talk, parts: [{ talk, from, to }], href }`, in seconds. **Every design offers it,** as a quiet link beside those that come next, never as one of them: `<FullTalk {...{ fullTalk, words }} />` |
| `talk`, `tags`, `base` | this talk; its subjects, `[{ key, name }]`; the address of the talks: `${base}/${id}` is one's page |
| `words` | the page's words, by group (`content/site/talks.yaml`) |

Which they are, and why, is worked out as the site is built (`src/lib/talks/next.js`): what a talk's own file says
(`related`, `fullTalk`, `copyOf`: `src/lib/talks/talk.js`), then the subjects and the words that talks share. `nextOf(id,
{ most, fits })` gives more of them, or only some.

**At the film's end** is another question, and not this page's alone: every film of the site ends the same way, for it is `../Film.jsx`
itself that shows it (`useAtEnd.jsx`). A place writes `<Film {...film} />` and nothing else. The picture goes to dusk, a ripple, a
silence, and the talk that comes next fills the place (`HushDawn.jsx`); the player is gone by then, never under it. Which one that is, is a
small file for each talk (`/talks/next/<talk>.json`), fetched once the film has begun, as the design's code and that talk's picture are.
What is given to a design:

| Prop | What it is |
|---|---|
| `talk` | the talk that is over |
| `next` | `{ talk: { id, title, seconds }, reason, href }`; or `null`: nothing comes next, or it couldn't be fetched, or it has no theater where one is to come back from this one (`../theater/README.md`). It may come late |
| `onAgain()` | the film once more, from its beginning. The still's own sign to play is put away meanwhile, so it has a button for that, the first in it: the keyboard goes there from the player |
| `words` | the words of `content/site/talks.yaml` |

`href` is the next talk's page, and in the theater its theater. It is taken off by a fade as "Play again" or another film begins, as its card
is turned or its row closed; a design does nothing for that. To try one: `STUDIES.talk.end = { name: { AtEnd } }`, which is seen on a
talk's page; `null` leaves the still as it was. To pick one: `importOwn` in `useAtEnd.jsx`.

**Something only a design being tried needs** is made in `src/studies/StudyTalk.astro`, in `forNext`: each thing in it is a
prop. So no finished page carries it. When the design is picked it moves to `talkPages.js`.

**The way over.** The pressed picture becomes the film on the next page (`../wayOver.js`), as a card's in the list does. A design does
nothing for it but say which picture: `data-next` on what holds the link and its picture, and `data-becomes-film` on the picture, if it
isn't the only `TalkStill` there. That one is shown as it is at the moment the page is left. What leaves the page by script says so itself
(`letGoOver`; at a film's end `useHush.js` does). From one theater to the next the film stays where it is (`../read/sheet/fromTheater.js`).

**Its room** is as wide as the page, which is as wide as its film. One that wants to be on the words' edge has
`width: var(--words-w)`, one that needs more takes it itself. The room over it is the design's own too: `--part-space`, as the
page has between its parts. While the film still plays it stays in sight over this too (`../useStayingFilm.js`).

**The rules a design keeps:** those of AGENTS.md. It draws the same in the built page and as the browser takes over; each
talk is one link; with script off all of them can be reached.
