# The Donate page, in several designs

Each design is a whole page for `/donate` ("Dāna: A Sacred Offering"). It is a folder of its own, `pages/<name>/`, and takes nothing from another
design: what two would share is in `given/`, or in the site. `plain` lists everything bare and gives through a bare form, to show that the ground holds;
it is deleted once the designs are here.

## Adding one

1. `pages/<name>/<Name>.jsx`, its component as the default export (`pages/soft-leaf/SoftLeaf.jsx`), and beside it its CSS, which it
   imports. The folder makes it a version; other files in it are its own parts.
2. In `piece.jsx` its name under `names` and a sentence or two under `notes`, in plain words, for the owner. They are written out there
   because the playground reads them before it loads anything. And its key into the one of `groups` it belongs to (one that is in none stands
   under “Whole pages”), and its small picture: `node src/board/stills.js donate-page`.
   One that was made from another has a line in `changes`, too: what was changed (`part`), `from` which, a short name (`called`) and a few words (`says`).
3. A page that wants a colour or marks of its own says so beside its component, as a content page does in its front matter:

       export const theme = 'dusk';       // unless the address asks for another (?theme=)
       export const marks = 'leaf-gold';  // the set Ornament draws with; left out: the brush's own

Taking one out: delete the folder and those three entries. (The loader of pages is `tools/shared/pageVersions.jsx`, which the Seva page uses too.)

    export default function SoftLeaf({ words, giving }) {
      const gift = useGift(giving);
      …
    }

## What it is given

| | |
| --- | --- |
| `words` | every word of the page, by section: `given/words.js` says what each has. Never write a word of the page in a design |
| `giving` | what one can give to and how much: `given/giving.js`. Hand it to `useGift` |

and, imported from `given/`: `useGift` (below), `rupees(n)` (`11000` → `₹11,000`) and `MIN_AMOUNT`.

**Pieces that every design uses, made once** (`given/`, each with its own CSS; a design takes them as they are and doesn't make its own):

| | |
| --- | --- |
| `DanaBar` | the phone's bar "Dāna · 80G": `<DanaBar bar={words.bar} onGift={press} after={firstButtonRef} last={lastButtonRef} open={isOpen} />`. A strip of glass that stands on the site's bottom bar (its coin rises into the gap between the words and the button), and at the very foot where there is none, as here. Only up to 1023 px. Without `after` it is always there; with it (a ref to the page's first button) it rises once that has gone out of sight. It goes while `open` (a form is open) and while `last` (a ref, or a list of refs, to the page's last button) is in sight. Leave room for it at the page's foot yourself |
| `SwipeButton` | "Swipe →" as a button with the brush's arrow: `<SwipeButton label={words.hero.hint} onClick={next} />`, `--tap` high |
| `warm/` | the first screen of the five `warm-…` pages: a pale photograph that wakes into colour, `<WarmOpening words={words} picture="food" cause="annadanam" onPaper />` |
| `Facts` | the line of facts, the dot always at the end of the fact before it, a range of dates never broken: `<Facts facts={slide.facts} className="t-body-s" />`; `whole` keeps each fact whole |
| `WinterCap`, `WinterSocks` | the two drawings for "Woollen caps" and "Woollen socks", in the colour of the text with a little gold: `<WinterCap className="…" />`. Drafts. There is no usable photograph of either |

**The sheet and the person's fields.** The form opens on the site's `UnfoldSheet` (give the first field `data-first`; set its width on its `id`, from 861 up only:
`@media (min-width: 861px) { #fold-form { --hp-width: 1050px; } }`). It has three additions, each optional, and nothing changes for the forms that are without them:
- `ground={…}`: what lies on the paper from edge to edge, under the title, body and foot (the creases of `fold`, the photograph of `walk`). It is as tall as the sheet may get, so when
  the sheet grows, more of it is seen and nothing on it moves. Three values on the sheet's `id` go with it: `--hp-beside` (the room the others leave for it at the left: `392px`), `--hp-over` (the same
  at the top, for a phone: `176px`) and `--hp-signs` (the colour of the × and the grip where they lie on it). On a phone it can be pulled down by like the head. Words at a photograph's foot stand in a box
  `height: var(--hp-h)` high, with `data-stay`, and go along as the sheet grows.
- `paper={false}`: the paper and its shadow go by light, and what lies on it stays (`fold`, at the very end, so that only the sealed letter is left).
- `open({ button, from, corner })`: the paper comes out of something larger than the button (`from`: a letter, an open door) and goes back into it, beginning with `corner` (px) instead of as a pill. The focus
  still goes back to `button`. What stands on both goes along by `travel`, as the Seva page's `RoleSheet.jsx` has it.

**One detail of the person.** `PersonControl` (`src/forms/fields`) is one of the person's details by its key, which `PersonFields` itself uses:
`<PersonControl id={id} field="email" content={words.form.person} {...gift.details} />` sets one where a design likes, with `--form-row-gap` set outside the site's sheet.

**The campaign.** Winter Seva runs for one season. In the state `no-winter` (`?state=no-winter`) `words` has no `winter` section and no slide for it, and
`giving` no cause for it: show the section and the slide only where `words.winter` is there. Try both.

**Buttons.** A button of the words is `{ label, to }` (leads away) or `{ label, gift: { cause, monthly } }`: it opens the giving, with that cause and that tab.
Press: `gift.start(button.gift)`, and show the form the way the design does (a sheet, a section brought into view, a step). Where the offering stands
without any button, nothing is chosen but the general offering, one time.

**The "Or" of the ashram's slide.** The document gives two texts joined by "Or": `line` and `lineOr`. The owner chooses; show one, or try each.

## The form: useGift

`const gift = useGift(giving)` holds the state of giving and has no look. Call it once, in the component that holds the form, and hand what it
gives down. `given/useGift.js` has the whole list at its top; this is how it goes.

1. **Tab.** `gift.tab` is `'once'` (first) or `'monthly'`; `gift.setTab`. A button that says `monthly: true` opens the monthly tab. The words of the tabs are
   `words.form.tabs[tab]`.
2. **Cause.** `gift.causes` are what the tab can be given to (the monthly tab lists only those that can be monthly), `gift.cause` the key chosen, `gift.setCause(key)`.
3. **Amount.** `gift.amounts` are the amounts of the tab (₹1,100 to ₹11,000 for one time; ₹2,100 to ₹21,000 monthly: the one-time ones are drafts). `gift.pick(n)`
   chooses one. One's own: `<input {...gift.ownField} />`: whole rupees only, nothing but figures can be written or pasted, a least amount of ₹1. A written amount
   wins over a picked one. `gift.amount` is the amount that counts. No amount says what it buys.
4. **How long** (monthly only): `gift.months` and `gift.setMonths(n)` out of `giving.durations`, in words `words.form.duration.options[months]`. A sentence
   says that it is charged on the same date each month (`words.form.amount.monthlyNote`).
5. **Details,** the same for both tabs: `<PersonFields id content={words.form.person} {...gift.details} />` (`src/forms/fields`): name, email, WhatsApp number with the
   country's code, city, country. Once one has written them, any other form of the page has them.
6. **The receipt,** only when the country is India (`gift.receipt.isAsked`): "would you like the 80G receipt?" (`wants` null, true, false; `choose(bool)`).
   Only on yes (`needsDetails`): PAN or Aadhaar number (`<input {...gift.receipt.taxIdField} />`) and the address (`<textarea {...gift.receipt.addressField} />`), with
   the reason beside each (`words.form.receipt`). A no, or another country, empties both at once: neither is asked nor kept. The shape of the number is checked, a PAN
   or an Aadhaar number, nothing more.
7. **Steps,** for a design that goes through them: `gift.steps` are `gift` (tab, cause, amount, how long) and `details` (person and receipt), `gift.step`,
   `gift.next()` (false while the amount is wrong), `gift.back()`. A design with all on one page ignores them, and calls `gift.submit()`.
8. **Missing.** `gift.errors` has a code for what is wrong, once one has tried to go on or send: `amount` (`missing` | `least`), `receipt`, `taxId`, `address` and the
   person's own (`name`, `email`, …). The words: `words.form.errors.amount[code]`, `words.form.receipt…`, and the fields'. The first thing missing is focused.
9. **Sending.** `gift.submit()` checks and sends: `gift.status` is `idle`, `sending`, `failed` (what was written stays; send again) or `done`. `gift.summary` says what was
   given, for the thanks (`words.form.done`). `gift.again()` makes an empty gift for the next; `gift.close()` is for when the form is closed.

**Nothing is paid.** There is no payment service, no bank detail and no card field; `src/forms/send.js` (`donate`) waits a moment and keeps nothing, as for every
form here. A real one will answer with where to pay.

**What is private.** The PAN or Aadhaar number and the address live in the hook's state only: never in the address of the page, in storage, in the console, or in what
the pretended sending gives back. They are emptied at the thanks, at `gift.close()` and when the page goes. Don't write them anywhere else, and show no example
number: not in code, not in words, not in a picture.

## What the words and the giving are

- The words are the document's (`archive/docs/5. Donate Updated.docx`), typographic marks included, the Hindi too; the document's own notes are not words of the page.
  One slip is mended ("Loosens the grip of the mind (मुक्ति)." stood twice). The document's ॥ दानं परमो धर्मः ॥ wins over the old form's.
- An item's `title` is its first words; the Hindi of the four effects of Dāna is `hindi` (the document sets it in brackets before the full stop). A quotation is
  `{ text, name }`: `<Quote marks …>` sets the marks.
- The extra lines on Annadanam are `words.extra.annadanam`: the document says only that they are to be used somewhere.
- Small words that are **drafts** as well: `hero.label` (what the row of slides is called, read out only), `fires.five` (`[{ name, word, emblem }]`: the five fires, `word` as the document's
  sentence has it, `emblem` for `<Emblem>`), `form.cause.onceOnly`, `form.sentence` (`once`, `monthly`, `wish`, `person`, `receipt`: a gift told as a sentence, `{amount}`, `{cause}`, … for what was chosen) and each
  cause's `within` in `giving.js` (its name inside a sentence). `form.edit` and `form.close` are the site's own words. `prayer.pause` ("Before you give, pause for a moment.") and `prayer.wish` are cut
  out of `prayer.text` by code, so they are never written twice.
- The small words of giving, from `words.form.button` on, are **drafts**, as are the one-time amounts, the lengths of the monthly offering other than a year,
  which causes may be monthly, the name of the general offering, and where "Know More" leads (`/winter-seva`).
- Mind the lengths: a long slide, a short one; the winter section may be missing; three or four slides; both tabs; a person in India and one outside it.

## What to mind

- There is no header here: leave `--nav-h` free at the top.
- The rules of the site hold: words in `given/`, type by role classes, tokens, `.page-part`, motion by tokens and `--motion`, keyboard and `aria-*` (AGENTS.md, 1 to 7).
- Class names begin with the design's name. Only its own CSS is loaded where it is shown, but all of them are with `version=all`.
- The gallery of the five fires is of seekers' moments: use what `assets/images.yaml` has (the Seva page's pictures too, `seva-field` and the rest of its README's table).
- **Photographs with the faces of children may be used** (the owner said so on 2026-12-29), for the joy of receiving, never beside an amount as if it were its price. Every face stays whole: mind the crops.

## The pictures

By name in `assets/images.yaml`, as the Seva page's are (`<Photo>`, `photoNamed`). `position` there is a first guess; each design says its own crop (`object-position`).

| Name | Shows |
| --- | --- |
| `ashram-hall` | the hall's eight-sided slate roof among trees, from above (the directions of `walk` call it `ashram-roof`) |
| `ashram-courtyard` | a small shrine in red cloth, marigold garlands under the slate roof (`ashram-shrine` in `walk`) |
| `garden-satsang` | Gurudev smiling in a wooden chair under trees, seekers close by (`satsang-garden` in `walk`) |
| `gurudev-folded-hands` | Gurudev standing in the garden with folded hands, eyes lowered |
| `pouring` | Gurudev pouring at the abhishekam in golden light, a copper kalash beside him |
| `glimpse-offering` | a hand letting an offering fall like golden dust: now the larger file, 1707 × 2560 |
| `seva-walkers` | four volunteers in "Saadho Seva" jackets walking towards a camp of tents (cut from `seva-moment-8551`, without the small child far behind) |
| `seva-shawl-round` | a shawl laid round an old woman: a square of `seva-winter-drive` for a round window (its lower left corner has a little of a child's hair, which a circle cuts off) |
| `dawn-clouds` | peach and gold light through watercolour clouds, 2172 × 724, a painting of a first sky (`paintingNamed`, no alt text) |

The others the directions name are there already (`seva-beyond-cities`, `seva-winter-drive`, `seva-meal`, `seva-moment-8551`, `seva-moment-ghat-shawl`, `seva-tree`, `seva-cloth`, `satsang-hero`, `receiving`, `glimpse-seekers`, `flow-*`).

## Seeing it

- All of them, one after another, with a list to choose from: `/playground/donate-page?room=full`.
- As a real page: `/playground/donate-page?version=<name>&tools=0`, and `&state=` `whole` or `no-winter`.
- Beside the others: `/playground/donate-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width, `556`.
- `/donate` itself doesn't exist yet: on the page "Donate" of the playground the piece stands where the page will be.
