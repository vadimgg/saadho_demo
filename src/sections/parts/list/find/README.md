# The head of a list: what a design is given

The talks' page and the articles' are both a list with this head, the pill (`../bar/`) and the foot (`../more/`). What a page hands them,
its items, words, picture and what is only its own, is told in `../ListPage.jsx`; its colours, and where its picture stands, in `../look.css`.
Nothing here asks which page it is on. It was made for the talks: where these pages say a talk or a film, it is one item of the list.

The talks page is a head that finds a talk, and a list. The head is the part `find` of the section
(`<Talks find="daybreak" />`); each design of it is one React component that takes the props below and
nothing else. `FindDaybreak.jsx` is the one the page has; three parts of it are designs of their own ("Its parts", below).

**Try another:** a file in `src/studies/talks/`, and a line in `src/studies/designs.js`:

    STUDIES.talks.find = { doors: { Find: FindDoors } }

It is then in the Studies panel of `/study/talks`, and `?find=doors` shows it. The element that is the head has
`data-part="find"`, for the panel's line round it.

| Prop | What it is |
|---|---|
| `words` | the page's, in the groups of `content/site/talks.yaml`: `words.sentence`, `.subjects`, `.list`, `.search`; `features`, of the context, are the switches. New words go in that file, and their names in `src/lib/talks/features.js` |
| `subject` | what is chosen, `null` for everything: a subject (below), and `isTag` |
| `everything` | the choice of no subject: `{ name, count, on, link }` |
| `saved` | the reader's own list, kept on their device: `{ name, count, on, link }`; `null` while there is none, and without the feature `save`. `subject` is `null` when it is on show |
| `topics` | the topics that have talks: subjects, each with `open` (it, or a tag met in it, is chosen) and `tags`, its own subjects |
| `index` | the same, with those that have no talk just now (`count` 0, with this language and length): for a menu whose rows keep their places while the language is chosen. `SubjectList` draws them pale, not to be pressed |
| `among` | the topics chosen together, their keys in the taxonomy's order, or `null`. `subject` is `null` then |
| `first` | the subjects to offer first (`first:` in talks.yaml) |
| `standing` | the same, with those that have no talk just now (`count` 0, with this language and length): for a row that keeps its places |
| `ways` | the language and the length, those switched on: `[{ key, name, value, said, options: [{ value, label, lang, count }] }]`. `value` is `null` for any; `said` is how a sentence says it ("in Hindi") |
| `choose(change)` | makes a choice: `{ language: 'hi' }`, `{ length: null }`, `{ topic: null, tag: null }`, `{ among: ['mind', 'emotions'] }` for any of these topics. Another subject, several, or everything is a step that Back undoes, and takes the one before it off; the language and the length stay |
| `count` | how many talks are on show |
| `search` | `{ q, type(words), close(), open(), wake() }`: `q` is `null` while nothing is searched for; then what is found stands in place of the list. `open()` begins with an empty field, at the page's top, as a step that Back undoes: for a phone, where searching takes the page. `wake()` fetches what the search needs, just before it is used (`SearchField` does it). `finds`: what is found stands there. `scope`: what `useFound` is given of the page ("Its parts", `Search`) |
| `children` | the count, the list and "Show more talks": the head decides where they stand |
| `goOn` | the talk that was left part way, for `<GoOn {...goOn} />` (`GoOn`, the page's own: `sections/Talks/GoOn.jsx`), or `null`. The count's line says it, unless that talk stands right under it and says so itself (`Cards.saysGoOn`); a head with `saysCount` may |
| `list(end)` | the same, for a head with something of its own at the right end of the count's line, 44px high: `{list(<QuietWays … />)}` in place of `{children}`. After it is narrowed, "Show everything" stands before it; what has no room goes to a line under it |
| `list(end, { cell })` | the same, with something of the head's own **among the talks**: `list(null, { cell: <Head … /> })`. From 1024px it is the last place of the first row; where the newest stands large, that is over the film's words, which keep clear of it however high it is. Below that it has a row of its own: after the newest where that stands large, else before the talks (always so with the cards `opens`, which are all alike). In the page's order it stands there too. It keeps its place where no talk is found; while the page is searched there is no list, and no cell |

A **subject** is `{ key, name, count, on, link, change }`: `change` is what `choose` is given for it. `link` goes on an `<a>` as it is, `<a {...subject.link}>`:
its address, `aria-current`, and what a plain press does. So it opens in a new tab, and works without script.
`count` is how many talks there would be if it were chosen now, the language and length staying.

**What a head asks of the page around it**, said once of the component, `FindLeaf.wide = true`. A head that says
nothing has the page as it is.

| It says | What it gets |
|---|---|
| `wide` | the list has the page's whole width: three columns from 1024px (the rows of `opens`, narrower things, from 1220px), the newest film over two of them with its words in the third; what is found stands in threes too. Below that nothing changes |
| `saysCount` | the count's line is left out: it is only read aloud (`role="status"`), and the head says what it likes of it (`count`, `ways`, `everything.link`, `goOn`). Where no talk is found the line stands all the same, with "Show everything". |
| `tagLinks` | in the list of every subject at the page's foot each tag is a link of its own |
| `keepsCell` | it gives the list a `cell`: as many talks are shown as make whole rows with it |
| `keepsList` | a search opens over the list and changes nothing under it: the page isn't moved, and the list stays, as the head likes to show it, until what is typed has its answer. Then the list goes by light as what is found comes, at the page's top, and the same back once the field is empty, which doesn't end the search (`ListOrFound.jsx`). `search.finds` tells the head which of the two is in sight. `search.open({ atTop: true })` goes to the page's top all the same |
| `takesTurns` | with `keepsList`: once there is an answer, all that is in sight fades where it stands, and only then is the one exchanged for the other (`useTurn`). `search.answered` turns first, `search.finds` when it has faded; what of the head goes with the list fades in between |
| `takesBarSearch` | with `takesTurns`: a search that began in the bar goes on in the head's own field, once one scrolls up to it ("The bar that stays") |
| `saysSubjects` | with `keepsList`: the head says the subjects a search finds, and offers some where nothing is found, so what is found leaves both out. `search.answer` is the last answer (`found/useFound.js`: its `asked`, `subjects`, `counts`), `null` until there is one |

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
- `QuietWays`, given to `list(…)`: the two names, language and duration, and the reader's saved talks (`SavedWord`), on the count's line. The
  word becomes the head of a paper that grows out of it over the list, and folds back into it (`useGrowsFromWord` has the numbers, quiet-ways.css the
  movement: one clip, and a shadow scaled with it).
- `Ways`: the language and the length, a row of a few words each. One light lies behind the chosen word and glides to the next (`useLightGlides`), here and in the pill.
- `Ways` with `plain`: the language and the length as plain words, nothing marked while nothing is chosen (`PlainWay`). `--way-gap` is the
  room between two words, `--way-name` the width of a name that stands in a column.
- `BrushLine` (`src/components/icons`): the brush's line under a word, drawn as one is near it. What it stands in says `--near: 1`.
- `useSeek(search, field)`: begins a search in the same press as the focus. `useFocusAlong(head, view)`: the keyboard
  goes to the name of what was opened, and back to the word that opened it (`data-opens`).

- **Every subject in the page itself**, the five places in place of a row of words, and one of them unfolded: `useEverySubject()`
  keeps what is open. `byPlace(index, words.places)` (`inPlaces.js`) gives the places with their topics.
  - `PlaceDoors` is the five of them, one under another: a place's name, and under it in a few words what is in it. It has two shapes. While none is open they
    stand in the middle; as one opens the names glide to the left, at their own heights, and its topics with their subjects come beside them, on the place's own
    line. Under 620px of room they unfold under it. Its home gives it the width of the second shape from the first, `PLACES_WIDE.open` less its own room at the
    sides (`placesWide.js`), stands still, and shows the middle of it, `PLACES_WIDE.closed` wide, while none is open: only its two sides move, at the pace `--opens`.
    So the names go one straight way, and nothing on it has to be told of the home. Where the home is drawn anew for each frame (a clip, a height) it says `--by-frame: 1`, and the names go in one step with it (`useUnfolds`). On any ground (`--door-name`, `--door-hint`, `--door-on`). The search's own glass (`SearchMenu`) and the pebble's paper (`../bar/PebbleSubjects.jsx`) are made of it.
  - `PlaceTopics` is what is in one place: a line to each topic (`--line-name`, `--line-word`, `--line-on`, and `--after`, the room under them); under 440px a
    topic is one more step, and `subjects.all` before its subjects leads to all of its talks.
  - `useOpenPlace` says which of it is there to be seen, and `useUnfolds` moves it: what stands under what opens glides down, a line comes once there is room for it, and
    what folds goes by light. Its markup says what is what, `data-shifts` (to the side), `data-glides`, `data-unfolds`, `data-comes`; where it slides (`data-scrolls`) what opens is brought into sight.
  - `carryWord` takes the pressed word to its bead, or to its place in a row.
- **A glass that grows into what it opens:** `useMenuRoom` says how high that is and may be, `useFoldsAsOneGoes` folds it as one scrolls on, `useUntilFolded` says
  whether it is folding still. `useFromSeen` moves the parts of something that got another shape from where they are seen: for what the page's
  scroll draws together too, which no CSS transition moves.
- **`BeadRow`**: subjects strung on one gold thread, which is wound round the lit one. It says where the light is (`--at`, `--i`, `data-goes`, `--far`:
  `useGoes`), brings a lit bead into sight where the row slides (`useInSight`; before the first paint `litInSight.js`, which Talks.astro writes into the page),
  and has a last bead for a subject with none of its own, which comes and goes with it (`useLastComes`). How a bead is lit is its `look`:
  the page's own, `STRUNG` (`BeadThread.jsx`), or another to try, as the playground's `lit-bead` and `subject-beads` do. Another place's colours are set
  on the row: `--bead-word`, `--bead-lit`, `--bead-glass`, `--bead-glass-near`, `--bead-ring` (`bead.css`).
- `quickWords(props)`: `first` by the short names in `short` of talks.yaml ("Fear" for "Fear & Depression"), for a few words together.
  `useSearchInUse`: for a search that shows words before anything is written: a press elsewhere, Esc, and the arrows from the
  field through the words in the mist. `useOpensUnseen`: whether it opens without having been in sight (called from the bar, or
  open as the page came), and so without its movement.

In `src/studies/talks/`, for heads being tried:

- `SearchLine`: a line that is searched in. What stands in it (its children) gives way as the magnifier goes from its right
  end to its left and draws the brush's line; `large`: what is typed stands in a title's letters where the title was. It is as
  wide as its place, 52px high, and needs `words, search, choose, finding, onOpen` and a ref for the input.
- `WordLine`: a few plain words in one line, as many as fit, the brush's line going from the one to the next; what is on show and isn't one of them takes the last place.
  Given `found`, the same line answers a search: those words come forward with their counts, the others bow and give way (`useWordsGlide`), and all go back
  after. `useAnsweringWords(search, subjects)` says which they are. Given `stroke` and `isWriting`, its line becomes the one that is written on (`useStroke`).
  `WrittenTitle`: "Talks", and "on Love" written after it.
- `PlaceWords`, the five places as one row of words, and `PlaceLines`, what is in the open one under it: for a head whose line of words turns into the
  places (`FindLine`). `useRowTurns` turns the one row into the other word by word, so it is never empty, and takes the keyboard along; `useRoomOpens`
  lets what stands under all of it glide down.
- `SearchOnPaper`: words to look by, or the first of what is found, on a paper under the field (`SearchPaper`).

**The rules a head keeps**

- It has the page's `<h1>`, its own room at the top (`--nav-h` and more), `.container` or its own width,
  and `--section-y` at its foot. A dark one says `data-nav="dark"` on the dark part, and the header turns light.
- It must draw the same in the built page and as the browser takes over: what depends on the screen's
  width (`useMediaQuery`) is not there in the first drawing.
- What is shared stands beside it: `SubjectSheet` (every subject, on the forms' sheet), `Ways` (language and
  length), `SearchField`, `StayingBar` (what stays at hand once the head has gone by: below, "The bar that stays"); in `src/components`, `Chip`, `PenIcon`, `talks/SubjectList`. `SubjectSheet` and `SubjectList` take `tagLinks`: under
  each topic its tags, each to press. `SubjectSheet` with `rows` lies over the page's column, each topic a line with its
  tags beside it (`SubjectList`'s `rows`; a topic's `begins` leaves room over it), all of it in one look; with `wide` it lies across a laptop's page in three columns, all
  names in one look, with everything at its head and the language and the length in one quiet row. Columns are the `columns` of the class given to the list, and `--subject-rule: 0`
  takes the lines between the topics away; `--subject-words` is the colour of the tags to press.
- Without script a laptop shows the list of every subject at the page's foot too (`#every-subject`): there the head can lead.

## Its parts: `tags`, `search`

The head `daybreak` is a sky with a title in its night. What else stands in it are two parts, each chosen by itself
(`<Talks find="daybreak" tags="beads" search="rise" />`), so any goes with any.

| Part | What it is | The page's own |
|---|---|---|
| `tags` | how one comes to subjects quickly | `TagsBeads`: small beads of dark glass on a gold thread, in one row under the search; the thread is wound round the chosen one. Studied, the page's own until then: `TagsPlaces`, five names in the mist |
| `search` | the search at rest, and how it changes as it is pressed and written in | `SearchRise`: one pill with "Every subject", for which its glass grows; pressed, the dawn rises into the title's place. Studied, the page's own until then: `SearchNight`, a field in the night |

**Try another:** a file in `src/studies/talks/` (`TagsRail.jsx`, `SearchDeep.jsx`) with its stylesheet, and
a line in `src/studies/designs.js`. Nothing else is touched, `FindDaybreak` least of all.

    STUDIES.talks.search = { deep: { Search: SearchDeep } }

It is then in the Studies panel of `/study/talks`, and `?search=deep` shows it, beside `?tags=rail`. A part with one
design isn't listed there.

**Each is given** all that the head is given (the table at the top: `words`, `topics`, `first`, `ways`, `choose`, `search` …), and:

| Prop | What it is |
|---|---|
| `one` | what is on show, `{ name, … }`: the reader's own list, a subject or a place; `null` for everything |
| `hint` | for `Search`: what the empty field says where the tags have what is chosen lit (`Tags.stays`): "Search in these 8 talks". `one` is then `null`, so it isn't said twice. `useHintComes` lets it come by light |
| `places` | the five places, each `{ name, hint, topics, isOpen, open() }` (`usePlaces.js`) |
| `openAll(e)` | opens the filters, given the event of the press; with `Search.opens`, the menu in the search's own glass, and closes it |
| `every` | with `Search.opens`: what is open of the menu (`useEverySubject`), so a word that opens it says so (`EveryWord`, `isOpen`), with `isShown`, it is open or folding still, and `chosen`, the name of what is on show. Else `null` |
| `carry(word, layer)` | takes a word that was pressed to where the tags say it (`Tags.lit`), drawn in `layer` on the way; nothing where they don't |
| `finding` | the field is searched with (on a phone from the press on). Tags, count's line and films stay until there is an answer (`search.answered`), fade together, and then what is found comes (`search.finds`); the same way back. The head does all that |
| `held`, `hold(true)` | the field is in use before anything is searched for: a design says so with `hold(true)`, where it grows or shows something at the press. It is false while `finding` is true, and ends with the search or as a subject is chosen. Emptied, the field stays in use where it was held |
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
  the tags (`EveryWord`), it says so, `Tags.saysEvery = true`, and the count's line leaves it out there; `'always'` leaves it
  out at every width, but not once a subject is chosen. Shorter names for a few subjects are `words.short[key]` (`short` in talks.yaml).
  - **`Tags.stays = true`** (`TagsBeads`): they say themselves what is chosen, so nobody goes in: title, search, tags and sky stay
    as they are, only read aloud the title says "Talks on Loneliness". `choose` doesn't scroll; the count and the films go by light
    and the new ones come (`useListTurn.js`), where they begin if one is further down. The count's line names the subject, and has
    "Show everything" beside it: that is how a finger takes a subject off (a press on the lit one does it too, but nothing on it says so). While something is found they stay in sight, and so does
    the sky, unless the search has their room (`Search.over`). They light what is on show, `one`, and let it go with `everything.link`.
  - **`Tags.lit`** (`TagsBeads`): a selector of the word in them that says what is chosen, for `carry`.
  Given `everySaid`, the search holds that word, and the tags leave it out. `Tags.says = 6`: how many of `first` stand among them.
- **`Search`**: always has its `<input ref={field}>` while `finding`, from the first drawing, or a phone keeps its keyboard
  down. Typing is `search.type(words)`; `search.wake()` on focus; Esc and its × are `close()`. `SearchField` does all this,
  and takes its colours from `--field-*`. If it shows something while `held`, a press elsewhere and Esc call `close()`
  (`useLeave`, `lib/hooks.js`). A design whose field goes away gives the focus back to what opened it.
  - **It shows an answer of its own** with `useFound(asked, { ...search.scope, kind: null, most: 4 })` (`found/useFound.js`), drawn once
    something is asked, and `Place` (`studies/talks/FoundTalk.jsx`) for where a talk was found: `{ place, talk, text, asked, most }`. Kept
    from `search.type`, the page's own search doesn't begin.
  - **`Search.saysEvery = true`**: it holds "Every subject" itself, so the count's line leaves it out at every width, but not once
    a subject is chosen, where the search isn't in sight.
  - **`Search.opens = true`** (`SearchRise`): "Every subject", wherever it stands in the head, opens in the search's own glass and no sheet, on a phone too. The
    glass grows down out of the pill (`SearchMenu`), gets wider for the place that is open, and goes back the same way: by "Every subject" again, Esc, a press
    beside it, a choice, or as one scrolls on. It lies over the page, and nothing there moves; the head has `is-choosing` meanwhile, and the bar waits
    until it has folded. The field and the menu are two uses of one glass: writing folds the menu, and "Every subject" gives back the field that was pressed. What was
    searched for stays, and a subject chosen then is searched in. The filters' sheet is then only for a bar that stays and has nothing of its own to open.
  - **`Search.More`**: a component of its own for more words, given what the search is given and `said`, how many of `first` the tags
    say already. It stands with the tags, goes up with them and fades with them; placed by `position: absolute; top: 100%` it is in
    the room that opens under them as the sky is lifted.
  - **`Search.onNight = true`**: what is found stands on the night the design lays under it, and wears its colours (`studies/talks/search-sky.css`,
    `data-found`). Its ground, and the sky (`.find-daybreak__sky`: its
    height, its paper `::after`), are the design's to change; the head counts as dark then, for the header, the bottom bar and the bar that
    stays. `--valley` is the page's picture, for a background.
- **The filters' sheet** (`FiltersSheet`, not a part to choose): is there, once, wherever something can open it (the head's or the bar's "Every subject", unless both have their own way), at the top of the list and as wide as it, and draws nothing until it is opened: it has
  `controllerRef.current` with `open({ button, touch })` and `close()`, and goes into `document.body`. The word that opens it, at the end of the count's line, is `FiltersLine`: one door, "Subjects,
  language, length", or what is set of the last two. With `everySaid` (`'phone'` or `'always'`) the head says "Every subject" itself, and `FiltersLine` has only "Language,
  length" there (`QuietWays`). That line is 44px high, one row at 360 too, and gone while something is searched for.

**What the head promises**

- The distances are one scale (the top of `find-daybreak.css`): near for what belongs together (`--gap`, and `--list-top` from the
  count's line to its films), well apart for another thing (`--lead`, and `--pause` from the words in the mist to the line under them), and
  the open valley (`--open`). So a design has no margin of its own over its first line or under its last. A low window has each shorter.
- The search has a row of its own, `--field-h` high, as wide as the page's column and `position: relative`, so a design can be
  laid over anything by measures. Over it is the title, `--title-h` high, `--gap` between them; over that `--lead`, and the
  header, `--nav-h`. So `top: calc(-1 * (var(--title-h) + var(--gap)))` is the title's top, and `calc(-1 * var(--search))` the
  head's. The words in the mist begin `--open` under its foot. What it lays out while it is in use lies over the films.
- `Search.over = 'title tags list'` (or some of them): these fade while it is in use, and keep their room; `list` is the count's line and
  the films. They come back once what was found has gone.
- To stand in the header's line it asks for it, `useNavGives(held || finding ? 'all' : null)`: the header steps away, or with
  `'middle'` its links and Donate alone, `'end'` Sign in (`src/nav/useNavGives.js`, which has the others: `'foot'` is the bottom bar).
- `is-held`, `is-finding`, `is-answered`, `is-turning` (all fades), `is-found` and `is-within` stand on the head's root, for a design's own rules (`.is-held .search-rise__panel`).
- As one comes to the page the head arrives, once: the title, the search, the beads one by one, then the list, and behind them the dawn (`components/arrive/pageComes.js`;
  `find-daybreak.css`, "The page opens"). It moves the search's place by `transform` and `opacity`, never the design itself. Tags of another design are there at
  once, unless they say `animation: var(--arrives, none) …` as `bead-row.css` does. The studies and the playground leave it out.
- The sky moves by itself: as something is chosen it follows the words in the mist, down or up (measured, so they may be as many
  lines as they like, and the sun always stands `--rise` over the first), and a little up while something is found. Night is behind the search, morning behind the tags:
  `--on-dark` over the one, `--ink` over the other.
- The head is as high as its tags ask, and never gets shorter as one goes in. The first film should begin above 640px at
  1265 × 800, and most of it be seen at 390.
- **A part can change its measures:** `TagsRail.root = 'tags-rail'` puts that class on the head's root, and the design's own
  stylesheet sets there, for each width, what it needs: `--lead`, `--title-h`, `--gap`, `--field-h`, `--open` (from the search to the words in
  the mist), `--pause`, `--rise` (how high the sun stands over them), `--dusk` (how much night lies behind title and search), `--under` (how
  far the sky goes on under the tags), `--found` (how far under the field's foot what is found begins; less than nothing for a field
  that went up), `--films` (how much light the count's line and the films keep under a search that lies over them, 1 by itself),
  `--lift` (how far up the sky, and the tags with it, stand), `--clear` (how much further up the sky goes once there is
  an answer; a third of `--open` by itself), `--sky` (the time and easing of both: `var(--dur-unfold) var(--ease-unfold)`), `--sink` (how far down the sky alone stands),
  `--gives` and `--wait` (the time and easing with which the title and the tags give way and come back, and how long they wait before it), `--comes` (how long the list, or what is found, takes to come, and after how
  long). The sky follows them all.
  They may be set for a state (`.search-rise:is(.is-held, .is-finding) { --lift: calc(var(--title-h) + var(--gap)); }`). Only `--lift`, `--clear`
  and `--sink` glide, by `--sky`; the search itself is the design's to move, by `translate`. With reduced motion what `--lift` lifts stands there at once,
  for the room it opens is needed: a design's own `translate` for it isn't multiplied by `--motion`.
- On a phone "Subjects" and "Talks" are no headings over what is found (`data-found="plain"`), so talks are to be seen over the keyboard.

`SearchOneBox.jsx`, the talks’ own `Search`: SearchRise as one box for both. Pressed, the subjects open under it in SearchFiltered’s sheet, and one can write; a chosen subject stands in the pill with its ×.

## The bar that stays: `bar`

What is at hand while one scrolls: where one is, the way to other years and subjects, and the search. A head draws
`<StayingBar … />`, and the design that is chosen stands there. Nothing is drawn twice: the header and the bar are one.

| Design | What it is |
|---|---|
| `strip` | studied, the page's own until the pebble: a strip under the header (`BarStrip`) |
| `header` | studied: the words stand in the header's own line, in the place of the site's links |
| `pebble` | the page's own (`../bar/BarPebble.jsx`): a small pebble of paper in the header's own line, or on its lower edge where the site's links have the line. It has the search, the year, the subject, and the language and length (`PebbleWords`), and says less of each where there is less room. It opens itself, in place, into the years, the subjects, or the language and length; for the search it only gets wider, and what is found stands in the page |

**Another:** a file in `src/studies/talks/` and a line in `src/studies/designs.js`, `STUDIES.talks.bar = { header: { Bar: BarHeader } }`.
It is then in the Studies panel of `/study/talks`, and `?bar=header` shows it. The element that is the bar has `data-part="bar"`.

**It is given**, by the head:

| Prop | What it is |
|---|---|
| `head` | the ref of what has to go up under the header before the bar comes: `useGoneBy(head, { back, goes })`; its other options watch a part of the head, such as its field |
| `now` | the name of what is on show |
| `onChange(e)`, `change` | opens every subject, language and length; what a screen reader is told of it |
| `onSearch(e)`, `search`, `onNear` | opens the search; its word; the finger is on it |
| `instead` | the head gives the place back to the bar: the head counts as gone at once |
| `away` | the head's search stands in the header's line: the bar steps aside |
| `lead`, `sign`, `every`, `upwards`, `className`, `children` | for `strip` alone |

**And, from the page** (`useBarContext()`, `src/components/talks/ListContext.js`): `chosen`, what narrows the list, each with
the press that takes it off, and `reading`, the list to tell the year from where nothing else tells it (`useReading`). For a bar with a
search and subjects of its own also `head`, all that the head is given (the table at the top), and `way`: the years there are, the
way to each, every talk of the list, `comesBySelf`, that the list can go on by itself (`../more/README.md`), `again()`, called with a choice made in the bar: its list then begins under the header, and
`toFinds()`, which takes the keyboard to the first of what is found.

**What it says of itself**

- `BarHeader.Years = YearsFold`: how the years open from it, in the place of the list's own (`../more/MoreYears.jsx`). It
  leaves room for them, `ref={setBar}`.
- `BarPebble.opensYears = true`: it opens the years itself. So the list goes to a time whatever its own way on is (`more/README.md`,
  `jumps`), and a list that shows its years in the bar leaves that to it.
- `BarPebble.searches = true`: it has a field of its own and opens the search with `search.open({ fromBar: true })`. Nothing moves
  then, whatever the head does with its own search, until there is an answer. The list fades, what is found stands in its place and
  begins under the header, and once the search ends the film one was at is back where it was (`useFindsPlace.js`). The head knows
  nothing of it, unless it says `takesBarSearch`: then it has the words in its own field as soon as that is in sight again, and the
  bar gives way to it.
- `BarPebble.takes = true`: it takes over from the head as one goes past that (below, "From the head into the bar"). It is then given
  `takes`, what of the head has gone by already, and says no more than that; it answers with `takes.fits`.
- `BarHeader.inHeader = true`: it is the header's own line, so a head that searches in the bar's place goes up into it (`FindLine`).

A bar that searches and shows the subjects itself needs nothing more of the heads: it lets `onSearch`, `onChange` and `onNear` be, and
they stay as they are.

### From the head into the bar

Going down, the head turns into the pebble; going up, the pebble into the head.

- **The search's field is drawn together by the hand itself:** by the page's scroll (`animation-timeline: scroll()`, search-rise.css), until it has the
  pebble's shape, and it stays in the pebble's place (`position: sticky`) until the pebble takes it in one frame. So wherever the page
  rests, it looks as if meant so. `usePebbleShape` tells the head how wide the pebble is and where it stands (`--bar-*`; how wide its words are is
  looked at once and kept, `pebbleRow.js`). A
  search that can do this says `SearchRise.goesUp = true`; with another the pebble comes by light once the head has gone by.
- **The other words fade in.** Once the line that says one in the page has gone under the header (`useGoesUp`: the tags, the count's line,
  the year over the list), the pebble makes room for it and it comes there by light; on the way back it goes, and then its room does. In the page
  it scrolls away with its line. All that comes, goes or changes in the pebble keeps this one rule: `One` and `Turns`
  (`../bar/PebbleWords.jsx`), with the times on `.pebble` (`--makes-room`, `--word-comes`, `--word-goes`).
- **Thrown past it** (a leap, a quick flick, the page opened far down), or back before the pebble is as narrow as the field again (`fits`), the one
  goes by light as the other comes. So with reduced motion, and in a browser without `animation-timeline`.

**The header's part** (`src/nav/useNavGives.js`): `useNavGives('middle end paper')` asks for room and an even ground, and
`createPortal(…, useNavPlace())` puts the words there. It ends as the design asks for nothing; no other page is touched.
On a phone the pebble shares the line: it asks for `'word'` as the field comes near, and “Sign in” turns into a round sign, where one's own
circle stands. Open, it takes all of the line (`'end'`), and with no room for the least it can say, the logo's place too.
