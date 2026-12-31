# The Diksha page, in several designs

Each design is a whole page for `/diksha` (initiation by Gurudev). It is a folder of its own, `pages/<name>/`, and takes nothing from another
design: what two would share is in `given/`, or in the site. Until a builder draws it, each folder holds a stand-in, `given/Bare.jsx`: every word, bare.
The five: `temple`, `home`, `two`, `seed`, `stays`; each one's idea is its `notes` line in `piece.jsx`, and its builder is given the longer written direction.

## Adding one

1. `pages/<name>/<Name>.jsx`, its component as the default export (`pages/temple/Temple.jsx`), and beside it its CSS, which it
   imports. The folder makes it a version; other files in it are its own parts. Class names begin with the design's name.
2. In `piece.jsx` its name under `names` and a sentence or two under `notes`, in plain words, for the owner (written out there, because the playground reads them before it loads anything).
3. A page that wants a colour or marks of its own says so beside its component:

       export const theme = 'dusk';       // unless the address asks for another (?theme=)
       export const marks = 'leaf-gold';  // the set Ornament draws with; left out: the brush's own

Taking one out: delete the folder and its two entries. (The loader is `tools/shared/pageVersions.jsx`, as for the Seva and Donate pages.)

    export default function Temple({ words }) { … }

## What it is given

`words`: every word of the page, by section; `given/words.js` says what each has. Never write a word of the page in a design. Things to know:
the remembrances are `{ first, rest }` (a short sentence, then what it means); the three lines of the rebirth are three entries; a step's
`step` is "Step 1" without the document's colon; "Button:" isn't there; `guru.lead`/`text` and `request.back` are divided where the sentence breaks.
A link is `{ label, href }`. The first button goes to `#path`: give the section of the path `id="path"`.

## The window of the request: `given/RequestButton.jsx`

    <RequestButton words={words.request} sign={({ isConfirmed, index }) => <MySign on={isConfirmed} />} />

It is the button "Offer your request for Diksha" and the site's sheet (`UnfoldSheet`) that unfolds out of it: three real checkboxes, each a whole row (≥ 44px), then a stand-in
for the request form on the same sheet. A design draws only its own sign for each row (`sign`; without it, the site's tick), by CSS from its own folder:
`.request-row`, `.request-row__sign`, `data-confirmed`. "Continue to the request form" can always be focused; pressed too soon it marks the rows
that are missing (`aria-invalid`, as the forms here do) and focuses the first. "See the three steps" closes the window and scrolls to `#path`. Esc, the cross, a press outside and
a pull down on a phone close it, and empty it for the next time. `onActiveChange(isOpen)` tells the page; other props go to the `Button`.
**The stand-in is a draft:** the document has no questions for the request form; it asks name and email (the site's words, `content/forms/shared.yaml`), its last button says what
the Mahashivratri form's does, and closing is all it does: nothing is sent.

## The pictures

In `assets/images.yaml`, used by name (`<Photo name="gurudev-silent" />`, `paintingNamed`). None has "Diksha" in its alt: there is no photograph of a ceremony.

| Name | Shows |
| --- | --- |
| `ashram-hall` | the slate roof of the round hall, from above (2560 × 1707) |
| `glimpse-swayambhu` | the Linga with lamps lit (1200 × 1500: the larger one wasn't larger) |
| `gurudev-silent` | Gurudev, black and white, eyes closed, face lifted (1706 × 2560) |
| `gurudev-speaking` | at a microphone, eyes lowered (2560 × 1707) |
| `garden-satsang` | Gurudev smiling in the garden |
| `shiva-shakti` | the watercolour of the one figure, dark at the left, gold at the right (1672 × 941; never mirrored) |
| `clay-hills` | pale clay hills deepening to plain clay at the foot (2172 × 724) |
| `clay-to-light` | from plain clay, through gold, to cream (2172 × 724) |

Others there are already: `offering-hand` (the hand and the golden dust), `ashram-courtyard`, `satsang-hero`, `seva-tree`, `pouring-wide`.
The two dividers are paintings and have no alt text; `shiva-shakti` has one.

## What to mind

- There is no header here: leave `--nav-h` free at the top.
- The rules of the site hold (AGENTS.md, 1 to 7): words in `given/`, type by role classes, tokens, `.page-part`, motion by tokens and `--motion`, keyboard and `aria-*`.
- Only its own CSS is loaded where a design is shown, but all of them are with `version=all`.

## Seeing it

As a real page: `/playground/diksha-page?version=<name>&tools=0`. Beside the others: `/playground/diksha-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width.
