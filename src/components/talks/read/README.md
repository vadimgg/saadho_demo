# Read what is said: what a design is given

A talk's own page (`../TalkPage.jsx`) has its film, what it is about, what is said in it and what is asked. How what is
said is read is a part that can be exchanged: `read`. A design of it is one React component. It decides how the words
stand and are lit, and its tools. The film is the page's: it comes first, as wide as the page, and stays in sight over
the words while it plays. What a design does not make again it is given. The page's own is `ReadSky.jsx`: a door in what is told of
the talk, and a sheet that opens from it (below): the film in the open paper, and his words running by under it or beside it.

**Try another:** a file in `src/studies/talk/` with its stylesheet, and a line in `src/studies/designs.js`:

    STUDIES.talk.read = { below: { Read: ReadBelow } }

It is then in the Studies panel of `/study/talks/<slug>`, and `?read=below` shows it.
**Pick:** move it here, and give it to `TalkPage` as its `Read` and to `../talk.js` in place of the one there.

| Prop | What it is |
|---|---|
| `words` | the group `read` of `content/site/talks.yaml`, with `playFrom` ("Play from {time}") and `shareLine`. New words go in that file, and their names in `src/lib/talks/features.js` |
| `text.lines` | what is said in the language chosen, `[[second, words], …]`; `null` until it has been asked for |
| `text.wake()` | asks for it: in an effect, as the design first shows the words |
| `text.built` | the words as the page was built with them. **Draw it while `lines` is `null`**, in the first drawing too, even in something that is shut: it is where `lines` comes from, what a search engine reads, and what is there without script |
| `text.begins` | its first sentence, there from the first drawing, before `lines` |
| `text.languages` | `[{ key, name, isRaw, isOn, choose() }]`, the talk's own first. `text.language` is the key of the one chosen, for `lang`; `text.isRaw`: it was written down by machine |
| `film` | `{ is, isOn, isPlaying, begun, isOver, isWaiting, second, now, play(second), pause(), ready(second), holdBack(is), subtitles(shown), clock() }`. `is`: what it does, in one word (`../phases.js`), which `isOn` (it was pressed), `isPlaying`, `begun` (there is something to see in its player) and `isOver` (it was seen to its end) say too; `isWaiting`: it can't play yet, or needs more of the film before it goes on; `second`: where it is or will begin, `null` at its beginning; `now`: the number of the line being said, -1 for none; `play()` goes on, `play(16)` goes there; `ready()` has its player made ahead, unseen; `holdBack(true)` keeps it from beginning until `holdBack(false)`; `clock()`: the exact second, for what moves in every frame; `subtitles(false)` keeps YouTube's own off the film while the same words stand beside it, `subtitles(true)` gives them back as the viewer had them |
| `find` | a word in the talk: `isOpen`, `query`, `type(words)`, `open()`, `close()`, `step(1)` to the next, `step(-1)` to the one before; `count` (`null`: no answer yet), `at` (from 0), `marks` (`Map`: a line's number → `[[from, to], …]`), `looked` (`{ line, n }`, the one looked at). `open()` puts the focus in `find.field`, a ref for the input, `close()` on `find.button`, one for what opens it |
| `asked` | `{ q, at }`: the reader comes from a search, for this word at this second, and the words are what they came for; else `null`. `find` is open with it from the first |
| `share(button, { at, text })` | shares a line; `undefined` while that is switched off |
| `shareTalk(button)` | shares the talk, on the same panel; `undefined` while that is switched off |
| `talk` | the talk: its `title`, how long it is (`seconds`) |
| `page` | `{ film, about, sill, isLow, isAlone, setAlone(true) }`: refs to the film and to what the talk is about, for a movement; the place under the film that stays, for `ToNow`; the film stays and is as small as it gets; and the film and what is said alone on the page (below) |

Times are for whole lines, ten to twenty seconds each. There are none for a sentence, a single word, nor for the questions:
the studies reckon a sentence's by its letters (`piecesOf.js`, `useSentences.js`), half of them right within a second, and a
word's the same way (`sheet/useWordLight.js`).

**Pieces**, for a design that wants them:

- `useInSight(list, given, { isOpen, begins, pace })`: the text keeps up with the film, goes to the word looked at, and to
  the line one arrived at. It never takes the page from someone who reads elsewhere: then `isAway` is true, and
  `back()` is the way back. `list` is a ref to the element whose children are the lines, one each,
  or which holds them deeper, each with `data-line="{number}"` (in passages, in paragraphs); `begins`: go to the
  line the film begins at as they first come; `pace`: how long a way to a line takes, in ms, else as the browser does it.
- `PlayRing` (`../PlayRing.jsx`) handles play, pause and replay. The reader passes `PlayFace` through `Hold`, defaulting to `ClaySun`: a sun of clay in
  the rim of `OpenCircle`.
  In a study it is drawn by the hand of the icon set that is chosen (`?icons=reed`, `src/studies/icons/sets.js`): `OpenCircle` with other strokes, `drawn`.
  The opening and its gold bead follow the talk together. The bead rests there on pause, and the strokes meet briefly
  in a square when the talk ends. The button's size and colours are in `play-ring.css`, the rim's motion in `open-circle.css`,
  the sun's in `clay-sun.css`.
  The first drawing of it, a fine line with a bead, is the study `dusk`'s (`src/studies/talk/FineRing.jsx`).
- `SaidLines`, the lines with their times, `<SaidLines ref={list} {...given} />`; `FindIn`, the field that finds
  (`bare`: its words alone, without the box).
- `ToNow` (`src/studies/talk/`, as `useInSight` is: no design on the page needs them now), the way back to what is being said, `<ToNow isOn={isAway} words={words} page={page} onClick={back} />`. It stands
  under the film that stays, and the words make room for it. A design has none of its own over the words.
- The lines scroll with the page. `--said-top` and `--said-foot`, on the page's class (below), say how much of the screen
  is taken over them and under them: the header or the film that stays, the bottom bar. They are there already; a
  design with something of its own that stays over the lines adds it.

## Its door

A design that opens over the page has only its door on it (`doored(Sheet)`, `Doored.jsx`), and says so: `hasDoor`. The design of
what the talk is about puts that door where it likes, and draws it (`../about/README.md`): `Doored` is given it as `Door`. A design without a door stands after what the talk is about, whatever that looks like.

## The page around it

The film is over all of it, and as wide as leaves the title in sight under it; the page is as wide as the film. Under it
is one column: `about` (title, summary, tags), `read` (the design), `asked` (the questions).

**The film stays while it plays** (`../useStayingFilm.js`), under the header, for every design alike, and the page goes by
beneath it. It is drawn smaller by the scroll, down to 46% of the window less what is over and under it, and on an
upright phone stays whole. Paused, it stays until its reader has gone on by half a window. Nothing under it moves for it.

`ReadBelow.root = 'read-below-page'` puts that class on the page, and the design's own stylesheet can set there

| It sets | For |
|---|---|
| `--page-areas` | the order of what is under the film: `'about' 'read' 'asked'` |
| `--words-w` | how wide that is |
| `--part-space` | the room over the questions, and over what comes after the talk |
| `--said-top`, `--said-foot` | see above: `--said-top: calc(var(--film-foot) + 56px)` with a row of tools that stays |

It reads `--film-foot`, how far down the screen the header reaches, or the film that stays with what is under it: what is to
stay over the words has `top: var(--film-foot)`, and `transition: top var(--dur-slow) var(--ease)`, for the film comes and
goes. For a state of its own: `.read-below-page:has(.read-below.is-open)`.

- **On a darkened page:** the design draws a fixed sheet, and lifts `page.film` over it, with `data-lifted` on it meanwhile
  (`sheet/useEvening.js`). The page leaves a lifted film alone, and tells it by the event `filmrests` when
  the place it comes back to has changed.
- **The film never changes its place in the page's elements**, or YouTube's player begins again, and it keeps the size it is
  laid out in: it is moved and drawn smaller by a transform.
- **`page.setAlone(true)`** puts everything else away: what it is about, the questions, the talks close to it, the way
  back. `setAlone(false)` brings it back where the reader was. Give a way out, and let Esc be one. For the header's
  place too: `useNavGives` (`src/nav/useNavGives.js`).
- **What the share panel comes to lie over gives way to it,** so that no line is cut in two: `data-yields="lines"` on a line of
  what is said, `data-yields` on anything small (`../useSharePanel.js`). `SaidLines` has it. It stands on the edges of what has
  `data-share-in` round its button; on a sheet, which doesn't scroll, that says `data-share-in="screen"`, and it keeps within the window.

## Reading on a sheet over the page

The page's own way, and one that other designs can stand on: those in the playground's `reading` and `reading-sky`. On the page is only the door, with the sentence being said. The sheet is
drawn, its painting and its code asked for, as a hand or the keyboard comes near the door (`Doored.jsx`), so someone who only
watches carries none of it. A design decides what lies on the sheet: `doored(MySheet)` is a `Read`.

- `useReadingSheet(given, …)`: opening and closing, the film's way there and back, the sentences (`pieces`, `now`), the word
  looked for, the other language, the keyboard. It hands the keyboard on, and takes it back from YouTube's player
  (`useKeysBack.js`). `comes`: who comes from a search finds it open.
- `<ReadingSheet reading={reading}>`: the sheet. In it the design puts an empty box where the film is to lie
  (`ref={reading.place}`), and `Hold`, `Other`, `ToNow`, `Leave`: play and pause, the other language, the ways back. The field that
  finds is `FindIn`, as `Room` has it; the playground's `reading/Find.jsx` is the word that opens it with it.
- **Its phases,** from the press to the night, are told in `../theater/README.md`. `useReadingSheet` returns the one it is in (`phase`), and the sheet
  has it as `data-phase`: what goes by what the film does follows that.
- **There is one play button.** While the film is lifted its own sign, and what it says in its corner, are gone (`--sign-light`,
  `reading-sheet.css`). And as it begins its picture comes up out of the dark the still has gone into (`FilmDark.jsx`, `--film-comes`).
- What has the class `reading__hand` goes to rest while he speaks and nothing is touched (`useHandAtRest.js`), and comes back with
  the hand, a tap or a key. A pointer that is on something there stays on it meanwhile.
- `useWordLight`: the light on the word being said. Each word of the lit sentence has itself in gold over it, and the way of both, by their opacity,
  is told the browser once for the whole sentence: while he speaks nothing is styled or drawn for it. The other sentences are plain text.

**The light.** Every colour on the sheet is one of those in `sheet/skies.css`, and has a tone for each of two lights: `day` and `night`. The sheet's
`sky` says which it is. The colours don't turn from one into the other: all that is written would be drawn anew in every picture while night falls. For
that long all of it lies there in both, and the edge of the dusk goes down over it (`sheet/useInk.js`). So what is drawn on the sheet takes `--ground`, `--lit`, `--quiet`,
`--read`, `--sign` and has no `transition: color` of its own: how lit or how near a thing is, is a number, and that has the transition (`sentence.css`,
`room.css`).

### The room

What the page's own way is made of (`sheet/FlowSheet.jsx`), and the playground's `reading-sky` has other designs of. The film, one row at its
foot, the words, and the footer's valley, which nothing lies on.

- `Room` draws it, with what is pressed in two groups: one for the film (sharing the talk, the ring between its arrows, how far he has come),
  one for his words (`find`, the other language).
  - Where the words stand beside the film each has its own place. The film's is the row at its foot: sharing at the left edge, the time at
    the right. The words' is the head of their column, on the line of the way out; the field that finds opens in its place, out of the
    magnifier, and the other language gives way to it.
  - Where they run under the film the row lies right over them and holds both: sharing and the time at the left, the language and the
    magnifier at the right. The field opens in the row, out of the magnifier, which goes along to the left as its sign; the ring goes
    ahead of it to the left edge with the arrows behind it, and gathers up the time and the sharing there; closing, it lets them out again. The words under it stay as they are.
  - Else the ring is exactly in the middle and doesn't move: the sides are as wide as each other, and what changes its length (a language's name,
    the time) grows into the room between them. The row goes by its own width, not the window's: under 600px its signs stand without their
    words; under 440px the time has no end, and beside sharing and another language it isn't told.
  - Both go to rest while one only listens. With sharing switched off the time takes its place at the left edge.
  - The ways back have a place of their own at the words' foot. The measures are at the top of `room.css`.
- `useFlow`: words that run through the room; `Said` and `Sentence` are those words. The lit one rests at one height (`--rest`); the first of
  them begin higher, and one too long for the room ends where it can still be read (`--holds`). How they move is `useWordsAlong`.
- `useHere`, `useOpenRoom`: one place in the talk for the film and the words, so that they never part by accident:

| | While he speaks | At rest |
|---|---|---|
| a press on a sentence | he goes on from there | he begins there |
| the arrows, ← → | a sentence back or on, and the film goes too | the same without a sound: what is lit is where he will begin |
| wheel, finger, ↑ ↓ | reading on by oneself; "Back to what is being said", and once he has come close the words join him again | the light goes along with the hand; far from where he stopped, "Go on from 9:32" |

Space plays and pauses; Esc shuts the field, then the sheet.

- `flow-sheet.css` has the two layouts: from 1100px the words are at the film's right, else under it.

- **No times** stand with his words on this sheet: a press on a sentence plays it, and the controls say where he is.

### The evening

As in a hall: the film begins, and the light goes down over the valley until it is night, in 4 seconds; one
stops, and in 2 and a half it is day. `sheet/useRoomLight.js` says when, `valley/ValleyNight.jsx` is the painting, `valley/hours.js` has what
comes at which hour, and `/playground/valley-night` shows it by itself.

- It is one movement of light, over one rose hour into the night: so soon over, nobody could look at every hour there is a painting of. Those are
  for a hand that leads it (`isWhole`, the playground's "Led by hand").
- Softly begun, even all the way, and gently at rest: the hours go by how much is seen to change (`EVENINGS`), and only the way has a pace
  (`wayOf`). To make it quicker or slower change one number, `LASTS`: the way back and the words' lights go along.
- Once it is dark enough (`DARK`) the lamp is lit and the moon and the stars come, by themselves and in their own time (`valley-night.css`): the
  last of it a second after the light has gone.
- What is written goes over from ink to cream as the dusk comes down over it, line after line, while both can be read on the ground there is (`TURNS`;
  `sheet/useInk.js`). By day it goes up again, and so it does turned round.
- **All that moves is opacity and `translate`, on layers that are there already.** Before night falls each painting of the evening has been drawn once
  in its place, at an opacity nobody sees (`drawnAhead`, `UNSEEN`), and it stays so until the theater is left. Hidden until its turn, it would
  be drawn in the midst of the evening, and blink. Nothing else is done meanwhile: the browser's own bar gets its new colour once.
- It sets out two seconds after the film has come up (`WATCHED_MS`), when YouTube's player has become quiet, and once its pictures are
  drawn. Only a pause and the end turn it back, from where it is: not a film
  that waits for more, an arrow, a sentence, the other language or the field that finds.
- Opened while the film plays, the sheet comes by day, and the evening begins once it is there and the film can be seen. Left by night, one goes out into the day: the light comes up
  while the film goes home, his words go with the dark, and out of the rosy light comes the page (`--lingers`, `reading-sheet.css`; `LEAVES_MS`,
  `useRoomLight.js`). The room is never seen empty for more than a fifth of a second.
- Its pictures, 310 KB besides the day's, are asked for once the film has come to its place, after the day's own; once the sheet is shut they are let go.
  On a slow line night waits for all of them.
- Reduced motion: from day through the blue hour into night in a second and a half, and nothing travels.
- A design that is given an `hour`, from 0, the day, to 1, the night, stands at it (the playground's `reading-sky`, "by night").
- **To paint it again:** `node assets/paintings/valley/paint/make.mjs`. It is painted from the footer's own painting, stroke by stroke. The
  tones of each moment are in `paint/evening.mjs`, the ground they lie on in `src/styles/theme.css` (`--valley-late` …): changed there, the
  pictures are to be painted again, and how far the moments then are apart says how many hours each needs (`EVENINGS`).

## The rules a design keeps

Those of AGENTS.md, and these. It draws the same in the built page and as the browser
takes over. With script off all the words can be read, in both languages (`@media (scripting: none)`). A press on a line plays
it. The bottom bar covers the foot of a phone and of a window up to 1023px. Look at it at 390, 660, 890, 1265 and 1440,
in Hindi too, whose letters are taller, and with a talk of more than an hour.
