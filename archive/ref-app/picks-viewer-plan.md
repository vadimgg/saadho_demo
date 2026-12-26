# Picks: a local viewer for generated paintings, their prompts, and what to keep

## Context

About 270 generated images sit outside the repo: `~/Downloads/Saadho/` (30 loose files), `paintins/` (68)
and `all_images/` (172). That's 480 MB, with many duplicates (`(1)`, the same file in two folders). The
prompts and the chosen results live in the repo: `ref/paintings/` and `ref/icons/`, one folder per
prompt (`prompt.md` plus `results/`), indexed by each README. Today there's no way to see them side by
side, mark favourites, or say "this one goes into that prompt's results".

The PNGs carry no prompt in their metadata (only a C2PA `caBX` chunk). So an image gets linked to its
prompt in one of two ways: its content matches a result already in `ref/`, or you pick the prompt in the
viewer.

Goal: a small local dev tool. It lists the prompts and every image, lets you favourite and keep images,
assign each kept one to a prompt, and copy the kept ones into the repo. Committing stays with Claude (your
choice).

## Approach: one zero-dependency Node server and one HTML page

It sits outside the React prototype, so it doesn't touch shipping code or pull in AGENTS.md's
token and component rules. It has no build step and no npm install.

```
saadho-app/tools/picks/
  server.mjs     node:http + fs + crypto: scans, serves images and thumbnails, small JSON API
  index.html     vanilla JS, inline CSS: prompts view, image grid, lightbox, "Bring into repo"
  README.md      what it is, `make picks`, where state lives, what the commit step is
  picks.json     state (gitignored, created on first save)
```

**Sources.** The first is the repo: `saadho-app/ref/paintings` and `ref/icons`. The second is local:
`~/Downloads/Saadho`, read recursively, which covers `paintins/`, `all_images/` and the loose files. You
can override them with arguments (`node server.mjs <dir>…`, or `make picks DIRS=…`). File types read:
png, jpg, jpeg, webp and svg.

**Server (`server.mjs`)**
- It binds to `127.0.0.1:5195` only. 5180 is the app and 5190 the animation demos.
- Scan:
  - Each image's id is the sha1 of its content, cached by path, size and mtime, so a rescan is instant.
    Duplicates fold into one card that lists every path where it sits. Favourites follow the content,
    so renaming or moving a file loses nothing.
  - An image whose hash matches a file under `ref/` gets an "in repo" badge naming its prompt.
  - Prompts are every `prompt.md` under `ref/{paintings,icons}`. From each one the server reads the
    folder id (e.g. `paintings/mahashivratri/night-flow-daybreak`), the kind, the page, the title (the
    first `# ` line), the `**Status:**` line, the fenced code blocks (the prompts to copy), the raw
    markdown and the `results/` files.
  - Destinations are every prompt folder (writing into its `results/`) plus the plain image folders
    (`paintings/references`, `icons/styles/{list,marks,watercolour}`).
- `GET /api/library` returns `{ prompts, images, destinations, picks }`.
- `POST /api/picks` with `{ id, fav?, keep?, dest?, note? }` merges into `picks.json`, along with the
  image's last-known path and filename, so Claude can read the file directly.
- `POST /api/bring-in` handles every kept image that has a destination and isn't in the repo yet:
  - It copies the image to `ref/<dest>/results/<slug>.<ext>`. The slug is the filename in lower case
    with dashes, with ` (1)` stripped, matching the README naming rule.
  - It never overwrites a file. On a name clash it adds `-2`.
  - It returns what it copied. The destination must be one from the scanned list, so a request can't
    write outside `ref/`.
- `GET /file?id=` serves an image's original. `GET /thumb?id=` makes a 512 px JPEG with macOS `sips`,
  cached in `$TMPDIR/saadho-picks/`. If `sips` fails, it falls back to the original.
- It never deletes or moves anything, and never runs git.

**Page (`index.html`)**
- **Images view** (the default):
  - A grid of thumbnails (`loading="lazy"`), with a ♥ and a Keep toggle on each card.
  - Filters: All · ♥ Favourites · Keep · Unsorted (neither, not in repo) · In repo. Also a folder chip
    (Downloads root / paintins / all_images / ref) and a filename search.
- **Prompts view:**
  - A list grouped by kind (paintings, icons) and page, with result counts.
  - The selected prompt shows its title and status, each prompt block with a Copy button, the full
    markdown folded away, its results in the repo, and the images kept for it that aren't brought in
    yet.
- **Lightbox:**
  - The large image, with ←/→ to page through and the filename and every path shown.
  - Keys: `f` favourites, `k` keeps.
  - A destination dropdown, pre-filled with the best title match. It compares the image's name with
    each prompt's folder name and its Results headings, e.g. *Hidden Dawn Over a Lavender Ridge-1* →
    `night-flow-sunrise`.
  - A note field (what works or doesn't), which becomes the Results note at commit.
- **Bottom bar:** "N kept · M ready to bring in". Its **Bring into repo** button lists the copies and
  asks you to confirm, then copies them.
- The ground is dark and neutral, since most paintings sit on violet night. It's plain CSS and stays
  simple, with no design system.

**Repo wiring**
- In the root `Makefile`, `make picks` checks whether the server is up. If not, it starts `node
  saadho-app/tools/picks/server.mjs` in the background, writing a pid file and a log to `$(STATE)` the
  same way `app` does, then opens `http://127.0.0.1:5195`. It also gets a `help` line and joins the
  `stop` loop (`picks:server.mjs:picks`).
- The root `.gitignore` gets `/saadho-app/tools/picks/picks.json`.
- `AGENTS.md` gets one line in the structure block for `tools/picks/`. Each of `ref/paintings/README.md`
  and `ref/icons/README.md` gets one line in "Trying versions": "browse and pick with `make picks`".

## The commit round (when you say "commit the picks")

Claude reads `picks.json` and the newly copied files in `ref/**/results/`, then:
1. For each new result, writes its `### <Title>` entry under the prompt's **Results**: the size and
   measured edge colours, the same way the existing entries do, plus your note as "What works".
2. Updates the status cell in that README's table.
3. Branches, commits, pushes, then fast-forwards `main` and pushes. That's the saved workflow: no PRs.

## Sub-agents: who does what, at what level

| Part | Who | Why |
| --- | --- | --- |
| Survey of the folders and `ref/` layout | Done (main thread) | Already above; nothing left to explore |
| Build `server.mjs` + `index.html` + README | **One Sonnet `general-purpose` agent, medium effort**, given this plan as its brief | About 500 lines of plain Node and vanilla JS on one API contract. Splitting the server and the page between two agents would only add a handoff. It needs no Opus-level judgment |
| `Makefile`, `.gitignore`, AGENTS.md and README lines | Main thread | Four small edits to files I already have in context |
| Verify | Main thread | Needs the intent and the real data, and it's quick (below) |
| Code review | Skip, or `/code-review low` if you want one | It's a local tool. The one risk, writing outside `ref/`, is checked by hand in verification |
| Picking | You, in the browser | — |
| Matching unsorted keeps to prompts | The title match in the tool first. If many keeps stay unassigned, **one Sonnet agent with vision** looks at the kept images only (never all 270) against the prompt texts and proposes destinations | Vision across a dozen images is cheap, across 270 it isn't. Haiku tends to confuse subjects that are close (pillar, linga, dawn) |
| Commit round (Results notes, README status, git) | Main thread | The notes are in the house voice and the push is outward-facing, so neither should be delegated blind |

## Verification

1. Run `make picks`. The page opens on :5195, the grid shows about 270 cards minus the duplicates, and
   the console has no errors. `make stop` stops it.
2. Run `curl 127.0.0.1:5195/api/library | jq '.prompts|length'` and expect about 30 prompts (paintings
   plus icons). Spot-check that *Golden Pillar Over Violet Mountain Wall* (three copies in Downloads)
   shows as one card with an "in repo" badge naming `why-this-night-pillar-tripundra`.
3. Favourite and keep an image, then reload. The state survives in `picks.json`, with its path.
4. Assign a destination and run Bring into repo. The file shows up in `ref/.../results/<slug>.png`,
   and a second run copies nothing. A forged `dest` of `../../x` is refused.
5. Run `git status`. Only the new result files and the wiring changes show; `picks.json` is ignored.
6. Read `/file` with a path outside the sources and expect a 404.
