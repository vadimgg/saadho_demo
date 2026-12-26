# The head of the talks: what a design is given

The talks page is a head that finds a talk, and a list. The head is the part `find` of the section
(`<Talks find="daybreak" />`); each design of it is one React component that takes the props below and
nothing else. `FindDaybreak.jsx` is the one the page has; three parts of it are designs of their own ("Its parts", below).

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.find = { doors: { Find: FindDoors } }

It is then in the menu at the head of `/study/talks`, and `?find=doors` shows it.

| Prop | What it is |
|---|---|
| `words` | `content/site/talks.yaml`: `words.sentence`, `.subjects`, `.list`, `.search`; `words.features` are the switches. New words go in that file, and their names in `src/lib/talks/features.js` |
| `subject` | what is chosen, `null` for everything: a subject (below), and `isTag` |
| `everything` | the choice of no subject: `{ name, count, on, link }` |
| `saved` | the reader's own list, kept on their device: `{ name, count, on, link }`; `null` while there is none, and without the feature `save`. `subject` is `null` when it is on show |
| `topics` | the topics that have talks: subjects, each with `open` (it, or a tag met in it, is chosen) and `tags`, its own subjects |
| `index` | the same, with those that have no talk just now (`count` 0, with this language and length): for a menu whose rows keep their places while the language is chosen. `SubjectList` draws them pale, not to be pressed |
| `among` | the topics chosen together, their keys in the taxonomy's order, or `null`. `subject` is `null` then |
| `first` | the subjects to offer first (`first:` in talks.yaml) |
| `ways` | the language and the length, those switched on: `[{ key, name, value, said, options: [{ value, label, lang, count }] }]`. `value` is `null` for any; `said` is how a sentence says it ("in Hindi") |
| `choose(change)` | makes a choice: `{ language: 'hi' }`, `{ length: null }`, `{ topic: null, tag: null }`, `{ among: ['mind', 'emotions'] }` for any of these topics. Another subject, several, or everything is a step that Back undoes, and takes the one before it off; the language and the length stay |
| `count` | how many talks are on show |
| `search` | `{ q, type(words), close(), open(), wake() }`: `q` is `null` while nothing is searched for; then what is found stands in place of the list. `open()` begins with an empty field, at the page's top, as a step that Back undoes: for a phone, where searching takes the page. `wake()` fetches what the search needs, just before it is used (`SearchField` does it) |
| `tools` | a study's menu. Draw it as it is, first in the element it belongs to, which is `position: relative` or sticky and has `data-part="find"` |
| `children` | the count, the list and "Show more talks": the head decides where they stand |
| `goOn` | the talk that was left part way, for `<GoOn {...goOn} />` (`../GoOn.jsx`), or `null`. The count's line says it; a head with `saysCount` may |
| `list(end)` | the same, for a head with something of its own at the right end of the count's line, 44px high: `{list(<QuietWays … />)}` in place of `{children}`. After it is narrowed, "Show everything" stands before it; what has no room goes to a line under it |
| `list(end, { cell })` | the same, with something of the head's own **among the talks**: `list(null, { cell: <Head … /> })`. From 1024px it is the last place of the first row; where the newest stands large, that is over the film's words, which keep clear of it however high it is. Below that it has a row of its own: after the newest where that stands large, else before the talks (always so with the cards `opens`, which are all alike). In the page's order it stands there too. It keeps its place where no talk is found; while the page is searched there is no list, and no cell |

A **subject** is `{ key, name, count, on, link }`. `link` goes on an `<a>` as it is, `<a {...subject.link}>`:
its address, `aria-current`, and what a plain press does. So it opens in a new tab, and works without script.
`count` is how many talks there would be if it were chosen now, the language and length staying.

**What a head asks of the page around it**, said once of the component, `FindLeaf.wide = true`. A head that says
nothing has the page as it is.

| It says | What it gets |
|---|---|
| `wide` | the list has the page's whole width: three columns from 1024px (the rows of `opens`, narrower things, from 1220px), the newest film over two of them with its words in the third; what is found stands in threes too. Below that nothing changes |
| `saysCount` | the count's line is left out: it is only read aloud (`role="status"`), and the head says what it likes of it (`count`, `ways`, `everything.link`, `goOn`). Where no talk is found the line stands all the same, with "Show everything". A study's two menus, the head's and the cards', both come in `tools` |
| `tagLinks` | in the list of every subject at the page's foot each tag is a link of its own |
| `keepsCell` | it gives the list a `cell`: as many talks are shown as make whole rows with it |

A head may also set a few things of the list by custom properties on its own root: no place for the cell just now, no
room over the talks, the newest from edge to edge on a phone, or as large as ever in a list that has closed up beside
something. `src/components/talks/talk-list.css` names them; `FindCorner` uses them all.

**Pieces of a head**, none of which says how it looks. Here, beside the page's own:

- `usePlaces(props)`: the subjects in the five places of `places` in talks.yaml. Given a head's props it returns
  `places` (each `{ name, hint, keys, topics, isOpen, open() }`), `here` (the open one), `name` (what is on show),
  `inside` (the subjects to go on to) and `back` (`{ to, link }`: a tag to its topic, a topic to its place, a place to
  everything). A topic that no place names stands in the first.
- `TopBar`: the way back and the search, over what is open; given children, its name between them.
  `SubjectWords`: subjects as words in a picture. `EveryWord`: "Every subject", to be pressed.
- `QuietWays`, given to `list(…)`: "Language, length", and the reader's saved talks, on the count's line. Its rows lie
  over the list, as wide as the nearest positioned element.
- `useSeek(search, field)`: begins a search in the same press as the focus. `useFocusAlong(head, view)`: the keyboard
  goes to the name of what was opened, and back to the word that opened it (`data-opens`).

In `src/studies/talks/`, for heads being tried:

- `DayLine`, `HoursPainting`: the places along a brushed line with the sun at the one that is on, and one painting in as
  many hours, which turns from one to the next (`hours`). `useGlide(head, view)`: what a press moves goes softly.
- For a head whose words stay where they are: `useFocusKept(head, view)`, which moves the keyboard only when what had
  it is gone, and `useMadeRoom(ref, view)`, for the list that makes room under them.
- `WordLine`: a few plain words in one line, as many as fit; what is on show and isn't one of them takes the last place.
  `SubjectIndex`: every subject on the bare paper, in columns, the language and the length at its foot.
  `useUnfoldInPage(place, over)`: something unfolds in the page, and what stands under it glides down.

**The rules a head keeps**

- It has the page's `<h1>`, its own room at the top (`--nav-h` and more), `.container` or its own width,
  and `--section-y` at its foot. A dark one says `data-nav="dark"` on the dark part, and the header turns light.
- It must draw the same in the built page and as the browser takes over: what depends on the screen's
  width (`useMediaQuery`) is not there in the first drawing.
- What is shared stands beside it: `SubjectSheet` (every subject, on the forms' sheet), `Ways` (language and
  length), `SearchField`, `StayingBar` (what is on show, under the header once the head has gone by; `upwards`: only on the way
  back up; `every`: with a word at its right for every subject); in `src/components`, `Chip`, `PenIcon`, `talks/SubjectList`. `SubjectSheet` and `SubjectList` take `tagLinks`: under
  each topic its tags, each to press. `SubjectSheet` with `wide` lies across a laptop's page in three columns, all
  names in one look, with everything at its head and the language and the length in one quiet row. Columns are the `columns` of the class given to the list, and `--subject-rule: 0`
  takes the lines between the topics away; `--subject-words` is the colour of the tags to press.
- Without script a laptop shows the list of every subject at the page's foot too (`#every-subject`): there the head can lead.

## Its parts: `tags`, `search`, `filters`

The head `daybreak` is a sky with a title in its night. What else stands in it are three parts, each chosen by itself
(`<Talks find="daybreak" tags="places" search="night" filters="sheet" />`), so any goes with any.

| Part | What it is | The page's own |
|---|---|---|
| `tags` | how one comes to subjects quickly | `TagsPlaces`: five places in the mist |
| `search` | the search at rest, and how it changes as it is pressed and written in | `SearchNight`: a field in the night |
| `filters` | how every subject, language and length open | `FiltersSheet`: a sheet unfolding from what was pressed. Studied: `FiltersLeaf`, the wide one |

**Try another:** a file in `src/studies/talks/` (`TagsRail.jsx`, `SearchRise.jsx`, `FiltersFold.jsx`) with its stylesheet, and
a line in `src/studies/designs.js`. Nothing else is touched, `FindDaybreak` least of all.

    STUDIES.talks.search = { rise: { Search: SearchRise } }

Its menu is then at its place on `/study/talks`, and `?search=rise` shows it, beside `?tags=rail&filters=leaf`. A part with one
design has no menu.

**Each is given** all that the head is given (the table at the top: `words`, `topics`, `first`, `ways`, `choose`, `search` …), and:

| Prop | What it is |
|---|---|
| `one` | what is on show, `{ name, … }`: the reader's own list, a subject or a place; `null` for everything |
| `places` | the five places, each `{ name, hint, topics, isOpen, open() }` (`usePlaces.js`) |
| `openAll(e)` | opens the filters, given the event of the press |
| `finding` | something is searched for: the field is in use, what is found stands under the head, and the tags are gone |
| `held`, `hold(true)` | the field is in use before anything is searched for: a design says so with `hold(true)`, where it grows or shows something at the press. It ends as a search begins or a subject is chosen |
| `field` | the ref for the search's `<input>` |
| `seek()` | begins a search from anywhere, in one press: the page goes to its top as a step that Back undoes, and the focus into `field` |
| `begin()` | for a press on the field: on a phone it seeks, elsewhere it does nothing |
| `close()` | ends the search, and `held` |

**What each must do**

- **`Tags`**: one element, whose top is the first line of words (the sun stands `--rise` over it). A subject is
  `<a {...subject.link}>`, a place `<button onClick={place.open} data-opens={place.name}>`, so the focus finds its way back.
  Choosing is all it does: the head then goes in by itself, whatever was pressed. What stands in the mist there is
  `Tags.Inside`, if the design has one of its own: given `subjects`, `counts` (say how many), `backTo` (the link of the
  chosen one, pressed again) and `className`, as `SubjectWords`, which it is otherwise. If a phone has "Every subject" among
  the tags (`EveryWord`), it says so, `Tags.saysEvery = true`, and the count's line leaves it out there.
- **`Search`**: always has its `<input ref={field}>` while `finding`, from the first drawing, or a phone keeps its keyboard
  down. Typing is `search.type(words)`; `search.wake()` on focus; Esc and its × are `close()`. `SearchField` does all this,
  and takes its colours from `--field-*`. If it shows something while `held`, a press elsewhere and Esc call `close()`
  (`useDismiss`, `lib/hooks.js`). A design whose field goes away gives the focus back to what opened it.
- **`Filters`**: is always there, once, at the top of the list and as wide as it, and draws nothing until it is opened: give
  `controllerRef.current` an `open({ button, touch })` and a `close()`. A sheet goes into `document.body`; what unfolds in the
  page may stand where it is. The words that open it, at the end of the count's line, are `FiltersLine`, or its own
  `Filters.Line`: given all of the above, and `everySaid` (a phone has "Every subject" among the tags). That line is 44px
  high, and gone while something is searched for.

**What the head promises**

- The search has a row of its own, `--field-h` high, as wide as the page's column and `position: relative`, so a design can be
  laid over anything by measures. Over it is the title, `--title-h` high, `--gap` between them; over that `--lead`, and the
  header, `--nav-h`. So `top: calc(-1 * (var(--title-h) + var(--gap)))` is the title's top, and `calc(-1 * var(--search))` the
  head's. The words in the mist begin `--open` under its foot. What it lays out while it is in use lies over the films.
- `Search.over = 'title tags'` (or one of them): these fade while it is in use, and keep their room.
- To stand in the header's line it asks for it, `useNavGives(held || finding ? 'all' : null)`: the header steps away, or with
  `'middle'` its links and Donate alone, `'end'` Sign in (`src/nav/useNavGives.js`).
- `is-held`, `is-finding` and `is-within` stand on the head's root, for a design's own rules (`.is-held .search-rise__panel`).
- The sky moves by itself: down as something is chosen, as far as the words in the mist ask (measured, so they may be as many
  lines as they like), and a little up while something is found. Night is behind the search, morning behind the tags:
  `--on-dark` over the one, `--ink` over the other.
- The head is as high as its tags ask, and never gets shorter as one goes in. The first film should begin above 640px at
  1265 × 800, and most of it be seen at 390.
- **A part can change its measures:** `TagsRail.root = 'tags-rail'` puts that class on the head's root, and the design's own
  stylesheet sets there, for each width, what it needs: `--lead`, `--title-h`, `--gap`, `--field-h`, `--open` (from the search to the words in
  the mist), `--rise` (how high the sun stands over them), `--dusk` (how much night lies behind title and search), `--under` (how
  far the sky goes on under the tags), `--found` (the room under the field while something is found). The sky follows them all.
  A class of its state takes room away while it is in use (`.search-rise.is-finding { --title-h: 0px; }`). That is at once, so
  what is seen to move is for the design to move, by `translate`.
