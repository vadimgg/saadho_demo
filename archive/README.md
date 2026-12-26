# Saadho site prototypes and animation studies

This repository has two parts:

- **`saadho-animations/`**: studies for the Saadho site. Each is a plain HTML, CSS and JavaScript page with no build step. They cover the background, buttons, header, footer, menus, logo, emblems and the Satsang page.
- **`saadho-app/prototypes/`**: the React prototype of the site (Vite). It has the real navigation and pages. See its own [README](saadho-app/prototypes/README.md).

## Running everything

There are two things to run, on any computer:

- **The React prototype** (`saadho-app/prototypes/`): the site itself. It needs **Node.js**.
- **The studies** (`saadho-animations/`): plain pages. They need a small local web server, which **Python** provides.

On a Mac, the Makefile does all of it with one command per demo. On Windows, you type two commands in PowerShell instead (see below).

### 1. Install the tools (once)

| Tool | macOS | Windows |
| --- | --- | --- |
| **Git**, **make**, **Python 3** | In Terminal: `xcode-select --install` (installs all three) | Git: [git-scm.com](https://git-scm.com/download/win), or `winget install Git.Git`. Python: [python.org](https://www.python.org/downloads/) (tick **Add python.exe to PATH**), or `winget install Python.Python.3.12`. make isn't needed. |
| **Node.js** (the LTS version) | [nodejs.org](https://nodejs.org/), or `brew install node` | [nodejs.org](https://nodejs.org/), or `winget install OpenJS.NodeJS.LTS` |

After installing, close the terminal and open a new one. Then check that everything is found:

```sh
node --version
python3 --version    # on Windows: python --version
```

### 2. Get the code (once)

```sh
git clone https://github.com/vadimgg/saadho_demo.git
cd saadho_demo
```

If GitHub asks you to sign in, use an account that has access to the repository. Later, `git pull` (inside the folder) brings you the latest changes.

### 3a. On a Mac: use make

Open **Terminal**: press ⌘ Space, type `Terminal`, press Enter. Go to the repository folder, for example `cd ~/saadho_demo`. (Tip: type `cd `, then drag the folder from Finder into the Terminal window, and press Enter.)

```sh
make                          # list everything you can open
make satsang-v4               # open a study, here the Satsang page v4
make app                      # open the React prototype (the first time, it installs its packages: about a minute)
make app Q='?bg=paper'        # preview the prototype's Satsang page on plain paper
make stop                     # stop the servers make started
```

Each command opens the page in your browser. The servers keep running in the background until you run `make stop` or restart the Mac.

How it works:

- **The studies** are served from `saadho-animations/` at `http://127.0.0.1:5190`. A small Python server starts the first time you open a demo and keeps running, so later demos open at once.
- **The React prototype** uses the Vite dev server on `http://localhost:5180`. If one is already running, for example in another terminal or session, `make app` opens it. Otherwise it starts one in the background and runs `npm install` first if needed.
  - Vite allows only one dev server per project. If one is running on another port, open that one instead of starting a second.
- **`make stop`** stops only the servers the Makefile started itself. It never stops a dev server someone else is running.
- **Logs** for both servers are in `$TMPDIR/saadho-demos/`.

Options:

| Option | What it does | Example |
| --- | --- | --- |
| `Q` | Adds a query string, for the preview parameters each page offers (listed below) | `make satsang-v4 Q='?dusk=warm'` |
| `WITH` | Opens the page in a particular browser instead of the default | `make satsang WITH=Safari` |
| `PORT` | Port for the studies server (default 5190) | `make menu PORT=5191` |
| `APP_PORT` | Port for the React prototype (default 5180) | `make app APP_PORT=5181` |

### 3b. On Windows: two PowerShell windows

Open **PowerShell**: press the Windows key, type `PowerShell`, press Enter. (Windows Terminal works the same.) Tip: in File Explorer, open the repository folder, click the address bar, type `powershell` and press Enter: PowerShell opens already in that folder.

**Window 1, the React prototype:**

```powershell
cd C:\path\to\saadho_demo\saadho-app\prototypes
npm install        # the first time only; takes about a minute
npm run dev
```

Leave this window open and visit **http://localhost:5180** in your browser. Add `?bg=paper` to preview the Satsang page on plain paper.

**Window 2, the studies:**

```powershell
cd C:\path\to\saadho_demo
python -m http.server 5190 --bind 127.0.0.1 --directory saadho-animations
```

Leave this window open too, and visit the addresses in the table below, for example **http://127.0.0.1:5190/satsang/v4.html**.

To stop either one, click into its window and press **Ctrl+C**. To start again later, open PowerShell and run only `npm run dev` (window 1) or the `python` line (window 2); the install is needed only once.

If something goes wrong on Windows:
- **`npm` says "running scripts is disabled on this system":** type `npm.cmd install` and `npm.cmd run dev` instead. Or allow it once for your account: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **`python` opens the Microsoft Store or isn't found:** use `py` in its place: `py -m http.server 5190 --bind 127.0.0.1 --directory saadho-animations`.
- **"command not found" right after installing:** close PowerShell and open a new window, so it picks up the new tools.

### 3c. On Linux

The Makefile works as on a Mac. Add `OPEN=xdg-open` so it can open your browser, for example `make satsang-v4 OPEN=xdg-open`. Or run the two commands from the Windows section, with `python3`.

### Every demo and its address

With the servers running, these are the addresses to open. On a Mac, the `make` command opens them for you.

| Demo | make | Address |
| --- | --- | --- |
| Satsang page, v5 | `make satsang-v5` | http://127.0.0.1:5190/satsang/v5.html |
| Painted footer | `make footer` | http://127.0.0.1:5190/footer/index.html |
| Satsang page, v4 | `make satsang-v4` | http://127.0.0.1:5190/satsang/v4.html |
| Satsang page, v3 | `make satsang-v3` or `make satsang` | http://127.0.0.1:5190/satsang/v3.html |
| Satsang page, v2 | `make satsang-v2` | http://127.0.0.1:5190/satsang/v2.html |
| Satsang page, v1 | `make satsang-v1` | http://127.0.0.1:5190/satsang/v1.html |
| Himalaya background | `make background` | http://127.0.0.1:5190/background/index.html |
| Buttons | `make buttons` | http://127.0.0.1:5190/buttons/index.html |
| Emblems | `make emblems` | http://127.0.0.1:5190/emblems/index.html |
| Header | `make header` | http://127.0.0.1:5190/header/index.html |
| Hero panels | `make hero-panels` | http://127.0.0.1:5190/hero-panels/index.html |
| Logo | `make logo` | http://127.0.0.1:5190/logo/index.html |
| Mobile menu and bottom bar | `make menu` | http://127.0.0.1:5190/menu/index.html |
| Mobile menu demo | `make menu-demo` | http://127.0.0.1:5190/menu/demo.html |
| React prototype | `make app` | http://localhost:5180 |
| React prototype, on plain paper | `make app Q='?bg=paper'` | http://localhost:5180/?bg=paper |
| Site plan | `make site-plan` | No server: open `saadho-app/ref/Saadho Site Plan.html` from disk (double-click it) |

**Preview parameters** change what a page shows (another time of day, a drawer open, a different evening). Add them to the end of the address, like `http://127.0.0.1:5190/satsang/v4.html?dusk=warm`, or with make: `make satsang-v4 Q='?dusk=warm'`. Each demo's parameters are listed below.

## The demos

### Himalaya background: `make background`

| Top of the page | At the footer |
| --- | --- |
| ![The Himalaya background at the top of the page: snow peaks above a sea of cloud](docs/screenshots/background.jpg) | ![The background at the footer: alpenglow over the ridges, and the ashram on the nearest hill](docs/screenshots/background-dusk.jpg) |

A painted mountain scene that sits behind a page.

- **The descent:** scrolling down is a slow descent. At the top you are among the snow peaks above a sea of cloud. Lower down, the deodar forest rises from below, and a light veil keeps text readable through the middle of the page.
- **The evening:** as the footer arrives, the light turns to an alpenglow. The sky pales to aqua over a band of rose, and the snow is lit peach and pink. The footer rises as the nearest hill, with the ashram on it and its lamp coming on.
- **Night:** a dark section of the page marked `data-hbg-night` brings a night over the scene as it passes. The land turns to its evening, then darkens into silhouette from the valleys up, with an afterglow on the shadow's edge; leaving, the night lifts the same way and the morning returns.
- **Motion:** nothing moves by itself. The scene follows the scroll and is still when you stop. Where the browser supports scroll-driven animations, the browser runs the motion itself.
- **Reduced motion:** the scene holds still, and only the colour changes with the scroll.

Preview parameters:
- `?dusk=warm` ends in an amber evening instead of the alpenglow.
- `?k=0` shows the still view; `?k=0.6` a gentler descent.
- `?seed=3` draws different mountains.
- `?scroll=0.5` opens halfway down the page.
- `?bare` hides the sample text; `?nopanel` hides the control panel.

To use it on a page, load `background/himalaya-bg.js` and mark the footer with `data-hbg-footer` (and any section that should bring night with `data-hbg-night`). The options are documented at the top of the script.

### Buttons: `make buttons`

![The buttons study: primary, text and tint buttons over a photograph and on the cream page](docs/screenshots/buttons.jpg)

Four buttons and a link, one family, in CSS only. They keep the header's small capitals, and hovering changes light and colour, never position. Each takes its movement from something already in Saadho:

- **Clay:** the primary button. A warm light comes up in the glaze, and the brush-drawn arrow leans forward.
- **Line:** the text button. Ink is drawn along its hairline, and pressing bends the line into the logo's lower wave.
- **Glass:** the Donate button. Its frosted pane brightens, and when it opens, clay pours in from the top.
- **You:** the account button, the bottom bar's You icon. Hover, and it bows.
- **More:** a quiet line with a link in it, as under the menus' lists.

Each button is shown over a photograph and on the cream page.

### Emblems: `make emblems`

![The emblems: the four yogas and the five fires on maroon cards](docs/screenshots/emblems.jpg)

Emblems drawn with the logo's brush:
- **The four yogas** (Gyan, Bhakti, Dhyan, Karma): each is the logo's drop and waves in a new arrangement.
- **The five fires** (Isht, Guru, Sadhana, Sangha, Seva): each holds the same flame.

Below them, **Other concepts** shows seven concept sheets for other directions, from 15 to 25 brush-drawn icons each, to compare with the drawn emblems. Open a sheet to see it full size; the arrow keys move between sheets. The originals are in `saadho-animations/assests/emblems/` (not committed); the page uses web copies in `emblems/concepts/`.

The page has dark and light themes, Replay and slow motion.
- `?at=900` freezes every card 900 ms into its animation.
- `?sheet=3` opens the viewer on the third concept sheet.

### Header: `make header`

![The header study over a photograph, with the review panel](docs/screenshots/header.jpg)

The site header and what happens when you hover the links, the rows in the drop-down sheet, Donate and the You (account) button.

Preview parameters:
- `?bg=cream` puts it on the cream page instead of over a photograph.
- `?cur=sangha` marks a different current page (`?cur=` for none).

### Hero panels: `make hero-panels`

![The hero's Join on Sunday panel open beside Gurudev](docs/screenshots/hero-panels.jpg)

What happens when you press **Join on Sunday** or **Ask Gurudev** in the Satsang hero. The hero's words dissolve into the mist, Gurudev stays in view, and a sheet of paper unfolds from the button:
- **Join on Sunday:** the clay pill glides to the foot of the sheet and becomes its button. It asks for name, email, WhatsApp number, city and country, then gives the link to the WhatsApp group.
- **Ask Gurudev:** the line under the words becomes the first line you write on. It asks for the question first. Then the question folds to a line or two, with the same details below it, and **Edit** opens it again.
- **Closing:** ×, Esc, a tap outside, or on a phone pulling the sheet down. The paper folds back into its button. Pressing the other way halfway through turns it around.
- **The bench** (bottom right): see it on a phone, or slowed down.

It is a prototype: nothing is sent. The group's link (`GROUP_LINK`) and the sending (`send`) are at the top of `saadho-hero-forms.js`.

To bring it into the React app, start from [`HANDOFF.md`](saadho-animations/hero-panels/HANDOFF.md).

Preview parameters:
- `?panel=join` or `?panel=ask` opens a panel. Add `&step=done`, or `&step=details` for Ask, for its later steps.
- `?at=300` (with `?panel=`) freezes the opening 300 ms after the tap; add `&closing` for the closing.
- `?slow=4` slows everything down; `?bare` hides the bench.

### Logo: `make logo`

![The Saadho logo animations page](docs/screenshots/logo.jpg)

The Saadho logo, animated two ways: **Handwriting**, and **White → brand colour**.
- **Controls:** Replay, speed and loop.
- **Backgrounds:** Cream, Maroon, Night, Stone and Photo.
- **The SVGs:** the animated logo files are in `saadho-animations/logo/`, linked from the page.

### Mobile menu and bottom bar: `make menu`

![The mobile menu study: a phone with the Satsang page, the bottom bar's icons and the controls](docs/screenshots/menu.jpg)

The phone navigation, with a working phone on the left. Tap a tab to open its section panel, or Menu for everything else.
- **Icons:** every icon is drawn with the logo's brush. The menu icon is the mark's two waves, which cross to make the close icon.
- **Panels:** a tab's panel rises out of it as a ripple.
- **Controls:** choose whether the menu sits in a bottom bar or the header, and slow the motion down.

### Mobile menu demo: `make menu-demo`

<img src="docs/screenshots/menu-demo.jpg" alt="The menu demo on a phone, with the Satsang panel open over the page" width="300">

The phone page from the menu study on its own. Open it at phone size, or with the browser's device toolbar.

Preview parameters:
- `?panel=satsang` opens a panel (also `wisdom`, `sadhana`, `you`).
- `?nav=header` puts the menu in the header.
- `?slow=4` slows everything down.
- `?at=300` freezes the motion 300 ms after the tap.

### Painted footer: `make footer`

The page runs out into the ashram's valley: one still watercolour (`footer/footer-painting.svg`, 272 KB gzipped, loaded only as the footer nears), with the footer's links on the bare paper at its foot. Nothing moves.

- **No edge:** the painting is transparent wherever its paper is bare and runs out in dry-brush strokes, so the page shows through. The sheet behind it warms from the page's colour to the painting's own.
- **Phone first:** on a phone it closes in on the hall, its trees and the peaks above it; it opens out as the screen widens, to the whole valley from about 1440px.
- **Rebuilding it:** `uv run saadho-animations/footer/build.py` draws the SVG from the concept in `footer/concept/`. It needs [uv](https://docs.astral.sh/uv/) and runs on your machine.
- **Into the app:** `footer/HANDOFF.md` is the brief for bringing it into the React prototype.

### Satsang page

Five versions of the Satsang with Gurudev page, all over the Himalaya background. Each has the full content: what Satsang is, how the transmission works, the live satsangs, voices of seekers, and joining.

**v1: `make satsang-v1`.** The content laid over the mountains, with a card for joining.

![Satsang v1: the title and next Satsang over the mountains](docs/screenshots/satsang-v1.jpg)

**v2: `make satsang-v2`.** Larger photographs carry the page, and the background becomes atmosphere.

![Satsang v2: Gurudev's photograph beside the title](docs/screenshots/satsang-v2.jpg)

**v3: `make satsang-v3`, or `make satsang`.** It brings together:
- **From the app:** the Satsang page's type, buttons, schedule strip, testimonials and registration drawer.
- **From v2:** the background and the photographs.

The page ends in the alpenglow.

| Desktop | Footer | Phone |
| --- | --- | --- |
| ![Satsang v3 on desktop: Gurudev in the garden beside the title, the schedule strip below](docs/screenshots/satsang-v3.jpg) | ![The end of Satsang v3: the coming Sundays over the alpenglow](docs/screenshots/satsang-v3-dusk.jpg) | ![Satsang v3 on a phone](docs/screenshots/satsang-v3-phone.jpg) |

Preview parameters for v3:
- `?now=2026-12-13T08:10+05:30` shows the page at that moment: during the live satsang, or once the doors open at 7:30.
- `?register` opens the registration drawer. Add `&step=otp`, `&step=details` or `&step=done` for its later steps.
- `?k=0` shows the still view.
- `?all` shows every section as already arrived.
- `?dusk=warm` ends in the amber evening.

**v4: `make satsang-v4`.** One walk through the valley, each section its own scene. Each photo and each emblem appears once, where it means something:
- **The opening:** Gurudev in prayer, dissolving into the painted sky.
- **Bring back who you really are:** the borrowed layers thin into mist over the peaks.
- **Transmission:** the lamp-lit hall, with the three steps (Gyan, Bhakti, Sadhana).
- **Live Satsangs:** the temple-door arch, and Gurudev's three wishes lit in turn.
- **For everyone, Voices:** the seekers and the Sangha, with the voices coming to light as you reach them.
- **Join:** the hall turns to evening and its lamp comes on, then the drawn ashram at dusk.

![Satsang v4: Gurudev in prayer beside the title, dissolving into the painted sky](docs/screenshots/satsang-v4.jpg)

**v5: `make satsang-v5`.** The newest: v4 ending in the painted footer. The mountains behind the page dissolve into plain paper as the call to join arrives, and the painted valley takes their place.

Preview parameters for v4: the same as v3 (`?now=`, `?register`, `?k=0`, `?all`, `?dusk=warm`). v5 takes them too, except `?dusk=warm`: it has no dusk.

### Site plan: `make site-plan`

![The site plan: every page grouped into phases](docs/screenshots/site-plan.jpg)

Reference: every page, drawer and pop-up of the public site and My Sadhana Space, grouped into the phases they will be built in.

### React prototype: `make app`

![The React prototype: the site's navigation over the Satsang page](docs/screenshots/app.jpg)

The site in React, in `saadho-app/prototypes/`, with the real header, navigation and pages. Its photos come from `saadho-app/assests/`. See its [README](saadho-app/prototypes/README.md) for the structure and all its preview parameters.

The Satsang page opens in the Himalayas. The scene descends as you scroll and ends at dusk above the drawn ashram. Use `?dusk=alpenglow` for the rose evening or `?bg=paper` for plain paper.

![The React prototype in the Himalayas: the hero photo dissolving into the peaks](docs/screenshots/app-mountains.jpg)

A few of its preview parameters:
- `?now=2026-12-13T08:10:00+05:30` shows the page during the live satsang (`…T07:45…` once the doors open).
- `?user=1` starts signed in, `?user=0` signed out.

## Other files

- **`saadho-animations/tools/brush.py`:** the brush engine behind the icons and emblems. A stroke is a centre line plus a weight profile, so the shapes read as the same hand as the logo.
- **`saadho-app/ref/`:** the content documents the pages follow (`Satsang 1.1.docx`, `Live Satsang 1.1.docx`) and the site plan above.
- **`docs/screenshots/`:** the pictures in this README.
