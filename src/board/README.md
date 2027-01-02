# The board

`/board`, only in `make dev`: what is being worked on, what waits for the owner, and every component alive, in one place. It is made to take the
place of `/tasks` and `/playground`. Until the owner says so both stay, and the board stands on what they have: `src/tasks` (the files, the
server) and `src/playground/tools` (the components in their frames). In those one adds, and takes nothing away.

How a task or a component gets here is in `AGENTS.md`, 9 and 10. This is for who changes the board.

| | |
|---|---|
| `App.jsx` `address.js` | which page is seen, by the address alone; coming back to where one was |
| `cards.js` `useCards.js` | tasks and components made into cards, and in which column each lies |
| `board/` `gallery/` | Board and Components, with the one `Tile` and `Top`; how a card opens (`useOpening.js`) |
| `card/` | a component's page: its screens (`Show`, `Screens`), what is said of the version on show (`About`), all the versions |
| `talk/` | beside it: what is asked, the field, what was said |
| `Still.jsx` `madeStills.js` `stills.js` | the small pictures, and the command that takes them |
| `card-file.js` | the command that writes a task's file, for agents |

## Cards, and what lies on the board

`cardsOf(pieces, tasks)` makes one card of each part of the site that has a component or a task (`src/playground/tools/places.js`), and one of
each task that names no part. A task says what it is about by `part`, and which version by `on`. Nothing is guessed.

`tilesOf(cards)` says what is seen on the board:

- **An open task is a tile of its own,** in its own column: `review` For you, `progress` Being made. A component with three open tasks lies there
  three times, each time with another task's name, and opens with that task beside it.
- **A component with nothing open lies there once:** Done if one of its versions is on the site. Else as its last task went, Done or Set aside.
  One that no task ever spoke of is Being made, “Tried, and not on the site yet”; Set aside only if its `piece.jsx` says of all its versions that
  they weren’t picked (`uses: {}`).
- **A mistake never takes a card away:** `task.wrong`, the file can’t be read; `task.oddPart`, there is no such part. Both are sentences to be shown.

`tasks[0]` of a card is the one to talk about: what waits for the owner, then what is being made, done, put away.

**“Looks good”** on a version that is on the site makes the task done. On one that isn’t, it goes to Being made: an agent puts it there next.

## Addresses

The whole list is at the top of `address.js`. A link that opens a card has `opens(card, task)`: a step for Back, and `data-card` and `data-task`, by
which the tile is found again when one comes back. What is chosen where one is (a version, a screen, a column) has `chooses(address)`: no
step, so that Back leaves the card at once. Coming back needs the page itself to scroll, not a column, and tiles that have their height from the beginning.

## A component’s page

- **Frames.** Every version is alive in a frame, `/playground/<piece>?tools=0`, at the screen’s true width. Three at once, elsewhere photographs: it is
  the memory. Begin a frame only once it is in the window: outside it Safari’s engine never says it is ready.
- **Keep nothing that a frame made,** no list and no object of its: one array keeps the whole frame alive. Copy it (`learn`, `pieces.js`).
- **Another version comes in the same frames,** another component in new ones (`useLayers.js`); the old stay until the new can be seen.
- **What a hand does on one screen happens on the others** (`repeat.js`), also on those that aren’t seen in a narrow window. Only what is really
  pressed counts (`isTrusted`). Not repeated: what the piece tells of itself (`went`), what starts a video, “Copy the link”.
- **The keyboard** stays with the page or with the frame that was pressed (`keyboard.js`).
- **The height** is what the versions seen so far need, and is remembered in the browser (`heights.js`), so that little moves as another comes.
- What else is chosen (`room`, `state`, `way`) is said in the address as `src/playground/tools/look.js` has it.

## Small pictures

`<Still piece="play-button" version="strings" />` shows `tasks/stills/<piece>/<version>.jpg` of the main copy, or, until there is one, the component
itself. `node src/board/stills.js` takes those that are missing or older than their component; how is told at its top. Where the first look doesn’t
tell the alternatives apart, the piece says what does: `tile` (`AGENTS.md`, 9). A whole page is taken at the part that is
different in that version (`changes`); and the design its variants were made from once more at each of those parts, `ridge@what.jpg`.

## The files

`src/tasks/server` reads and writes `tasks/` of the main copy, from every worktree. What it can be asked is at the top of `change` in
`files.js`, what a file may hold in `form.js`. A change is seen in the page at once (`changes.js`), before the file says so; the server puts it into the
file as it is at that moment, so that two can write to one task. What the owner thinks of a page's designs, good, not or archive, is in `tasks/ratings.json`
(`ratings.js`; pressed in the playground, and seen on a card beside that version).

- **To try anything that writes, work on a copy:** `cp -R <main copy>/tasks <somewhere>`, then `TASKS_DIR=<somewhere> npx astro dev`.
- **After a change in `src/tasks/server` or `places.js` start the dev server anew:** it has read them once.
