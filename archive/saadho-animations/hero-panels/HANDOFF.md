# Handoff: the Satsang hero's two panels, into the React app

For the agent working in `saadho-app/prototypes`. Read `saadho-app/AGENTS.md` first; its rules apply to all of this.

## The task

On the Satsang page, **Join on Sunday** and **Ask Gurudev** each open into a sheet of paper with a short form, and fold back into the button. The design is approved as a working study in plain JS. Bring it into the app so it looks and moves the same.

- **Join on Sunday** asks for name, email, WhatsApp number, city and country, then gives the link to the WhatsApp group.
- **Ask Gurudev** asks for the question first, then the same five details.

This replaces the `Drawer` + `RegisterForm` that Join opens today, and the `#/ask` link on the hero's Ask button.

## See it first

With the animations server running (`make hero-panels` from the repo root opens it):

| What | URL after `http://127.0.0.1:5190/hero-panels/index.html` |
| --- | --- |
| The study. The bar at the bottom right has a phone view and slow motion | (nothing) |
| Join, open / after sending | `?panel=join` / `?panel=join&step=done` |
| Ask, question / details with the question folded / after sending | `?panel=ask` / `&step=details` / `&step=done` |
| The opening stopped at 300 ms / the closing | `?panel=join&at=300` / add `&closing` |

Source, in `saadho-animations/hero-panels/`:

| File | What it is | In the app |
| --- | --- | --- |
| `saadho-hero-panels.js` | The motion: class `HeroPanel` (open, close, reverse midway, resize to new contents, keyboard, pull to close) | Port nearly as is |
| `saadho-hero-panels.css` | The look and the paces | Port, split by component |
| `saadho-hero-forms.js` | Fields, checks, phone tidying, the folding question | Rewrite as React; keep the logic |
| `index.html` | Markup of both dialogs | The JSX to match |
| `page.css` | A still copy of the app's hero, plus the demo bar | Don't port |

## How it should behave

**Opening**
- Join: paper unfolds from behind the clay pill. The same pill glides to the sheet's foot and widens into its submit button.
- Ask: the ink line under the words stretches into the first writing line, and the words travel up to become the heading.
- The hero's words dissolve into mist. Gurudev stays visible and leans a little closer.
- Wide screens: the sheet stands where the words were. Upright phones and tablets: a floating sheet at the foot.

**Closing**
- By ×, Esc, a tap outside, or pulling the sheet down on a phone. Focus returns to the button.
- Pressing the other way midway plays the same movement back. It never jumps or restarts.

**Join**
- Submit points out everything missing, on the label's own row so nothing shifts, and focuses the first. Each message clears as soon as its field is right.
- Sending: a small wave runs through the pill. Then the pill becomes the link "Join the WhatsApp group".
- Opened again after that, it shows the link straight away.

**Ask**
- The question stands alone on four ruled lines, growing to seven. Beyond that it scrolls without a scrollbar, and the text fades at the edge where there is more.
- Continue folds the question to one or two lines (blank lines closed up, cut after a whole word with "…") with **Edit** beside it, and the details appear below.
- Pressing anywhere on the folded question opens it again, cursor at the end. Details already typed are kept.
- Closed half-written, it waits as it was. Closed after sending, it starts fresh.

**Both**
- Details typed in one panel are already filled in in the other. They are kept in memory only, never stored.
- The country sets the dial code until the person picks a code themselves. `+44 7700…`, `0044…` and an Indian `098…` are tidied on blur.
- With a mouse, the first field is focused on opening. On touch it is not, because the keyboard would cover the sheet as it arrives.
- Reduced motion: nothing travels; the sheet and the mist fade.

## Suggested shape

Names are suggestions; the separation matters.

```
components/unfold/
  unfoldSheet.js        the HeroPanel class as an ES module
  useUnfoldSheet.js     creates it in an effect, destroys it, gives { open, close, change, state }
  UnfoldSheet.jsx .css  the <dialog>: air, shadow, window, head, ×, scroller, foot
components/fields/
  InkField.jsx .css     label + message + input or select + the ink line
  PersonFields.jsx      the five details
lib/countries.js        the DIAL list; lib/person.js: checks and phone tidying
components/satsang/
  JoinPanel.jsx, AskPanel.jsx
  RuledQuestion.jsx .css + useFoldingQuestion.js
```

Port the motion class, don't rewrite it in React state. It measures real positions, so it has to own the timing; React owns the contents. The app already works this way with `himalayaBg.js` and `useHimalayaBackdrop`. Unlike that one, make it the app's own file rather than a generated copy, since it needs the changes below.

Reuse `Button`, `ArrowIcon`, `InkLine`, `Emblem` (`sangha` after joining, `bhakti` after asking, with `drawn`), `useScrollLock`, `prefersReducedMotion`, and `formatDay` / `upcomingSatsangs` instead of the study's copies. The pill needs several faces taking turns (`.hp-face`): extend `Button` for that rather than copying its markup.

## What will trip you up

The first three were found by loading the study into the running app (`?bg=mountains`), without changing its files.

1. **The hero's words need a layer of their own.** Every hero element already carries an arrival or a scroll-away animation. Putting the dissolve on those same layers makes the words **snap** to 0 in one frame, both ways. With a separate wrapper they fade properly. Tested and working: one wrapper around each `.hero__focus`, `.hero__arrive` and `.hero__call`, one around the strip, and for the lean one around `.hero__photo` inside `.hero__frame`. It is the rule already stated at the top of `hero.css`, with a third layer.
2. **Don't fade the pressed button's own wrapper,** nor the whole `.hero__ctas` row: the sheet's pill lands on the button before the row would have faded back in. Fade each call separately, except the one pressed. The study hides it by marking its **parent** (`data-hp-from`), which in `JoinSection` hides both buttons. Mark the button itself.
3. **Keep the dialogs inside `<main class="satsang-page">`.** `--mist` is set there for the mountains. Portalled to `<body>`, as `Drawer` is, they would get the plain paper colour. `showModal()` already puts them above everything, so no portal or z-index is needed.
4. **Change contents through the panel.** `panel.change(edit)` measures, runs `edit`, measures again and glides between the two, so the DOM must have changed by the time `edit` returns: `panel.change(() => flushSync(() => setStep('details')))`. The same goes for adding a writing line.
5. **Add `destroy()`.** The class listens on `window` and `visualViewport` and never lets go. `main.jsx` uses `StrictMode`, so effects run twice and you would get two panels on one dialog. An `AbortController` signal on every listener is enough; also cancel running animations and restore scrolling.
6. **Keep React's hands off what the script writes.** The folded quote's text, the extra rules and the travelling words are placed by script. Give them empty elements that React never puts children in. The page re-renders every 30 s (`useNow`), so check that an open, half-filled panel survives it.
7. **Edit must focus the textarea inside the press itself,** before any `await`. Otherwise iPhones may not bring up the keyboard.
8. **"Phone layout" must match the hero's.** The study uses `(max-width: 860px)`. The hero now uses `(max-width: 860px) and (min-height: 521px), (max-width: 600px)`, so a phone on its side keeps Gurudev beside the words. Use the hero's query in both the CSS and the script. Tried at 844×390: the sheet takes the words' side and he stays in view. At 667×375 the 500px sheet covers half his face, so cap its width there.
9. **Names that are too general.** The script sets `--x --y --w --h --max-h` on the dialog, and `.btn` has its own `--h`. Prefix them. Also replace `:root[data-panel]`: pass the hero a prop and let `hero.css` style its own state.
10. **Header height:** the study measures the header element. Read `--nav-h` instead.

## Paces

They live as custom properties on `.hp`, and the script reads them from there, so no duration is repeated in JS. Use the app's curves; `780ms var(--ease-unfold)` reads back correctly (checked). The study's closing curve is a hair different from `--ease-fold` (0.3 for 0.35); use the token. The script only understands durations in `ms`.

| Property | Study | With tokens |
| --- | --- | --- |
| `--hp-open` | 780ms | `780ms var(--ease-unfold)` |
| `--hp-close` | 560ms | `560ms var(--ease-fold)` |
| `--hp-glide` (new contents) | 520ms | `520ms var(--ease-unfold)` |
| `--hp-nudge` (one more line, the keyboard) | 280ms | `280ms var(--ease)` |
| `--hp-rise` (each line arriving) | 580ms, from 450ms, 42ms apart | `580ms var(--ease)` |
| `--hp-leave` | 170ms | `170ms var(--ease-tone)` |

Two small things worth keeping, each a fix for a visible flaw: `clip-path: inset(-12px 0)` on the ink line (Chrome draws it up to 17px too long as its wave flattens), and the filter on empty rectangles in `places()` (Safari reports an extra one where a line wraps).

## Words

All of it goes into `pages/satsang/content.js`. Buttons keep `hero.join` and `hero.ask`. The rest was written for the study and is **not from the copy documents, so the user should approve it**:

| Where | Text |
| --- | --- |
| Join, title | Join the Sunday Satsang |
| Join, when | {day}, 8:00 AM IST · {language} |
| Join, intro | Leave your details and you’ll receive the link to our WhatsApp group, where the live link is shared every Sunday. |
| Join, done | You are registered / One last step: join the Saadho Satsang WhatsApp group. Every Sunday, the link to the live Satsang is shared there. |
| Join, done: note and button | Next Satsang: {when}. The live link opens after 7:30 AM. / Join the WhatsApp group / Copy link, Copied |
| Ask | What would you like to ask? / Continue / Edit / Send my question |
| Ask, done | Your question is on its way to Gurudev / Thank you for asking from the heart. / Close |
| Labels | Name, Email, WhatsApp number, City, Country |
| Messages | Please add your name / email / number; Please check your email / number; Please add (city); Please choose (country); Write your question here first |

Leave out the language when it is unknown (a fifth Sunday).

## Keep as it is

- Once the doors are open (`status !== 'upcoming'`), Join still goes straight to `#/satsang/live`. No panel.
- `#/ask` in `navData.js` is a separate page in the site plan. Leave it.
- `satsang/form.css` is also used by `SignInForm`. Don't delete it with `RegisterForm`.

## Not designed yet

- **Sending fails.** The study puts the pill's words back and says nothing. It needs a kind message and a way to try again, with the answers kept.
- **Signed-in people.** The app knows their name and contact; filling those in would be natural.

## Ask the user

Don't invent these. Until they are answered, keep them as clearly marked `Prototype:` stubs outside the components.

1. The WhatsApp group's invite link. Better returned by the server after registering than written into the page.
2. Where the answers are sent.
3. How people hear back about a question. The last screen promises nothing on purpose.
4. Whether a consent or privacy line is needed, since this collects phone numbers and emails.
5. Whether the same two buttons in `JoinSection`, at the page's foot, open these panels too. Recommended: otherwise one label does two different things. Join opened well there in a quick trial with `.join__main` as the column, but how its words dissolve is not designed.
6. Whether `RegisterForm` can go. It has steps this brief leaves out: the one-time code, state and date of birth. If it goes, and question 5 is a yes, `Drawer` has no users left either.

## Done when

- [ ] Beside the study, at 1280×820 and 390×844, open, half-open and closing look the same.
- [ ] Both flows work from start to finish by mouse, touch and keyboard: errors, sending, the last screen, opening again.
- [ ] Closing while opening, opening while closing, Continue then Edit at once, double presses: nothing jumps or gets stuck.
- [ ] 320×568, 375×667, 768×1024, 844×390, 1024×700, 1440×900, 1920×1080: the sheet stays on screen and its button is always reachable.
- [ ] Very long, one-word and blank-line questions; resizing with the question folded.
- [ ] Both backdrops (the default paper and `?bg=mountains`), and reduced motion.
- [ ] The hero's arrival and scroll-away look exactly as before.
- [ ] `npm run build` passes, the console is clean, the README and comments are true, unused code is gone.
- [ ] On a real iPhone and an Android phone: the keyboard, pull to close, and Edit bringing up the keyboard.

**What has been checked so far:** the study in Chrome at all of these sizes, with real clicks and typing, and its opening, closing and folding in Safari's engine. The React side is advice, not tested code. Nobody has tried a real phone (the keyboard was only simulated), Firefox, a screen reader, or Windows, where the scrollbar disappearing may shift the page by a few pixels.
